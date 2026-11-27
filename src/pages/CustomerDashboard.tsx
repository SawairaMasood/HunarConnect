import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Bookmark, Search, Star } from 'lucide-react';
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import { apiRequest } from '../services/apiClient';

export const CustomerDashboard: React.FC = () => {
  const { user } = useAuth();
  const { t } = useLanguage();
  const queryClient = useQueryClient();

  const [reviewWorkerId, setReviewWorkerId] = useState<string | null>(null);
  const [reviewReqId, setReviewReqId] = useState<string | null>(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');

  const { data: reqsData } = useQuery({
    queryKey: ['customer-requests', user?.id],
    queryFn: () => apiRequest<{ requests: any[] }>('/api/customer/requests'),
  });

  const { data: savedData } = useQuery({
    queryKey: ['saved-items', user?.id],
    queryFn: () =>
      apiRequest<{ workers: any[]; opportunities: any[]; trainings: any[] }>('/api/customer/saved'),
  });

  const reviewMutation = useMutation({
    mutationFn: () =>
      apiRequest('/api/customer/reviews', {
        method: 'POST',
        body: JSON.stringify({
          workerId: reviewWorkerId,
          serviceRequestId: reviewReqId,
          rating,
          comment,
        }),
      }),
    onSuccess: () => {
      setReviewWorkerId(null);
      setComment('');
      queryClient.invalidateQueries({ queryKey: ['customer-requests'] });
    },
  });

  const cancelRequest = async (id: string) => {
    await apiRequest(`/api/customer/requests/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ status: 'CANCELLED' }),
    });
    queryClient.invalidateQueries({ queryKey: ['customer-requests'] });
  };

  const requests = reqsData?.requests || [];
  const savedWorkers = savedData?.workers || [];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#24152F]/10 pb-5">
        <div>
          <span className="text-xs font-mono-num uppercase tracking-[0.2em] text-[#FF705E] font-semibold">
            CLIENT & EMPLOYER WORKSPACE
          </span>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#24152F] mt-1">
            Customer & Employer Dashboard
          </h1>
          <p className="text-xs text-[#5A5363] mt-1">
            Welcome, {user?.fullName} · {user?.district}, {user?.province}
          </p>
        </div>
        <Link
          to="/talent"
          className="inline-flex items-center gap-2 rounded-xl bg-[#24152F] px-5 py-3 text-xs font-bold text-white hover:bg-[#352044]"
        >
          <Search className="w-4 h-4" />
          Discover Skilled Talent
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 rounded-3xl border border-[#24152F]/10 bg-white p-6 space-y-4">
          <h2 className="font-display text-lg font-bold text-[#24152F]">My Service Requests & Bookings</h2>
          {requests.length === 0 ? (
            <div className="py-8 text-center space-y-2">
              <p className="text-sm text-[#5A5363]">{t.emptyStates.dashboardBody}</p>
              <Link to="/talent" className="text-xs font-bold text-[#FF705E] underline">
                Browse Talent Directory →
              </Link>
            </div>
          ) : (
            <div className="divide-y divide-[#24152F]/10">
              {requests.map((r) => (
                <div key={r.id} className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="text-xs font-mono-num text-[#5A5363]">{r.status} · {r.location}</div>
                    <h3 className="font-display text-sm font-bold text-[#24152F]">{r.title}</h3>
                    <div className="text-xs text-[#5A5363] mt-0.5">
                      Member: <Link to={`/talent/${r.workerId}`} className="underline font-semibold text-[#24152F]">{r.worker?.fullName}</Link>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {r.status === 'PENDING' && (
                      <button type="button" onClick={() => cancelRequest(r.id)} className="rounded-xl border border-[#FF705E] px-3 py-1.5 text-xs font-bold text-[#FF705E]">
                        Cancel
                      </button>
                    )}
                    {r.status === 'COMPLETED' && (
                      <button
                        type="button"
                        onClick={() => {
                          setReviewWorkerId(r.workerId);
                          setReviewReqId(r.id);
                        }}
                        className="inline-flex items-center gap-1 rounded-xl bg-[#24152F] px-3.5 py-1.5 text-xs font-bold text-white"
                      >
                        <Star className="w-3.5 h-3.5 text-[#FFCA70]" />
                        Write Review
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-3xl border border-[#24152F]/10 bg-white p-6 space-y-4 h-fit">
          <h2 className="font-display text-lg font-bold text-[#24152F] flex items-center gap-2">
            <Bookmark className="w-4 h-4 text-[#FF705E]" />
            Saved Talent ({savedWorkers.length})
          </h2>
          {savedWorkers.length === 0 ? (
            <p className="text-xs text-[#5A5363]">Save skilled members from the directory to revisit them quickly.</p>
          ) : (
            <div className="divide-y divide-[#24152F]/10">
              {savedWorkers.map((w) => (
                <div key={w.id} className="py-3 flex items-center justify-between gap-2 text-xs">
                  <div>
                    <div className="font-bold text-[#24152F]">{w.fullName}</div>
                    <div className="text-[#5A5363]">{w.district}</div>
                  </div>
                  <Link to={`/talent/${w.id}`} className="font-bold text-[#FF705E] hover:underline">
                    View →
                  </Link>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {reviewWorkerId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#24152F]/65 p-4" role="dialog" aria-modal="true">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              reviewMutation.mutate();
            }}
            className="w-full max-w-md rounded-3xl bg-white border border-[#24152F]/15 p-6 space-y-4 shadow-2xl"
          >
            <h3 className="font-display text-lg font-bold text-[#24152F]">Review Completed Service</h3>
            <div>
              <label className="block text-xs font-semibold mb-1">Rating (1 to 5)</label>
              <select value={rating} onChange={(e) => setRating(Number(e.target.value))} className="w-full rounded-xl border border-[#24152F]/15 px-3 py-2 text-sm">
                <option value={5}>5 — Excellent</option>
                <option value={4}>4 — Good</option>
                <option value={3}>3 — Satisfactory</option>
                <option value={2}>2 — Needs Improvement</option>
                <option value={1}>1 — Poor</option>
              </select>
            </div>
            <textarea required minLength={5} rows={3} value={comment} onChange={(e) => setComment(e.target.value)} placeholder="Share honest feedback..." className="w-full rounded-xl border border-[#24152F]/15 px-3 py-2 text-sm" />
            <div className="flex gap-2">
              <button type="button" onClick={() => setReviewWorkerId(null)} className="flex-1 rounded-xl border border-[#24152F]/15 py-2.5 text-xs font-semibold">Cancel</button>
              <button type="submit" className="flex-1 rounded-xl bg-[#FF705E] py-2.5 text-xs font-bold text-white">Submit Review</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
