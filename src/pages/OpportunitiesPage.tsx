import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowUpRight, Bell, Briefcase, Calendar, CheckCircle2, MapPin, Plus, Search } from 'lucide-react';
import React, { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import { apiRequest } from '../services/apiClient';

const OPP_TYPES = [
  'EMPLOYMENT',
  'FREELANCING',
  'LOCAL_WORK',
  'REMOTE_WORK',
  'APPRENTICESHIP',
  'INTERNSHIP',
  'SCHOLARSHIP',
  'VOCATIONAL_TRAINING',
  'WORKSHOP',
  'ENTREPRENEURSHIP',
  'SMALL_BUSINESS',
];

export const OpportunitiesPage: React.FC = () => {
  const { user } = useAuth();
  const { t } = useLanguage();
  const queryClient = useQueryClient();
  const [searchParams] = useSearchParams();

  const [q, setQ] = useState(searchParams.get('q') || '');
  const [type, setType] = useState(searchParams.get('type') || '');
  const [workMode, setWorkMode] = useState(searchParams.get('workMode') || '');
  const [district, setDistrict] = useState(searchParams.get('district') || '');
  const [experienceLevel, setExperienceLevel] = useState('');
  const [womenOnly, setWomenOnly] = useState(searchParams.get('womenOnly') === 'true');
  const [showCreateForm, setShowCreateForm] = useState(false);

  const [newTitle, setNewTitle] = useState('');
  const [newOrg, setNewOrg] = useState(user?.fullName || '');
  const [newType, setNewType] = useState('LOCAL_WORK');
  const [newWorkMode, setNewWorkMode] = useState('ON_SITE');
  const [newDistrict, setNewDistrict] = useState(user?.district || 'Lahore');
  const [newProvince, setNewProvince] = useState(user?.province || 'Punjab');
  const [newComp, setNewComp] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newEligibility, setNewEligibility] = useState('');
  const [newSkills, setNewSkills] = useState('');
  const [newRequirements, setNewRequirements] = useState('');
  const [newDeadline, setNewDeadline] = useState('2027-01-30');
  const [newWomen, setNewWomen] = useState(false);

  const [alertEmail, setAlertEmail] = useState('');
  const [alertInterest, setAlertInterest] = useState('');
  const [alertMsg, setAlertMsg] = useState<string | null>(null);
  const [alertErr, setAlertErr] = useState<string | null>(null);

  const { data: locationsData } = useQuery({
    queryKey: ['locations'],
    queryFn: () => apiRequest<{ provinces: string[]; districts: any[] }>('/api/marketplace/locations'),
  });

  const { data, isLoading } = useQuery({
    queryKey: ['opportunities', q, type, workMode, district, experienceLevel, womenOnly],
    queryFn: () => {
      const qs = new URLSearchParams({ limit: '18' });
      if (q) qs.set('q', q);
      if (type) qs.set('type', type);
      if (workMode) qs.set('workMode', workMode);
      if (district) qs.set('district', district);
      if (experienceLevel) qs.set('experienceLevel', experienceLevel);
      if (womenOnly) qs.set('womenOnly', 'true');
      return apiRequest<{ items: any[]; pagination: { total: number } }>(`/api/opportunities?${qs.toString()}`);
    },
  });

  const { data: providerListings } = useQuery({
    queryKey: ['provider-opportunities', user?.id],
    enabled: Boolean(user && (user.role === 'PROVIDER' || user.role === 'ADMIN')),
    queryFn: () => apiRequest<{ listings: any[] }>('/api/opportunities/provider/mine'),
  });

  const createMutation = useMutation({
    mutationFn: () =>
      apiRequest('/api/opportunities', {
        method: 'POST',
        body: JSON.stringify({
          title: newTitle,
          organizationName: newOrg || user?.fullName || 'Community Partner',
          type: newType,
          workMode: newWorkMode,
          district: newDistrict,
          province: newProvince,
          compensation: newComp || null,
          description: newDesc,
          eligibility: newEligibility,
          skillsRequired: newSkills,
          requirements: newRequirements,
          deadline: newDeadline,
          isWomenFocused: newWomen,
        }),
      }),
    onSuccess: () => {
      setShowCreateForm(false);
      setNewTitle('');
      setNewDesc('');
      queryClient.invalidateQueries({ queryKey: ['opportunities'] });
      queryClient.invalidateQueries({ queryKey: ['provider-opportunities'] });
    },
  });

  const handleAlertSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setAlertErr(null);
    setAlertMsg(null);
    try {
      const res = await apiRequest<{ message: string }>('/api/opportunity-alerts', {
        method: 'POST',
        body: JSON.stringify({
          email: alertEmail,
          district: district || undefined,
          interest: alertInterest || undefined,
        }),
      });
      setAlertMsg(res.message);
      setAlertEmail('');
      setAlertInterest('');
    } catch (err) {
      setAlertErr((err as Error).message);
    }
  };

  const updateAppStatus = async (appId: string, status: string) => {
    await apiRequest(`/api/opportunities/applications/${appId}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
    queryClient.invalidateQueries({ queryKey: ['provider-opportunities'] });
  };

  const canPost = user && (user.role === 'PROVIDER' || user.role === 'ADMIN');
  const items = data?.items || [];
  const districts = locationsData?.districts || [];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#24152F]/10 pb-6">
        <div>
          <span className="text-xs font-mono-num uppercase tracking-[0.2em] text-[#FF705E] font-semibold">
            {t.sections.opportunitiesEyebrow}
          </span>
          <h1 className="font-display font-extrabold text-3xl sm:text-4xl text-[#24152F] mt-1">
            {t.sections.opportunitiesTitle}
          </h1>
          <p className="text-sm text-[#5A5363] mt-1 max-w-2xl">
            {t.sections.opportunitiesSubtitle}
          </p>
        </div>
        {canPost && (
          <button
            type="button"
            onClick={() => setShowCreateForm((v) => !v)}
            className="inline-flex items-center gap-2 rounded-xl bg-[#24152F] px-5 py-3 text-xs font-bold text-white hover:bg-[#352044] whitespace-nowrap min-h-[44px]"
          >
            <Plus className="w-4 h-4" />
            Post Opportunity
          </button>
        )}
      </div>

      {/* Provider Post Form */}
      {canPost && showCreateForm && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            createMutation.mutate();
          }}
          className="rounded-3xl border border-[#24152F]/12 bg-white p-6 sm:p-8 space-y-4 shadow-sm"
        >
          <h2 className="font-display text-lg font-bold text-[#24152F]">Publish New Opportunity</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <input required placeholder="Opportunity Title" value={newTitle} onChange={(e) => setNewTitle(e.target.value)} className="rounded-xl border border-[#24152F]/15 bg-[#FAF8F5] px-3 py-2.5 text-sm" />
            <input required placeholder="Organization Name" value={newOrg} onChange={(e) => setNewOrg(e.target.value)} className="rounded-xl border border-[#24152F]/15 bg-[#FAF8F5] px-3 py-2.5 text-sm" />
            <select value={newType} onChange={(e) => setNewType(e.target.value)} className="rounded-xl border border-[#24152F]/15 bg-[#FAF8F5] px-3 py-2.5 text-sm">
              {OPP_TYPES.map((item) => <option key={item} value={item}>{item.replace(/_/g, ' ')}</option>)}
            </select>
            <select value={newWorkMode} onChange={(e) => setNewWorkMode(e.target.value)} className="rounded-xl border border-[#24152F]/15 bg-[#FAF8F5] px-3 py-2.5 text-sm">
              <option value="ON_SITE">On-Site</option>
              <option value="HOME_BASED">Home-Based</option>
              <option value="REMOTE">Remote</option>
              <option value="HYBRID">Hybrid</option>
            </select>
            <input required placeholder="Province" value={newProvince} onChange={(e) => setNewProvince(e.target.value)} className="rounded-xl border border-[#24152F]/15 bg-[#FAF8F5] px-3 py-2.5 text-sm" />
            <input required placeholder="District" value={newDistrict} onChange={(e) => setNewDistrict(e.target.value)} className="rounded-xl border border-[#24152F]/15 bg-[#FAF8F5] px-3 py-2.5 text-sm" />
            <input placeholder="Compensation / Stipend (e.g., PKR 25,000/mo)" value={newComp} onChange={(e) => setNewComp(e.target.value)} className="rounded-xl border border-[#24152F]/15 bg-[#FAF8F5] px-3 py-2.5 text-sm" />
            <input required type="date" value={newDeadline} onChange={(e) => setNewDeadline(e.target.value)} className="rounded-xl border border-[#24152F]/15 bg-[#FAF8F5] px-3 py-2.5 text-sm" />
            <label className="inline-flex items-center gap-2 text-xs font-medium px-2">
              <input type="checkbox" checked={newWomen} onChange={(e) => setNewWomen(e.target.checked)} />
              Women-focused / Home-safe
            </label>
          </div>
          <textarea required minLength={15} rows={3} placeholder="Description" value={newDesc} onChange={(e) => setNewDesc(e.target.value)} className="w-full rounded-xl border border-[#24152F]/15 bg-[#FAF8F5] px-3 py-2.5 text-sm" />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <input required placeholder="Eligibility" value={newEligibility} onChange={(e) => setNewEligibility(e.target.value)} className="rounded-xl border border-[#24152F]/15 bg-[#FAF8F5] px-3 py-2.5 text-sm" />
            <input required placeholder="Skills Required" value={newSkills} onChange={(e) => setNewSkills(e.target.value)} className="rounded-xl border border-[#24152F]/15 bg-[#FAF8F5] px-3 py-2.5 text-sm" />
            <input required placeholder="Application Requirements" value={newRequirements} onChange={(e) => setNewRequirements(e.target.value)} className="rounded-xl border border-[#24152F]/15 bg-[#FAF8F5] px-3 py-2.5 text-sm" />
          </div>
          {createMutation.isError && <p className="text-xs text-[#FF705E] font-medium">{(createMutation.error as Error).message}</p>}
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setShowCreateForm(false)} className="rounded-xl border border-[#24152F]/15 px-4 py-2 text-xs font-semibold">Cancel</button>
            <button type="submit" disabled={createMutation.isPending} className="rounded-xl bg-[#FF705E] px-5 py-2 text-xs font-bold text-white hover:bg-[#ff5a45]">
              {createMutation.isPending ? 'Publishing...' : 'Publish Listing'}
            </button>
          </div>
        </form>
      )}

      {/* Filter Bar */}
      <div className="rounded-3xl border border-[#24152F]/10 bg-white p-5 shadow-sm grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        <div className="relative lg:col-span-2">
          <Search className="w-4 h-4 text-[#5A5363] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search opportunities, skills, or organizations..."
            className="w-full rounded-xl border border-[#24152F]/12 bg-[#FAF8F5] pl-10 pr-3 py-2.5 text-sm"
          />
        </div>
        <select value={type} onChange={(e) => setType(e.target.value)} aria-label="Opportunity type" className="rounded-xl border border-[#24152F]/12 bg-[#FAF8F5] px-3 py-2.5 text-sm">
          <option value="">All Opportunity Types</option>
          {OPP_TYPES.map((item) => <option key={item} value={item}>{item.replace(/_/g, ' ')}</option>)}
        </select>
        <select value={workMode} onChange={(e) => setWorkMode(e.target.value)} aria-label="Work mode" className="rounded-xl border border-[#24152F]/12 bg-[#FAF8F5] px-3 py-2.5 text-sm">
          <option value="">All Work Modes</option>
          <option value="HOME_BASED">Home-Based</option>
          <option value="ON_SITE">On-Site</option>
          <option value="REMOTE">Remote</option>
          <option value="HYBRID">Hybrid</option>
        </select>
        <select value={district} onChange={(e) => setDistrict(e.target.value)} aria-label="District filter" className="rounded-xl border border-[#24152F]/12 bg-[#FAF8F5] px-3 py-2.5 text-sm">
          <option value="">All Districts</option>
          {districts.map((d) => (
            <option key={d.name} value={d.name}>{d.name}</option>
          ))}
        </select>
        <div className="lg:col-span-5 flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#24152F]/8 text-xs">
          <div className="flex flex-wrap items-center gap-4">
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={womenOnly} onChange={(e) => setWomenOnly(e.target.checked)} />
              <span>Women-Focused Programs</span>
            </label>
            <select value={experienceLevel} onChange={(e) => setExperienceLevel(e.target.value)} aria-label="Experience level" className="rounded-lg border border-[#24152F]/12 bg-[#FAF8F5] px-2.5 py-1.5">
              <option value="">Any Experience Level</option>
              <option value="ENTRY">Entry Level</option>
              <option value="INTERMEDIATE">Intermediate</option>
              <option value="EXPERIENCED">Experienced</option>
            </select>
          </div>
          <span className="font-mono-num text-[#5A5363]">{data?.pagination?.total || 0} open listings</span>
        </div>
      </div>

      {/* Listings or Authentic Empty State */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {[1, 2, 3, 4].map((n) => <div key={n} className="h-44 rounded-3xl bg-white border border-[#24152F]/10 animate-pulse" />)}
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-3xl border border-[#24152F]/10 bg-white p-8 sm:p-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-[#FFCA70]/25 text-[#24152F] flex items-center justify-center">
              <Bell className="w-6 h-6" />
            </div>
            <h2 className="font-display font-bold text-2xl sm:text-3xl text-[#24152F]">
              {t.emptyStates.opportunitiesTitle}
            </h2>
            <p className="text-sm text-[#5A5363] leading-relaxed">
              {t.emptyStates.opportunitiesBody}
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <Link to="/register?role=PROVIDER" className="inline-flex items-center gap-1.5 rounded-xl bg-[#24152F] px-5 py-3 text-xs font-bold text-white hover:bg-[#352044]">
                Publish as Organization <ArrowUpRight className="w-4 h-4" />
              </Link>
              <Link to="/organizations" className="rounded-xl border border-[#24152F]/15 px-5 py-3 text-xs font-bold text-[#24152F] hover:bg-[#FAF8F5]">
                Partner Information
              </Link>
            </div>
          </div>

          <form onSubmit={handleAlertSignup} className="lg:col-span-5 rounded-2xl bg-[#FAF8F5] border border-[#24152F]/10 p-6 space-y-3">
            <h3 className="font-display font-bold text-base text-[#24152F]">Get Notified When Opportunities Open</h3>
            <p className="text-xs text-[#5A5363]">Receive alerts when verified jobs, apprenticeships, or grants match your field.</p>
            <input
              type="email"
              required
              value={alertEmail}
              onChange={(e) => setAlertEmail(e.target.value)}
              placeholder="Your email address"
              className="w-full rounded-xl border border-[#24152F]/15 bg-white px-3 py-2.5 text-sm"
            />
            <input
              value={alertInterest}
              onChange={(e) => setAlertInterest(e.target.value)}
              placeholder="Skill or field of interest (optional)"
              className="w-full rounded-xl border border-[#24152F]/15 bg-white px-3 py-2.5 text-sm"
            />
            {alertMsg && (
              <div className="flex items-center gap-1.5 text-xs font-semibold text-[#24152F]">
                <CheckCircle2 className="w-4 h-4 text-[#A9DCC9]" /> {alertMsg}
              </div>
            )}
            {alertErr && <p className="text-xs text-[#FF705E] font-semibold">{alertErr}</p>}
            <button type="submit" className="w-full rounded-xl bg-[#FF705E] py-3 text-xs font-bold text-white hover:bg-[#ff5a45] min-h-[44px]">
              Register for Opportunity Alerts
            </button>
          </form>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {items.map((opp) => (
            <article key={opp.id} data-cursor="card" className="rounded-3xl border border-[#24152F]/10 bg-white p-6 flex flex-col justify-between space-y-4 hover:shadow-xl hover:shadow-[#24152F]/6 transition-all">
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2 text-xs text-[#5A5363]">
                  <span className="font-mono-num font-bold text-[#FF705E]">{opp.type.replace(/_/g, ' ')}</span>
                  <span>·</span>
                  <span>{opp.workMode.replace(/_/g, ' ')}</span>
                  <span>·</span>
                  <span className="inline-flex items-center gap-1"><MapPin className="w-3.5 h-3.5" />{opp.district}</span>
                </div>
                <h2 className="font-display text-xl font-bold text-[#24152F]">{opp.title}</h2>
                <div className="text-xs font-semibold text-[#352044]">{opp.organizationName}</div>
                <p className="text-sm text-[#5A5363] line-clamp-2">{opp.description}</p>
              </div>
              <div className="pt-3 border-t border-[#24152F]/8 flex items-center justify-between text-xs">
                <span className="inline-flex items-center gap-1 text-[#5A5363] font-mono-num">
                  <Calendar className="w-3.5 h-3.5" />
                  Deadline: {new Date(opp.deadline).toLocaleDateString()}
                </span>
                <Link to={`/opportunities/${opp.id}`} className="inline-flex items-center gap-1 rounded-xl bg-[#24152F] px-4 py-2 font-bold text-white hover:bg-[#352044]">
                  Details & Apply <ArrowUpRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Provider Management Section */}
      {canPost && providerListings && providerListings.listings.length > 0 && (
        <section className="pt-6 border-t border-[#24152F]/10 space-y-4">
          <h2 className="font-display text-xl font-bold text-[#24152F] flex items-center gap-2">
            <Briefcase className="w-5 h-5 text-[#FF705E]" />
            My Posted Opportunities & Applicants
          </h2>
          <div className="space-y-4">
            {providerListings.listings.map((l) => (
              <div key={l.id} className="rounded-3xl border border-[#24152F]/10 bg-white p-6 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-base font-bold text-[#24152F]">{l.title}</h3>
                  <span className="text-xs font-mono-num text-[#5A5363]">{l.applications.length} applicants</span>
                </div>
                {l.applications.length > 0 && (
                  <div className="divide-y divide-[#24152F]/10 border-t border-[#24152F]/10">
                    {l.applications.map((app: any) => (
                      <div key={app.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                        <div>
                          <div className="font-semibold text-[#24152F]">{app.applicant.fullName} · {app.applicant.district}</div>
                          <p className="text-[#5A5363] mt-0.5">{app.coverNote}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-[#352044]">{app.status}</span>
                          <select
                            aria-label="Update applicant status"
                            value={app.status}
                            onChange={(e) => updateAppStatus(app.id, e.target.value)}
                            className="rounded-lg border border-[#24152F]/15 bg-[#FAF8F5] px-2.5 py-1.5 text-xs"
                          >
                            <option value="SUBMITTED">Submitted</option>
                            <option value="SHORTLISTED">Shortlisted</option>
                            <option value="ACCEPTED">Accepted</option>
                            <option value="REJECTED">Rejected</option>
                          </select>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
