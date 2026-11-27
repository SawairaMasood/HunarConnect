import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Bookmark,
  CheckCircle2,
  Flag,
  MapPin,
  MessageSquare,
  Phone,
  ShieldCheck,
  Star,
} from 'lucide-react';
import React, { useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { SafeImage } from '../components/common/SafeImage';
import { useAuth } from '../contexts/AuthContext';
import { apiRequest } from '../services/apiClient';

export const WorkerProfilePage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [activeTab, setActiveTab] = useState<'overview' | 'services' | 'portfolio' | 'reviews'>('overview');
  const [showRequestModal, setShowRequestModal] = useState(searchParams.get('action') === 'request');
  const [showReportModal, setShowReportModal] = useState(false);

  const [reqTitle, setReqTitle] = useState('');
  const [reqServiceId, setReqServiceId] = useState('');
  const [reqDetails, setReqDetails] = useState('');
  const [reqLocation, setReqLocation] = useState(user?.district || '');
  const [reqBudget, setReqBudget] = useState('');
  const [reqFeedback, setReqFeedback] = useState<string | null>(null);

  const [reportReason, setReportReason] = useState('Misleading information');
  const [reportDetails, setReportDetails] = useState('');
  const [reportSent, setReportSent] = useState(false);

  const { data, isLoading, isError } = useQuery({
    queryKey: ['worker-profile', id],
    queryFn: () => apiRequest<{ worker: any }>(`/api/marketplace/workers/${id}`),
  });

  const requestMutation = useMutation({
    mutationFn: () =>
      apiRequest('/api/customer/requests', {
        method: 'POST',
        body: JSON.stringify({
          workerId: id,
          serviceId: reqServiceId || null,
          title: reqTitle,
          details: reqDetails,
          location: reqLocation || 'District',
          budgetPkr: reqBudget ? Number(reqBudget) : null,
        }),
      }),
    onSuccess: () => {
      setReqFeedback('Service request sent successfully. Track it from your dashboard.');
      setReqTitle('');
      setReqDetails('');
      queryClient.invalidateQueries({ queryKey: ['customer-requests'] });
    },
  });

  const startConversation = async () => {
    if (!user) {
      navigate('/login');
      return;
    }
    const res = await apiRequest<{ conversationId: string }>('/api/messages/send', {
      method: 'POST',
      body: JSON.stringify({
        recipientId: id,
        body: `Assalam-o-Alaikum, I viewed your HunarConnect profile and would like to discuss your services.`,
      }),
    });
    navigate(`/dashboard/messages?conversation=${res.conversationId}`);
  };

  const toggleSave = async () => {
    if (!user) {
      navigate('/login');
      return;
    }
    await apiRequest('/api/customer/saved', {
      method: 'POST',
      body: JSON.stringify({ itemType: 'WORKER', itemId: id }),
    });
    queryClient.invalidateQueries({ queryKey: ['saved-items'] });
  };

  const submitReport = async (e: React.FormEvent) => {
    e.preventDefault();
    await apiRequest('/api/reports', {
      method: 'POST',
      body: JSON.stringify({
        targetType: 'USER',
        targetId: id,
        reason: reportReason,
        details: reportDetails,
      }),
    });
    setReportSent(true);
  };

  if (isLoading) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-12">
        <div className="h-64 rounded-3xl bg-white border border-[#24152F]/10 animate-pulse" />
      </div>
    );
  }

  if (isError || !data?.worker) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center space-y-3">
        <h1 className="font-display text-2xl font-bold text-[#24152F]">Talent Profile Not Found</h1>
        <Link to="/talent" className="text-sm font-bold text-[#FF705E] underline">
          Back to Find Talent
        </Link>
      </div>
    );
  }

  const w = data.worker;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-6">
      <div className="text-xs text-[#5A5363]">
        <Link to="/talent" className="hover:text-[#24152F]">Find Talent</Link>
        <span className="mx-2">/</span>
        <span className="text-[#24152F] font-semibold">{w.fullName}</span>
      </div>

      {/* Header Card */}
      <div className="rounded-3xl border border-[#24152F]/10 bg-white p-6 sm:p-8 grid grid-cols-1 md:grid-cols-12 gap-6 items-center shadow-sm">
        <div className="md:col-span-3 h-48 md:h-44 rounded-2xl overflow-hidden bg-[#FAF8F5]">
          <SafeImage src={w.avatarUrl} alt={w.fullName} className="w-full h-full object-cover" fallbackLabel={w.district} />
        </div>
        <div className="md:col-span-6 space-y-2.5">
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#5A5363]">
            <span className="inline-flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-[#FF705E]" />
              {w.cityVillage ? `${w.cityVillage}, ` : ''}{w.district}, {w.province}
            </span>
            {w.profile.isVerified && (
              <span className="inline-flex items-center gap-1 font-semibold text-[#24152F]">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#A9DCC9]" />
                Verified Member
              </span>
            )}
          </div>

          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#24152F]">{w.fullName}</h1>
          <p className="text-sm font-semibold text-[#352044]">{w.profile.headline}</p>

          <div className="flex flex-wrap items-center gap-3 text-xs text-[#5A5363] pt-1">
            <span>{w.profile.yearsExperience} years experience</span>
            <span>·</span>
            <span>{w.profile.workType.replace(/_/g, ' ')}</span>
            <span>·</span>
            <span>{w.profile.availabilityStatus}</span>
            {w.averageRating !== null && (
              <>
                <span>·</span>
                <span className="inline-flex items-center gap-1 font-semibold text-[#211D27]">
                  <Star className="w-3.5 h-3.5 text-[#FFCA70] fill-current" />
                  {w.averageRating} ({w.reviewCount} reviews)
                </span>
              </>
            )}
          </div>

          {w.phone ? (
            <div className="inline-flex items-center gap-1.5 text-xs font-mono-num text-[#24152F] pt-1">
              <Phone className="w-3.5 h-3.5" />
              <span>{w.phone}</span>
            </div>
          ) : (
            <div className="inline-flex items-center gap-1.5 text-xs text-[#5A5363] pt-1">
              <ShieldCheck className="w-3.5 h-3.5 text-[#352044]" />
              <span>Direct phone protected by privacy preferences</span>
            </div>
          )}
        </div>

        <div className="md:col-span-3 flex flex-col gap-2.5">
          <button
            type="button"
            onClick={() => {
              if (!user) return navigate('/login');
              setShowRequestModal(true);
            }}
            className="w-full rounded-xl bg-[#FF705E] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#ff5a45] transition-colors min-h-[44px]"
          >
            Request Service
          </button>
          <button
            type="button"
            onClick={startConversation}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-[#24152F] bg-white px-4 py-2.5 text-xs font-bold text-[#24152F] hover:bg-[#DCD2F3]/30 min-h-[44px]"
          >
            <MessageSquare className="w-4 h-4" />
            Message Member
          </button>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleSave}
              className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#24152F]/15 bg-[#FAF8F5] px-3 py-2 text-xs font-medium text-[#211D27]"
            >
              <Bookmark className="w-3.5 h-3.5" />
              Save
            </button>
            {user && (
              <button
                type="button"
                onClick={() => setShowReportModal(true)}
                className="inline-flex items-center justify-center gap-1 rounded-xl border border-[#24152F]/15 bg-[#FAF8F5] px-3 py-2 text-xs font-medium text-[#5A5363] hover:text-[#FF705E]"
              >
                <Flag className="w-3.5 h-3.5" />
                Report
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-1 p-1 bg-white border border-[#24152F]/10 rounded-xl w-fit overflow-x-auto">
        {(['overview', 'services', 'portfolio', 'reviews'] as const).map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-2 text-xs font-semibold rounded-lg capitalize transition-colors whitespace-nowrap ${
              activeTab === tab ? 'bg-[#24152F] text-white' : 'text-[#5A5363] hover:text-[#24152F]'
            }`}
          >
            {tab}
            {tab === 'services' && ` (${w.services.length})`}
            {tab === 'portfolio' && ` (${w.portfolio.length})`}
            {tab === 'reviews' && ` (${w.reviews.length})`}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 rounded-3xl border border-[#24152F]/10 bg-white p-6 space-y-6">
            <div>
              <h2 className="font-display text-lg font-bold text-[#24152F]">Biography</h2>
              <p className="text-sm text-[#211D27] mt-2 leading-relaxed">{w.profile.bio || 'No biography added yet.'}</p>
              {w.profile.bioUrdu && (
                <p dir="rtl" className="text-sm text-[#5A5363] mt-3 leading-loose border-t border-[#24152F]/10 pt-3">
                  {w.profile.bioUrdu}
                </p>
              )}
            </div>

            <div>
              <h3 className="font-display text-base font-bold text-[#24152F]">Skills</h3>
              {w.profile.skills.length === 0 ? (
                <p className="text-xs text-[#5A5363] mt-2">No skills listed yet.</p>
              ) : (
                <div className="mt-2 divide-y divide-[#24152F]/10 border-y border-[#24152F]/10">
                  {w.profile.skills.map((s: any) => (
                    <div key={s.id} className="py-2.5 flex items-center justify-between text-sm">
                      <span className="font-medium text-[#211D27]">{s.name}</span>
                      <span className="text-xs text-[#5A5363]">{s.categoryName} · {s.proficiency}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {w.profile.experience?.length > 0 && (
              <div>
                <h3 className="font-display text-base font-bold text-[#24152F]">Work Experience</h3>
                <div className="mt-3 space-y-3">
                  {w.profile.experience.map((exp: any, idx: number) => (
                    <div key={idx} className="border-b border-[#24152F]/10 pb-3 last:border-0">
                      <div className="text-sm font-semibold text-[#24152F]">{exp.title}</div>
                      <div className="text-xs text-[#5A5363]">{exp.organization} · {exp.period}</div>
                      {exp.description && <p className="text-xs text-[#211D27] mt-1">{exp.description}</p>}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="rounded-3xl border border-[#24152F]/10 bg-white p-6 space-y-5 h-fit">
            <div>
              <h3 className="font-display text-sm font-bold text-[#24152F]">Education</h3>
              <p className="text-sm text-[#5A5363] mt-1">{w.profile.education || 'Practical trade experience'}</p>
            </div>
            <div>
              <h3 className="font-display text-sm font-bold text-[#24152F]">Certifications</h3>
              {w.profile.certifications?.length > 0 ? (
                <ul className="mt-2 space-y-1.5 text-sm text-[#211D27]">
                  {w.profile.certifications.map((c: string, i: number) => (
                    <li key={i}>• {c}</li>
                  ))}
                </ul>
              ) : (
                <p className="text-xs text-[#5A5363] mt-1">None listed yet.</p>
              )}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'services' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {w.services.length === 0 ? (
            <div className="md:col-span-2 rounded-3xl border border-[#24152F]/10 bg-white p-8 text-center text-sm text-[#5A5363]">
              No active services published yet.
            </div>
          ) : (
            w.services.map((s: any) => (
              <div key={s.id} className="rounded-3xl border border-[#24152F]/10 bg-white overflow-hidden flex flex-col justify-between">
                <div className="h-44">
                  <SafeImage src={s.imageUrl} alt={s.title} className="w-full h-full object-cover" />
                </div>
                <div className="p-5 space-y-2 flex-1">
                  <div className="text-xs text-[#5A5363]">{s.category?.nameEn} · {s.workMode.replace(/_/g, ' ')}</div>
                  <h3 className="font-display text-lg font-bold text-[#24152F]">{s.title}</h3>
                  <p className="text-sm text-[#5A5363]">{s.description}</p>
                  <div className="text-xs font-mono-num font-bold text-[#24152F] pt-2">
                    {s.pricingType === 'QUOTE'
                      ? 'Request Quotation'
                      : `PKR ${s.priceMin?.toLocaleString() || 0}${s.priceMax ? ` – ${s.priceMax.toLocaleString()}` : ''}`}
                  </div>
                </div>
                <div className="px-5 py-3 border-t border-[#24152F]/8 bg-[#FAF8F5]">
                  <button
                    type="button"
                    onClick={() => {
                      if (!user) return navigate('/login');
                      setReqServiceId(s.id);
                      setReqTitle(`Inquiry: ${s.title}`);
                      setShowRequestModal(true);
                    }}
                    className="text-xs font-bold text-[#FF705E] hover:underline"
                  >
                    Request this Service →
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {activeTab === 'portfolio' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {w.portfolio.length === 0 ? (
            <div className="md:col-span-3 rounded-3xl border border-[#24152F]/10 bg-white p-8 text-center text-sm text-[#5A5363]">
              No portfolio samples uploaded yet.
            </div>
          ) : (
            w.portfolio.map((item: any) => (
              <div key={item.id} className="rounded-3xl border border-[#24152F]/10 bg-white overflow-hidden">
                <div className="h-48">
                  <SafeImage src={item.imageUrl} alt={item.title} className="w-full h-full object-cover" />
                </div>
                <div className="p-5 space-y-1.5">
                  <div className="text-xs text-[#5A5363]">{item.category?.nameEn} · {item.completedOn}</div>
                  <h3 className="font-display text-base font-bold text-[#24152F]">{item.title}</h3>
                  <p className="text-xs text-[#5A5363]">{item.description}</p>
                  {item.skillsUsed && <div className="text-[11px] font-semibold text-[#352044] pt-1">Skills: {item.skillsUsed}</div>}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {activeTab === 'reviews' && (
        <div className="space-y-4">
          {w.reviews.length === 0 ? (
            <div className="rounded-3xl border border-[#24152F]/10 bg-white p-8 text-center text-sm text-[#5A5363]">
              No reviews yet. Authentic reviews appear here after real completed engagements.
            </div>
          ) : (
            w.reviews.map((r: any) => (
              <div key={r.id} className="rounded-3xl border border-[#24152F]/10 bg-white p-5 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-[#24152F]">{r.author?.fullName} · {r.author?.district}</span>
                  <span className="inline-flex items-center gap-1 font-mono-num font-semibold text-[#FFCA70]">
                    <Star className="w-3.5 h-3.5 fill-current" />
                    <span className="text-[#211D27]">{r.rating}/5</span>
                  </span>
                </div>
                <p className="text-sm text-[#211D27]">{r.comment}</p>
              </div>
            ))
          )}
        </div>
      )}

      {/* Service Request Modal */}
      {showRequestModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#24152F]/65 p-4" role="dialog" aria-modal="true">
          <div className="w-full max-w-lg rounded-3xl bg-white border border-[#24152F]/15 p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-[#24152F]">Request Service from {w.fullName}</h2>
              <button type="button" onClick={() => setShowRequestModal(false)} className="text-xs font-semibold text-[#5A5363]">
                Close
              </button>
            </div>
            {reqFeedback ? (
              <div className="space-y-4">
                <p className="text-sm text-[#24152F] font-medium">{reqFeedback}</p>
                <button
                  type="button"
                  onClick={() => {
                    setReqFeedback(null);
                    setShowRequestModal(false);
                  }}
                  className="w-full rounded-xl bg-[#24152F] py-2.5 text-sm font-bold text-white"
                >
                  Done
                </button>
              </div>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  requestMutation.mutate();
                }}
                className="space-y-3"
              >
                <div>
                  <label className="block text-xs font-semibold text-[#211D27] mb-1">Request Title</label>
                  <input
                    required
                    value={reqTitle}
                    onChange={(e) => setReqTitle(e.target.value)}
                    placeholder="e.g., Custom Stitching or Repair Inquiry"
                    className="w-full rounded-xl border border-[#24152F]/15 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#211D27] mb-1">Work Details</label>
                  <textarea
                    required
                    rows={3}
                    value={reqDetails}
                    onChange={(e) => setReqDetails(e.target.value)}
                    placeholder="Describe quantity, timeline, or requirements..."
                    className="w-full rounded-xl border border-[#24152F]/15 px-3 py-2 text-sm"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-[#211D27] mb-1">Your Location</label>
                    <input
                      required
                      value={reqLocation}
                      onChange={(e) => setReqLocation(e.target.value)}
                      placeholder="District / Town"
                      className="w-full rounded-xl border border-[#24152F]/15 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#211D27] mb-1">Estimated Budget (PKR)</label>
                    <input
                      type="number"
                      min={0}
                      value={reqBudget}
                      onChange={(e) => setReqBudget(e.target.value)}
                      placeholder="Optional"
                      className="w-full rounded-xl border border-[#24152F]/15 px-3 py-2 text-sm"
                    />
                  </div>
                </div>
                {requestMutation.isError && (
                  <p className="text-xs text-[#FF705E]">{(requestMutation.error as Error).message}</p>
                )}
                <button
                  type="submit"
                  disabled={requestMutation.isPending}
                  className="w-full rounded-xl bg-[#FF705E] py-3 text-sm font-bold text-white hover:bg-[#ff5a45]"
                >
                  {requestMutation.isPending ? 'Sending...' : 'Submit Service Request'}
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Report Modal */}
      {showReportModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#24152F]/65 p-4" role="dialog" aria-modal="true">
          <div className="w-full max-w-md rounded-3xl bg-white border border-[#24152F]/15 p-6 space-y-4 shadow-2xl">
            <h2 className="font-display text-lg font-bold text-[#24152F]">Report Profile</h2>
            {reportSent ? (
              <div className="space-y-3">
                <p className="text-sm text-[#24152F]">Report submitted to our moderation team. Thank you for keeping HunarConnect safe.</p>
                <button
                  type="button"
                  onClick={() => {
                    setReportSent(false);
                    setShowReportModal(false);
                  }}
                  className="w-full rounded-xl bg-[#24152F] py-2.5 text-sm font-bold text-white"
                >
                  Close
                </button>
              </div>
            ) : (
              <form onSubmit={submitReport} className="space-y-3">
                <select
                  value={reportReason}
                  onChange={(e) => setReportReason(e.target.value)}
                  className="w-full rounded-xl border border-[#24152F]/15 px-3 py-2 text-sm"
                >
                  <option>Misleading information</option>
                  <option>Suspicious or unsafe behavior</option>
                  <option>Fake portfolio work</option>
                  <option>Harassment or abuse</option>
                </select>
                <textarea
                  required
                  minLength={10}
                  rows={3}
                  value={reportDetails}
                  onChange={(e) => setReportDetails(e.target.value)}
                  placeholder="Describe what happened..."
                  className="w-full rounded-xl border border-[#24152F]/15 px-3 py-2 text-sm"
                />
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setShowReportModal(false)}
                    className="flex-1 rounded-xl border border-[#24152F]/15 py-2 text-xs font-semibold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 rounded-xl bg-[#FF705E] py-2 text-xs font-bold text-white"
                  >
                    Submit Report
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
