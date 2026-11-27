import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  CheckCircle2,
  Plus,
  ShieldCheck,
  Sparkles,
  Trash2,
  Upload,
} from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { SafeImage } from '../components/common/SafeImage';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import { apiRequest, uploadFile } from '../services/apiClient';

export type WorkerTab = 'overview' | 'profile' | 'services' | 'portfolio' | 'requests';

export const WorkerDashboard: React.FC<{ initialTab?: WorkerTab }> = ({
  initialTab = 'overview',
}) => {
  const { user, refreshUser } = useAuth();
  const { t } = useLanguage();
  const queryClient = useQueryClient();
  const [tab, setTab] = useState<WorkerTab>(initialTab);

  useEffect(() => {
    setTab(initialTab);
  }, [initialTab]);

  const { data: categoriesData } = useQuery({
    queryKey: ['categories'],
    queryFn: () => apiRequest<{ categories: any[] }>('/api/marketplace/categories'),
  });

  const { data: dashData, isLoading } = useQuery({
    queryKey: ['worker-dashboard', user?.id],
    queryFn: () => apiRequest<any>('/api/worker/dashboard'),
  });

  const categories = categoriesData?.categories || [];

  const [headline, setHeadline] = useState('');
  const [bio, setBio] = useState('');
  const [bioUrdu, setBioUrdu] = useState('');
  const [education, setEducation] = useState('');
  const [yearsExperience, setYearsExperience] = useState(0);
  const [availabilityStatus, setAvailabilityStatus] = useState('AVAILABLE');
  const [workType, setWorkType] = useState('ON_SITE');
  const [showExactLocality, setShowExactLocality] = useState(false);
  const [allowDirectPhone, setAllowDirectPhone] = useState(false);
  const [profileSavedMsg, setProfileSavedMsg] = useState<string | null>(null);

  const [svcTitle, setSvcTitle] = useState('');
  const [svcCatId, setSvcCatId] = useState('');
  const [svcDesc, setSvcDesc] = useState('');
  const [svcPriceMin, setSvcPriceMin] = useState('1500');
  const [svcLocation, setSvcLocation] = useState(user?.district || 'Lahore');
  const [svcWorkMode, setSvcWorkMode] = useState('ON_SITE');

  const [portTitle, setPortTitle] = useState('');
  const [portCatId, setPortCatId] = useState('');
  const [portDesc, setPortDesc] = useState('');
  const [portDate, setPortDate] = useState('2026-11');
  const [portSkills, setPortSkills] = useState('');
  const [portImg, setPortImg] = useState<string | null>(null);

  const [docType, setDocType] = useState<'CNIC_MASKED' | 'VOCATIONAL_CERT' | 'COMMUNITY_REFERENCE'>('VOCATIONAL_CERT');
  const [docNumber, setDocNumber] = useState('');
  const [docUrl, setDocUrl] = useState<string | null>(null);

  useEffect(() => {
    if (dashData?.profile) {
      setHeadline(dashData.profile.headline || '');
      setBio(dashData.profile.bio || '');
      setBioUrdu(dashData.profile.bioUrdu || '');
      setEducation(dashData.profile.education || '');
      setYearsExperience(dashData.profile.yearsExperience || 0);
      setAvailabilityStatus(dashData.profile.availabilityStatus || 'AVAILABLE');
      setWorkType(dashData.profile.workType || 'ON_SITE');
      setShowExactLocality(Boolean(dashData.profile.showExactLocality));
      setAllowDirectPhone(Boolean(dashData.profile.allowDirectPhone));
    }
  }, [dashData]);

  const saveProfileMutation = useMutation({
    mutationFn: () =>
      apiRequest('/api/worker/profile', {
        method: 'PUT',
        body: JSON.stringify({
          headline,
          bio,
          bioUrdu: bioUrdu || null,
          education,
          yearsExperience: Number(yearsExperience),
          availabilityStatus,
          workType,
          showExactLocality,
          allowDirectPhone,
        }),
      }),
    onSuccess: () => {
      setProfileSavedMsg('Profile updated successfully.');
      queryClient.invalidateQueries({ queryKey: ['worker-dashboard'] });
      refreshUser();
    },
  });

  const addServiceMutation = useMutation({
    mutationFn: () =>
      apiRequest('/api/worker/services', {
        method: 'POST',
        body: JSON.stringify({
          categoryId: svcCatId || categories[0]?.id,
          title: svcTitle,
          description: svcDesc,
          pricingType: 'FIXED',
          priceMin: Number(svcPriceMin) || 0,
          serviceLocation: svcLocation,
          workMode: svcWorkMode,
        }),
      }),
    onSuccess: () => {
      setSvcTitle('');
      setSvcDesc('');
      queryClient.invalidateQueries({ queryKey: ['worker-dashboard'] });
    },
  });

  const toggleServiceMutation = useMutation({
    mutationFn: ({ id, isActive }: { id: string; isActive: boolean }) =>
      apiRequest(`/api/worker/services/${id}`, {
        method: 'PUT',
        body: JSON.stringify({ isActive }),
      }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['worker-dashboard'] }),
  });

  const deleteServiceMutation = useMutation({
    mutationFn: (id: string) => apiRequest(`/api/worker/services/${id}`, { method: 'DELETE' }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['worker-dashboard'] }),
  });

  const addPortfolioMutation = useMutation({
    mutationFn: () =>
      apiRequest('/api/worker/portfolio', {
        method: 'POST',
        body: JSON.stringify({
          categoryId: portCatId || categories[0]?.id,
          title: portTitle,
          description: portDesc,
          completedOn: portDate,
          skillsUsed: portSkills,
          imageUrl: portImg,
        }),
      }),
    onSuccess: () => {
      setPortTitle('');
      setPortDesc('');
      setPortImg(null);
      queryClient.invalidateQueries({ queryKey: ['worker-dashboard'] });
    },
  });

  const deletePortfolioMutation = useMutation({
    mutationFn: (id: string) => apiRequest(`/api/worker/portfolio/${id}`, { method: 'DELETE' }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['worker-dashboard'] }),
  });

  const submitVerificationMutation = useMutation({
    mutationFn: () =>
      apiRequest('/api/worker/verification', {
        method: 'POST',
        body: JSON.stringify({
          documentType: docType,
          documentNumber: docNumber,
          documentUrl: docUrl,
        }),
      }),
    onSuccess: () => {
      setDocNumber('');
      queryClient.invalidateQueries({ queryKey: ['worker-dashboard'] });
    },
  });

  const updateRequestStatus = async (reqId: string, status: string) => {
    await apiRequest(`/api/worker/requests/${reqId}`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
    queryClient.invalidateQueries({ queryKey: ['worker-dashboard'] });
  };

  if (isLoading || !dashData) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="h-64 bg-white rounded-3xl border border-[#24152F]/10 animate-pulse" />
      </div>
    );
  }

  const stats = dashData.stats;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#24152F]/10 pb-5">
        <div>
          <span className="text-xs font-mono-num uppercase tracking-[0.2em] text-[#FF705E] font-semibold">
            SKILL WORKSPACE
          </span>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#24152F] mt-1">
            Assalam-o-Alaikum, {user?.fullName}
          </h1>
          <p className="text-xs text-[#5A5363] mt-1">
            {user?.district}, {user?.province} · Verification Status: {dashData.profile?.verificationStatus || 'UNVERIFIED'}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            to="/dashboard/ai-assistant"
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#24152F]/20 bg-white px-4 py-2.5 text-xs font-bold text-[#24152F] hover:bg-[#DCD2F3]/25"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#FF705E]" />
            HunarConnect AI
          </Link>
          <Link
            to={`/talent/${user?.id}`}
            className="rounded-xl bg-[#24152F] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#352044]"
          >
            View Public Profile
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        {[
          { label: 'Profile Completion', value: `${stats.completionPercent}%` },
          { label: 'Profile Views', value: stats.profileViews },
          { label: 'Service Inquiries', value: stats.inquiriesCount },
          { label: 'Active Services', value: stats.activeServicesCount },
          { label: 'Unread Messages', value: stats.unreadMessages },
        ].map((k) => (
          <div key={k.label} className="rounded-2xl border border-[#24152F]/10 bg-white p-4 shadow-sm">
            <div className="text-xs text-[#5A5363]">{k.label}</div>
            <div className="font-mono-num text-2xl font-bold text-[#24152F] mt-1">{k.value}</div>
          </div>
        ))}
      </div>

      {/* Navigation Tabs */}
      <div className="flex items-center gap-1 p-1.5 bg-white border border-[#24152F]/10 rounded-2xl w-fit overflow-x-auto">
        {([
          { id: 'overview', label: 'Overview', path: '/dashboard' },
          { id: 'profile', label: 'Profile & Verification', path: '/dashboard/profile' },
          { id: 'services', label: `Services (${dashData.services.length})`, path: '/dashboard/services' },
          { id: 'portfolio', label: `Portfolio (${dashData.portfolio.length})`, path: '/dashboard/portfolio' },
          { id: 'requests', label: 'Inquiries & Applications', path: '/dashboard/applications' },
        ] as const).map((tItem) => (
          <button
            key={tItem.id}
            type="button"
            onClick={() => setTab(tItem.id)}
            className={`px-4 py-2 text-xs font-bold rounded-xl whitespace-nowrap transition-colors ${
              tab === tItem.id ? 'bg-[#24152F] text-white' : 'text-[#5A5363] hover:text-[#24152F]'
            }`}
          >
            {tItem.label}
          </button>
        ))}
      </div>

      {tab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="rounded-3xl border border-[#24152F]/10 bg-white p-6 space-y-4">
            <h2 className="font-display text-lg font-bold text-[#24152F]">Open Opportunities</h2>
            {dashData.recommendedOpportunities.length === 0 ? (
              <p className="text-xs text-[#5A5363] leading-relaxed">{t.emptyStates.dashboardBody}</p>
            ) : (
              <div className="divide-y divide-[#24152F]/10">
                {dashData.recommendedOpportunities.map((o: any) => (
                  <div key={o.id} className="py-3 flex items-center justify-between gap-3">
                    <div>
                      <div className="text-sm font-bold text-[#24152F]">{o.title}</div>
                      <div className="text-xs text-[#5A5363]">{o.organizationName} · {o.district}</div>
                    </div>
                    <Link to={`/opportunities/${o.id}`} className="text-xs font-bold text-[#FF705E] hover:underline shrink-0">
                      View →
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-3xl border border-[#24152F]/10 bg-white p-6 space-y-4">
            <h2 className="font-display text-lg font-bold text-[#24152F]">Recent Notifications</h2>
            {dashData.notifications.length === 0 ? (
              <p className="text-xs text-[#5A5363]">{t.emptyStates.dashboardBody}</p>
            ) : (
              <div className="divide-y divide-[#24152F]/10">
                {dashData.notifications.slice(0, 5).map((n: any) => (
                  <div key={n.id} className="py-3 text-xs">
                    <div className="font-bold text-[#24152F]">{n.title}</div>
                    <div className="text-[#5A5363] mt-0.5">{n.message}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {tab === 'profile' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              saveProfileMutation.mutate();
            }}
            className="lg:col-span-2 rounded-3xl border border-[#24152F]/10 bg-white p-6 space-y-4"
          >
            <h2 className="font-display text-lg font-bold text-[#24152F]">Edit Professional Profile</h2>
            <div>
              <label className="block text-xs font-semibold mb-1">Profile Photo</label>
              <input
                type="file"
                accept=".jpg,.jpeg,.png,.webp"
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    const res = await uploadFile(file);
                    await apiRequest('/api/worker/profile', {
                      method: 'PUT',
                      body: JSON.stringify({ avatarUrl: res.url }),
                    });
                    refreshUser();
                  }
                }}
                className="text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Headline</label>
              <input value={headline} onChange={(e) => setHeadline(e.target.value)} className="w-full rounded-xl border border-[#24152F]/15 bg-[#FAF8F5] px-3.5 py-2.5 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Biography (English)</label>
              <textarea rows={3} value={bio} onChange={(e) => setBio(e.target.value)} className="w-full rounded-xl border border-[#24152F]/15 bg-[#FAF8F5] px-3.5 py-2.5 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Biography (Urdu — Optional)</label>
              <textarea dir="rtl" rows={3} value={bioUrdu} onChange={(e) => setBioUrdu(e.target.value)} className="w-full rounded-xl border border-[#24152F]/15 bg-[#FAF8F5] px-3.5 py-2.5 text-sm" />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-semibold mb-1">Years Experience</label>
                <input type="number" min={0} value={yearsExperience} onChange={(e) => setYearsExperience(Number(e.target.value))} className="w-full rounded-xl border border-[#24152F]/15 bg-[#FAF8F5] px-3.5 py-2.5 text-sm" />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Work Type</label>
                <select value={workType} onChange={(e) => setWorkType(e.target.value)} className="w-full rounded-xl border border-[#24152F]/15 bg-[#FAF8F5] px-3.5 py-2.5 text-sm">
                  <option value="HOME_BASED">Home-Based</option>
                  <option value="ON_SITE">On-Site</option>
                  <option value="REMOTE">Remote</option>
                  <option value="HYBRID">Hybrid</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Availability</label>
                <select value={availabilityStatus} onChange={(e) => setAvailabilityStatus(e.target.value)} className="w-full rounded-xl border border-[#24152F]/15 bg-[#FAF8F5] px-3.5 py-2.5 text-sm">
                  <option value="AVAILABLE">Available</option>
                  <option value="PART_TIME">Part-Time</option>
                  <option value="BUSY">Busy</option>
                </select>
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Education / Trade Training</label>
              <input value={education} onChange={(e) => setEducation(e.target.value)} className="w-full rounded-xl border border-[#24152F]/15 bg-[#FAF8F5] px-3.5 py-2.5 text-sm" />
            </div>
            <div className="space-y-2 pt-2 border-t border-[#24152F]/10 text-xs">
              <label className="flex items-center gap-2">
                <input type="checkbox" checked={showExactLocality} onChange={(e) => setShowExactLocality(e.target.checked)} />
                <span>Show exact neighborhood/locality publicly</span>
              </label>
              <label className="flex items-center gap-2">
                <input type="checkbox" checked={allowDirectPhone} onChange={(e) => setAllowDirectPhone(e.target.checked)} />
                <span>Allow signed-in clients to view phone number</span>
              </label>
            </div>
            {profileSavedMsg && <p className="text-xs font-semibold text-[#24152F]">{profileSavedMsg}</p>}
            <button type="submit" disabled={saveProfileMutation.isPending} className="rounded-xl bg-[#24152F] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#352044]">
              {saveProfileMutation.isPending ? 'Saving...' : 'Save Profile Changes'}
            </button>
          </form>

          {/* Verification Box */}
          <div className="rounded-3xl border border-[#24152F]/10 bg-white p-6 space-y-4 h-fit">
            <div className="flex items-center gap-2 text-[#24152F]">
              <ShieldCheck className="w-5 h-5 text-[#FF705E]" />
              <h2 className="font-display text-base font-bold">Member Verification</h2>
            </div>
            {dashData.profile?.isVerified ? (
              <div className="text-xs text-[#24152F] font-semibold flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-[#A9DCC9]" />
                Verified Worker Badge Active
              </div>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  submitVerificationMutation.mutate();
                }}
                className="space-y-3"
              >
                <p className="text-xs text-[#5A5363]">
                  Submit a trade certificate, community reference, or masked CNIC suffix for administrator verification.
                </p>
                <select value={docType} onChange={(e) => setDocType(e.target.value as any)} className="w-full rounded-xl border border-[#24152F]/15 px-3 py-2 text-xs">
                  <option value="VOCATIONAL_CERT">Vocational / TEVTA Certificate</option>
                  <option value="COMMUNITY_REFERENCE">Community / Guild Reference</option>
                  <option value="CNIC_MASKED">Masked CNIC Last 4 Digits</option>
                </select>
                <input required value={docNumber} onChange={(e) => setDocNumber(e.target.value)} placeholder="Certificate / Reference ID" className="w-full rounded-xl border border-[#24152F]/15 px-3 py-2 text-xs" />
                <label className="flex items-center gap-2 text-xs text-[#5A5363] cursor-pointer">
                  <Upload className="w-4 h-4 text-[#24152F]" />
                  <span>{docUrl ? 'Document uploaded' : 'Upload proof image/PDF'}</span>
                  <input
                    type="file"
                    accept=".jpg,.jpeg,.png,.webp,.pdf"
                    onChange={async (e) => {
                      const f = e.target.files?.[0];
                      if (f) {
                        const r = await uploadFile(f);
                        setDocUrl(r.url);
                      }
                    }}
                    className="hidden"
                  />
                </label>
                <button type="submit" disabled={submitVerificationMutation.isPending} className="w-full rounded-xl bg-[#24152F] py-2.5 text-xs font-bold text-white">
                  Submit for Verification
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {tab === 'services' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              addServiceMutation.mutate();
            }}
            className="rounded-3xl border border-[#24152F]/10 bg-white p-6 space-y-3 h-fit"
          >
            <h2 className="font-display text-base font-bold text-[#24152F] flex items-center gap-1.5">
              <Plus className="w-4 h-4 text-[#FF705E]" /> Add New Service
            </h2>
            <select value={svcCatId || categories[0]?.id || ''} onChange={(e) => setSvcCatId(e.target.value)} className="w-full rounded-xl border border-[#24152F]/15 bg-[#FAF8F5] px-3 py-2.5 text-sm">
              {categories.map((c) => <option key={c.id} value={c.id}>{c.nameEn}</option>)}
            </select>
            <input required value={svcTitle} onChange={(e) => setSvcTitle(e.target.value)} placeholder="Service Title" className="w-full rounded-xl border border-[#24152F]/15 bg-[#FAF8F5] px-3 py-2.5 text-sm" />
            <textarea required minLength={10} rows={3} value={svcDesc} onChange={(e) => setSvcDesc(e.target.value)} placeholder="Service Description" className="w-full rounded-xl border border-[#24152F]/15 bg-[#FAF8F5] px-3 py-2.5 text-sm" />
            <input type="number" min={0} value={svcPriceMin} onChange={(e) => setSvcPriceMin(e.target.value)} placeholder="Starting Price (PKR)" className="w-full rounded-xl border border-[#24152F]/15 bg-[#FAF8F5] px-3 py-2.5 text-sm" />
            <input required value={svcLocation} onChange={(e) => setSvcLocation(e.target.value)} placeholder="Service Area / Location" className="w-full rounded-xl border border-[#24152F]/15 bg-[#FAF8F5] px-3 py-2.5 text-sm" />
            <select value={svcWorkMode} onChange={(e) => setSvcWorkMode(e.target.value)} className="w-full rounded-xl border border-[#24152F]/15 bg-[#FAF8F5] px-3 py-2.5 text-sm">
              <option value="ON_SITE">On-Site</option>
              <option value="HOME_BASED">Home-Based</option>
              <option value="REMOTE">Remote</option>
            </select>
            <button type="submit" disabled={addServiceMutation.isPending} className="w-full rounded-xl bg-[#FF705E] py-3 text-xs font-bold text-white hover:bg-[#ff5a45]">
              Add Service
            </button>
          </form>

          <div className="lg:col-span-2 space-y-4">
            {dashData.services.length === 0 ? (
              <div className="rounded-3xl border border-[#24152F]/10 bg-white p-8 text-xs text-[#5A5363]">
                {t.emptyStates.dashboardBody}
              </div>
            ) : (
              dashData.services.map((s: any) => (
                <div key={s.id} className="rounded-3xl border border-[#24152F]/10 bg-white p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="text-xs text-[#5A5363] font-mono-num">{s.category?.nameEn} · {s.workMode} · {s.isActive ? 'Active' : 'Paused'}</div>
                    <h3 className="font-display text-base font-bold text-[#24152F]">{s.title}</h3>
                    <p className="text-xs text-[#5A5363]">{s.description}</p>
                    <div className="text-xs font-mono-num font-bold text-[#24152F]">PKR {s.priceMin?.toLocaleString() || 0}</div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => toggleServiceMutation.mutate({ id: s.id, isActive: !s.isActive })}
                      className="rounded-xl border border-[#24152F]/15 px-3 py-1.5 text-xs font-semibold"
                    >
                      {s.isActive ? 'Pause' : 'Activate'}
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteServiceMutation.mutate(s.id)}
                      aria-label="Delete service"
                      className="p-2 rounded-xl border border-[#24152F]/15 text-[#FF705E]"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {tab === 'portfolio' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              addPortfolioMutation.mutate();
            }}
            className="rounded-3xl border border-[#24152F]/10 bg-white p-6 space-y-3 h-fit"
          >
            <h2 className="font-display text-base font-bold text-[#24152F]">Add Work Sample</h2>
            <select value={portCatId || categories[0]?.id || ''} onChange={(e) => setPortCatId(e.target.value)} className="w-full rounded-xl border border-[#24152F]/15 bg-[#FAF8F5] px-3 py-2.5 text-sm">
              {categories.map((c) => <option key={c.id} value={c.id}>{c.nameEn}</option>)}
            </select>
            <input required value={portTitle} onChange={(e) => setPortTitle(e.target.value)} placeholder="Sample Title" className="w-full rounded-xl border border-[#24152F]/15 bg-[#FAF8F5] px-3 py-2.5 text-sm" />
            <textarea required minLength={5} rows={3} value={portDesc} onChange={(e) => setPortDesc(e.target.value)} placeholder="Describe the project..." className="w-full rounded-xl border border-[#24152F]/15 bg-[#FAF8F5] px-3 py-2.5 text-sm" />
            <input value={portDate} onChange={(e) => setPortDate(e.target.value)} placeholder="Date (e.g., 2026-11)" className="w-full rounded-xl border border-[#24152F]/15 bg-[#FAF8F5] px-3 py-2.5 text-sm" />
            <input value={portSkills} onChange={(e) => setPortSkills(e.target.value)} placeholder="Skills used" className="w-full rounded-xl border border-[#24152F]/15 bg-[#FAF8F5] px-3 py-2.5 text-sm" />
            <input
              type="file"
              accept=".jpg,.jpeg,.png,.webp"
              onChange={async (e) => {
                const f = e.target.files?.[0];
                if (f) {
                  const res = await uploadFile(f);
                  setPortImg(res.url);
                }
              }}
              className="text-xs"
            />
            <button type="submit" disabled={addPortfolioMutation.isPending} className="w-full rounded-xl bg-[#24152F] py-3 text-xs font-bold text-white">
              Add to Portfolio
            </button>
          </form>

          <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {dashData.portfolio.length === 0 ? (
              <div className="sm:col-span-2 rounded-3xl border border-[#24152F]/10 bg-white p-8 text-xs text-[#5A5363]">
                {t.emptyStates.dashboardBody}
              </div>
            ) : (
              dashData.portfolio.map((p: any) => (
                <div key={p.id} className="rounded-3xl border border-[#24152F]/10 bg-white overflow-hidden">
                  <div className="h-40 bg-[#FAF8F5]">
                    <SafeImage src={p.imageUrl} alt={p.title} className="w-full h-full object-cover" />
                  </div>
                  <div className="p-4 flex items-start justify-between gap-2">
                    <div>
                      <div className="text-xs font-mono-num text-[#5A5363]">{p.completedOn}</div>
                      <h3 className="font-display text-sm font-bold text-[#24152F]">{p.title}</h3>
                      <p className="text-xs text-[#5A5363] mt-1">{p.description}</p>
                    </div>
                    <button type="button" onClick={() => deletePortfolioMutation.mutate(p.id)} aria-label="Delete work sample" className="text-[#FF705E] p-1">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {tab === 'requests' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="rounded-3xl border border-[#24152F]/10 bg-white p-6 space-y-4">
            <h2 className="font-display text-lg font-bold text-[#24152F]">Incoming Service Requests</h2>
            {dashData.requests.length === 0 ? (
              <p className="text-xs text-[#5A5363]">{t.emptyStates.dashboardBody}</p>
            ) : (
              <div className="divide-y divide-[#24152F]/10">
                {dashData.requests.map((r: any) => (
                  <div key={r.id} className="py-3 space-y-2 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-[#24152F]">{r.title}</span>
                      <span className="font-semibold text-[#352044]">{r.status}</span>
                    </div>
                    <p className="text-[#5A5363]">{r.details}</p>
                    <div className="text-[#5A5363]">From: {r.customer?.fullName} ({r.location})</div>
                    <div className="flex gap-2 pt-1">
                      <button type="button" onClick={() => updateRequestStatus(r.id, 'ACCEPTED')} className="rounded-xl border border-[#24152F] px-3 py-1 font-semibold text-[#24152F]">Accept</button>
                      <button type="button" onClick={() => updateRequestStatus(r.id, 'COMPLETED')} className="rounded-xl bg-[#24152F] px-3 py-1 font-semibold text-white">Mark Completed</button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-3xl border border-[#24152F]/10 bg-white p-6 space-y-4">
            <h2 className="font-display text-lg font-bold text-[#24152F]">My Opportunity Applications</h2>
            {dashData.applications.length === 0 ? (
              <p className="text-xs text-[#5A5363]">{t.emptyStates.dashboardBody}</p>
            ) : (
              <div className="divide-y divide-[#24152F]/10">
                {dashData.applications.map((a: any) => (
                  <div key={a.id} className="py-3 flex items-center justify-between text-xs">
                    <div>
                      <Link to={`/opportunities/${a.opportunityId}`} className="font-bold text-[#24152F] hover:text-[#FF705E]">
                        {a.opportunity?.title}
                      </Link>
                      <div className="text-[#5A5363]">{a.opportunity?.organizationName}</div>
                    </div>
                    <span className="font-bold text-[#FF705E]">{a.status}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
