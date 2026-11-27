import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  CheckCircle2,
  FolderPlus,
  ShieldAlert,
  ShieldCheck,
  Users,
  XCircle,
} from 'lucide-react';
import React, { useState } from 'react';
import { apiRequest } from '../services/apiClient';

export const AdminDashboard: React.FC = () => {
  const queryClient = useQueryClient();
  const [tab, setTab] = useState<'overview' | 'users' | 'verifications' | 'opportunities' | 'reports' | 'categories' | 'logs'>('overview');
  const [userSearch, setUserSearch] = useState('');

  const [catSlug, setCatSlug] = useState('');
  const [catEn, setCatEn] = useState('');
  const [catUr, setCatUr] = useState('');
  const [catDesc, setCatDesc] = useState('');

  const { data: overview } = useQuery({
    queryKey: ['admin-overview'],
    queryFn: () => apiRequest<any>('/api/admin/overview'),
  });

  const { data: usersData } = useQuery({
    queryKey: ['admin-users', userSearch],
    enabled: tab === 'users',
    queryFn: () => apiRequest<{ users: any[] }>(`/api/admin/users?q=${encodeURIComponent(userSearch)}`),
  });

  const { data: verifData } = useQuery({
    queryKey: ['admin-verifications'],
    enabled: tab === 'verifications',
    queryFn: () => apiRequest<{ requests: any[] }>('/api/admin/verifications'),
  });

  const { data: oppsData } = useQuery({
    queryKey: ['admin-opportunities'],
    enabled: tab === 'opportunities',
    queryFn: () => apiRequest<{ opportunities: any[] }>('/api/admin/opportunities'),
  });

  const { data: reportsData } = useQuery({
    queryKey: ['admin-reports'],
    enabled: tab === 'reports',
    queryFn: () => apiRequest<{ reports: any[] }>('/api/admin/reports'),
  });

  const { data: logsData } = useQuery({
    queryKey: ['admin-logs'],
    enabled: tab === 'logs',
    queryFn: () => apiRequest<{ logs: any[] }>('/api/admin/audit-logs'),
  });

  const toggleUserStatus = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) =>
      apiRequest(`/api/admin/users/${id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-users'] });
      queryClient.invalidateQueries({ queryKey: ['admin-overview'] });
    },
  });

  const reviewVerification = useMutation({
    mutationFn: ({ id, status }: { id: string; status: 'APPROVED' | 'REJECTED' }) =>
      apiRequest(`/api/admin/verifications/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-verifications'] });
      queryClient.invalidateQueries({ queryKey: ['admin-overview'] });
    },
  });

  const resolveReport = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) =>
      apiRequest(`/api/admin/reports/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status, resolution: 'Reviewed by platform administrator.' }),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-reports'] });
      queryClient.invalidateQueries({ queryKey: ['admin-overview'] });
    },
  });

  const moderateOpp = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) =>
      apiRequest(`/api/admin/opportunities/${id}/moderate`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin-opportunities'] }),
  });

  const createCategory = useMutation({
    mutationFn: () =>
      apiRequest('/api/admin/categories', {
        method: 'POST',
        body: JSON.stringify({
          slug: catSlug,
          nameEn: catEn,
          nameUr: catUr,
          description: catDesc,
        }),
      }),
    onSuccess: () => {
      setCatSlug('');
      setCatEn('');
      setCatUr('');
      setCatDesc('');
      queryClient.invalidateQueries({ queryKey: ['admin-overview'] });
      queryClient.invalidateQueries({ queryKey: ['categories'] });
    },
  });

  const kpis = overview?.kpis || {};
  const workersByDistrict = overview?.workersByDistrict || [];
  const maxDistrict = Math.max(1, ...workersByDistrict.map((d: any) => d.count));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      <div className="border-b border-[#24152F]/10 pb-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-mono-num uppercase tracking-[0.2em] text-[#FF705E] font-semibold">
            GOVERNANCE CONSOLE
          </span>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#24152F] flex items-center gap-2 mt-1">
            <ShieldCheck className="w-6 h-6 text-[#FF705E]" />
            Platform Administration
          </h1>
          <p className="text-xs text-[#5A5363] mt-1">
            Server-authorized governance, verification review, opportunity moderation, and audit trails.
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-1 p-1.5 bg-white border border-[#24152F]/10 rounded-2xl overflow-x-auto w-fit">
        {([
          { id: 'overview', label: 'Overview' },
          { id: 'users', label: 'Users' },
          { id: 'verifications', label: `Verifications (${kpis.pendingVerifications || 0})` },
          { id: 'opportunities', label: 'Opportunities' },
          { id: 'reports', label: `Reports (${kpis.openReports || 0})` },
          { id: 'categories', label: 'Categories' },
          { id: 'logs', label: 'Audit Logs' },
        ] as const).map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`px-3.5 py-2 text-xs font-bold rounded-xl whitespace-nowrap transition-colors ${
              tab === item.id ? 'bg-[#24152F] text-white' : 'text-[#5A5363] hover:text-[#24152F]'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {tab === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[
              { label: 'Total Users', value: kpis.totalUsers ?? '—' },
              { label: 'Active Talent', value: kpis.activeWorkers ?? '—' },
              { label: 'Customers', value: kpis.customers ?? '—' },
              { label: 'Providers', value: kpis.providers ?? '—' },
              { label: 'Active Services', value: kpis.activeServices ?? '—' },
              { label: 'Pending Verifications', value: kpis.pendingVerifications ?? '—' },
              { label: 'Open Reports', value: kpis.openReports ?? '—' },
              { label: 'Total Applications', value: kpis.totalApplications ?? '—' },
            ].map((k) => (
              <div key={k.label} className="rounded-2xl border border-[#24152F]/10 bg-white p-4">
                <div className="text-xs text-[#5A5363]">{k.label}</div>
                <div className="font-mono-num text-2xl font-bold text-[#24152F] mt-1">{k.value}</div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="rounded-3xl border border-[#24152F]/10 bg-white p-6 space-y-4">
              <h2 className="font-display text-base font-bold text-[#24152F]">Registrations by District</h2>
              {workersByDistrict.length === 0 ? (
                <p className="text-xs text-[#5A5363]">District distribution appears once skilled members register.</p>
              ) : (
                <div className="space-y-3">
                  {workersByDistrict.map((d: any) => (
                    <div key={d.district} className="space-y-1 text-xs">
                      <div className="flex justify-between font-medium">
                        <span>{d.district}</span>
                        <span className="font-mono-num">{d.count}</span>
                      </div>
                      <div className="h-2.5 rounded-full bg-[#FAF8F5] border border-[#24152F]/10 overflow-hidden">
                        <div className="h-full bg-[#FF705E]" style={{ width: `${(d.count / maxDistrict) * 100}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="rounded-3xl border border-[#24152F]/10 bg-white p-6 space-y-4">
              <h2 className="font-display text-base font-bold text-[#24152F]">Category Activity Distribution</h2>
              <div className="divide-y divide-[#24152F]/10 max-h-72 overflow-y-auto">
                {(overview?.categoryDistribution || []).map((c: any) => (
                  <div key={c.name} className="py-2 flex items-center justify-between text-xs">
                    <span className="font-medium text-[#211D27]">{c.name}</span>
                    <span className="font-mono-num text-[#5A5363]">
                      {c.services} services · {c.opportunities} opps
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {tab === 'users' && (
        <div className="rounded-3xl border border-[#24152F]/10 bg-white p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h2 className="font-display text-lg font-bold text-[#24152F] flex items-center gap-2">
              <Users className="w-5 h-5 text-[#FF705E]" />
              User Directory
            </h2>
            <input
              type="search"
              value={userSearch}
              onChange={(e) => setUserSearch(e.target.value)}
              placeholder="Search name, email, or district..."
              className="w-64 rounded-xl border border-[#24152F]/15 bg-[#FAF8F5] px-3 py-2 text-xs"
            />
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#24152F]/10 text-[#5A5363]">
                <tr>
                  <th className="py-2.5 pr-4">Name</th>
                  <th className="py-2.5 pr-4">Role</th>
                  <th className="py-2.5 pr-4">Location</th>
                  <th className="py-2.5 pr-4">Status</th>
                  <th className="py-2.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#24152F]/10">
                {(usersData?.users || []).map((u) => (
                  <tr key={u.id} className="h-12">
                    <td className="pr-4 font-bold text-[#24152F]">
                      {u.fullName}
                      <div className="text-[11px] font-normal text-[#5A5363]">{u.email}</div>
                    </td>
                    <td className="pr-4">{u.role}</td>
                    <td className="pr-4">{u.district}, {u.province}</td>
                    <td className="pr-4 font-semibold">{u.status}</td>
                    <td className="text-right">
                      {u.role !== 'ADMIN' && (
                        <button
                          type="button"
                          onClick={() =>
                            toggleUserStatus.mutate({
                              id: u.id,
                              status: u.status === 'ACTIVE' ? 'SUSPENDED' : 'ACTIVE',
                            })
                          }
                          className="rounded-xl border border-[#24152F]/15 px-3 py-1 font-semibold hover:border-[#24152F]"
                        >
                          {u.status === 'ACTIVE' ? 'Suspend' : 'Activate'}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'verifications' && (
        <div className="rounded-3xl border border-[#24152F]/10 bg-white p-6 space-y-4">
          <h2 className="font-display text-lg font-bold text-[#24152F]">Member Verification Queue</h2>
          {(verifData?.requests || []).length === 0 ? (
            <p className="text-xs text-[#5A5363]">No verification submissions pending.</p>
          ) : (
            <div className="divide-y divide-[#24152F]/10">
              {(verifData?.requests || []).map((r) => (
                <div key={r.id} className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs">
                  <div className="space-y-1">
                    <div className="font-bold text-[#24152F]">{r.user?.fullName} · {r.user?.district}</div>
                    <div className="text-[#5A5363]">
                      Document: {r.documentType} · ID: <span className="font-mono-num">{r.documentNumber}</span> · Status: {r.status}
                    </div>
                    {r.notes && <p className="text-[#211D27]">{r.notes}</p>}
                  </div>
                  {r.status === 'PENDING' && (
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => reviewVerification.mutate({ id: r.id, status: 'APPROVED' })}
                        className="inline-flex items-center gap-1 rounded-xl bg-[#24152F] px-3 py-1.5 font-semibold text-white"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#A9DCC9]" /> Approve
                      </button>
                      <button
                        type="button"
                        onClick={() => reviewVerification.mutate({ id: r.id, status: 'REJECTED' })}
                        className="inline-flex items-center gap-1 rounded-xl border border-[#FF705E] px-3 py-1.5 font-semibold text-[#FF705E]"
                      >
                        <XCircle className="w-3.5 h-3.5" /> Reject
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === 'opportunities' && (
        <div className="rounded-3xl border border-[#24152F]/10 bg-white p-6 space-y-4">
          <h2 className="font-display text-lg font-bold text-[#24152F]">Opportunity Moderation</h2>
          {(oppsData?.opportunities || []).length === 0 ? (
            <p className="text-xs text-[#5A5363]">No opportunities posted yet.</p>
          ) : (
            <div className="divide-y divide-[#24152F]/10">
              {(oppsData?.opportunities || []).map((o) => (
                <div key={o.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                  <div>
                    <div className="font-bold text-[#24152F]">{o.title}</div>
                    <div className="text-[#5A5363]">{o.organizationName} · {o.district} · Status: {o.status}</div>
                  </div>
                  <div className="flex gap-2">
                    <button type="button" onClick={() => moderateOpp.mutate({ id: o.id, status: 'OPEN' })} className="rounded-xl border border-[#24152F]/20 px-3 py-1 font-semibold text-[#24152F]">Open</button>
                    <button type="button" onClick={() => moderateOpp.mutate({ id: o.id, status: 'MODERATED' })} className="rounded-xl border border-[#FF705E] px-3 py-1 font-semibold text-[#FF705E]">Hide</button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === 'reports' && (
        <div className="rounded-3xl border border-[#24152F]/10 bg-white p-6 space-y-4">
          <h2 className="font-display text-lg font-bold text-[#24152F] flex items-center gap-2">
            <ShieldAlert className="w-5 h-5 text-[#FF705E]" />
            Reports & Complaints
          </h2>
          {(reportsData?.reports || []).length === 0 ? (
            <p className="text-xs text-[#5A5363]">No reports filed yet.</p>
          ) : (
            <div className="divide-y divide-[#24152F]/10">
              {(reportsData?.reports || []).map((rep) => (
                <div key={rep.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                  <div>
                    <div className="font-bold text-[#24152F]">{rep.targetType} · {rep.reason}</div>
                    <div className="text-[#5A5363]">Reported by {rep.reporter?.fullName} · Status: {rep.status}</div>
                    <p className="text-[#211D27] mt-1">{rep.details}</p>
                  </div>
                  {rep.status !== 'RESOLVED' && (
                    <div className="flex gap-2">
                      <button type="button" onClick={() => resolveReport.mutate({ id: rep.id, status: 'RESOLVED' })} className="rounded-xl bg-[#24152F] px-3 py-1.5 text-white font-semibold">Resolve</button>
                      <button type="button" onClick={() => resolveReport.mutate({ id: rep.id, status: 'DISMISSED' })} className="rounded-xl border border-[#24152F]/15 px-3 py-1.5 font-semibold">Dismiss</button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === 'categories' && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            createCategory.mutate();
          }}
          className="rounded-3xl border border-[#24152F]/10 bg-white p-6 space-y-4 max-w-lg"
        >
          <h2 className="font-display text-lg font-bold text-[#24152F] flex items-center gap-2">
            <FolderPlus className="w-5 h-5 text-[#FF705E]" /> Add Skill Category
          </h2>
          <input required value={catSlug} onChange={(e) => setCatSlug(e.target.value)} placeholder="Slug (e.g., solar-maintenance)" className="w-full rounded-xl border border-[#24152F]/15 px-3.5 py-2.5 text-sm" />
          <input required value={catEn} onChange={(e) => setCatEn(e.target.value)} placeholder="English Name" className="w-full rounded-xl border border-[#24152F]/15 px-3.5 py-2.5 text-sm" />
          <input required value={catUr} onChange={(e) => setCatUr(e.target.value)} placeholder="Urdu Name" className="w-full rounded-xl border border-[#24152F]/15 px-3.5 py-2.5 text-sm" />
          <textarea required rows={2} value={catDesc} onChange={(e) => setCatDesc(e.target.value)} placeholder="Description" className="w-full rounded-xl border border-[#24152F]/15 px-3.5 py-2.5 text-sm" />
          <button type="submit" className="rounded-xl bg-[#24152F] px-5 py-2.5 text-xs font-bold text-white">Create Category</button>
        </form>
      )}

      {tab === 'logs' && (
        <div className="rounded-3xl border border-[#24152F]/10 bg-white p-6 space-y-4">
          <h2 className="font-display text-lg font-bold text-[#24152F]">Administrator Audit Logs</h2>
          {(logsData?.logs || []).length === 0 ? (
            <p className="text-xs text-[#5A5363]">No administrative actions logged yet.</p>
          ) : (
            <div className="divide-y divide-[#24152F]/10 text-xs">
              {(logsData?.logs || []).map((l) => (
                <div key={l.id} className="py-2.5 flex items-center justify-between gap-4">
                  <div>
                    <span className="font-mono-num font-bold text-[#24152F]">{l.action}</span> · {l.details}
                  </div>
                  <div className="text-[#5A5363] shrink-0 font-mono-num">
                    {new Date(l.createdAt).toLocaleString()}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
