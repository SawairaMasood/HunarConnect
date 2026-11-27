import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, Bookmark, Calendar, CheckCircle2, MapPin, Upload } from 'lucide-react';
import React, { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { apiRequest, uploadFile } from '../services/apiClient';

export const OpportunityDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [coverNote, setCoverNote] = useState('');
  const [docUrl, setDocUrl] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);

  const { data, isLoading } = useQuery({
    queryKey: ['opportunity', id],
    queryFn: () => apiRequest<{ opportunity: any }>(`/api/opportunities/${id}`),
  });

  const { data: myAppsData } = useQuery({
    queryKey: ['my-applications', user?.id],
    enabled: Boolean(user),
    queryFn: () => apiRequest<{ applications: any[] }>('/api/opportunities/applications/mine'),
  });

  const existingApplication = (myAppsData?.applications || []).find((a) => a.opportunityId === id);

  const applyMutation = useMutation({
    mutationFn: () =>
      apiRequest(`/api/opportunities/${id}/apply`, {
        method: 'POST',
        body: JSON.stringify({ coverNote, documentUrl: docUrl }),
      }),
    onSuccess: () => {
      setCoverNote('');
      queryClient.invalidateQueries({ queryKey: ['my-applications'] });
    },
  });

  const withdrawMutation = useMutation({
    mutationFn: (appId: string) =>
      apiRequest(`/api/opportunities/applications/${appId}/withdraw`, { method: 'PATCH' }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['my-applications'] });
    },
  });

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const res = await uploadFile(file);
      setDocUrl(res.url);
    } finally {
      setUploading(false);
    }
  };

  const toggleSave = async () => {
    if (!user) return navigate('/login');
    await apiRequest('/api/customer/saved', {
      method: 'POST',
      body: JSON.stringify({ itemType: 'OPPORTUNITY', itemId: id }),
    });
  };

  if (isLoading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12">
        <div className="h-64 bg-white rounded-3xl border border-[#24152F]/10 animate-pulse" />
      </div>
    );
  }

  const opp = data?.opportunity;
  if (!opp) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center space-y-3">
        <h1 className="font-display text-2xl font-bold text-[#24152F]">Opportunity Not Found</h1>
        <Link to="/opportunities" className="text-sm font-bold text-[#FF705E] underline inline-block">
          Back to Opportunities
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 space-y-6">
      <Link to="/opportunities" className="inline-flex items-center gap-1.5 text-xs font-bold text-[#352044] hover:text-[#FF705E]">
        <ArrowLeft className="w-3.5 h-3.5" /> Back to Opportunities
      </Link>

      <div className="rounded-3xl border border-[#24152F]/10 bg-white p-6 sm:p-8 space-y-6 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-[#24152F]/10 pb-5">
          <div className="space-y-2">
            <div className="text-xs font-mono-num text-[#5A5363] flex flex-wrap items-center gap-2">
              <span className="font-bold text-[#FF705E]">{opp.type.replace(/_/g, ' ')}</span>
              <span>·</span>
              <span>{opp.workMode.replace(/_/g, ' ')}</span>
              <span>·</span>
              <span>{opp.experienceLevel}</span>
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#24152F]">{opp.title}</h1>
            <div className="text-sm font-semibold text-[#352044]">{opp.organizationName}</div>
            <div className="flex flex-wrap items-center gap-4 text-xs text-[#5A5363]">
              <span className="inline-flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-[#FF705E]" />
                {opp.district}, {opp.province}
              </span>
              <span className="inline-flex items-center gap-1 font-mono-num">
                <Calendar className="w-3.5 h-3.5" />
                Deadline: {new Date(opp.deadline).toLocaleDateString()}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={toggleSave}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#24152F]/15 px-4 py-2 text-xs font-bold text-[#24152F] hover:bg-[#FAF8F5] shrink-0"
          >
            <Bookmark className="w-4 h-4" />
            Save
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="md:col-span-2 space-y-5">
            <div>
              <h2 className="font-display text-base font-bold text-[#24152F]">Description</h2>
              <p className="text-sm text-[#5A5363] mt-1.5 leading-relaxed">{opp.description}</p>
            </div>
            <div>
              <h2 className="font-display text-base font-bold text-[#24152F]">Eligibility Criteria</h2>
              <p className="text-sm text-[#5A5363] mt-1.5">{opp.eligibility}</p>
            </div>
            <div>
              <h2 className="font-display text-base font-bold text-[#24152F]">Skills Required</h2>
              <p className="text-sm text-[#5A5363] mt-1.5">{opp.skillsRequired}</p>
            </div>
            <div>
              <h2 className="font-display text-base font-bold text-[#24152F]">Application Requirements</h2>
              <p className="text-sm text-[#5A5363] mt-1.5">{opp.requirements}</p>
            </div>
          </div>

          <div className="rounded-2xl border border-[#24152F]/10 bg-[#FAF8F5] p-5 space-y-4 h-fit">
            <div>
              <div className="text-xs text-[#5A5363]">Compensation / Support</div>
              <div className="text-sm font-bold text-[#24152F] mt-0.5">{opp.compensation || 'Specified upon selection'}</div>
            </div>
            <div>
              <div className="text-xs text-[#5A5363]">Applications Received</div>
              <div className="text-sm font-mono-num font-bold text-[#24152F] mt-0.5">{opp._count?.applications || 0}</div>
            </div>

            {existingApplication ? (
              <div className="rounded-xl border border-[#A9DCC9] bg-white p-4 space-y-2.5">
                <div className="flex items-center gap-1.5 text-xs font-bold text-[#24152F]">
                  <CheckCircle2 className="w-4 h-4 text-[#A9DCC9]" />
                  Application Status: {existingApplication.status}
                </div>
                {existingApplication.status !== 'WITHDRAWN' && (
                  <button
                    type="button"
                    onClick={() => withdrawMutation.mutate(existingApplication.id)}
                    className="w-full rounded-xl border border-[#FF705E] py-2 text-xs font-bold text-[#FF705E]"
                  >
                    Withdraw Application
                  </button>
                )}
              </div>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!user) return navigate('/login');
                  applyMutation.mutate();
                }}
                className="space-y-3 pt-2 border-t border-[#24152F]/10"
              >
                <label className="block text-xs font-bold text-[#24152F]">Apply Now</label>
                <textarea
                  required
                  minLength={10}
                  rows={4}
                  value={coverNote}
                  onChange={(e) => setCoverNote(e.target.value)}
                  placeholder="Write a brief note about your relevant skill or experience..."
                  className="w-full rounded-xl border border-[#24152F]/15 bg-white px-3 py-2 text-xs"
                />
                {user && (
                  <label className="flex items-center gap-2 text-xs text-[#5A5363] cursor-pointer">
                    <Upload className="w-4 h-4 text-[#24152F]" />
                    <span>{uploading ? 'Uploading...' : docUrl ? 'Document attached' : 'Attach certificate/sample (optional)'}</span>
                    <input type="file" accept=".jpg,.jpeg,.png,.webp,.pdf" onChange={handleFileUpload} className="hidden" />
                  </label>
                )}
                {applyMutation.isError && <p className="text-xs text-[#FF705E]">{(applyMutation.error as Error).message}</p>}
                <button
                  type="submit"
                  disabled={applyMutation.isPending}
                  className="w-full rounded-xl bg-[#FF705E] py-3 text-xs font-bold text-white hover:bg-[#ff5a45] min-h-[44px]"
                >
                  {user ? (applyMutation.isPending ? 'Submitting...' : 'Submit Application') : 'Sign In to Apply'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
