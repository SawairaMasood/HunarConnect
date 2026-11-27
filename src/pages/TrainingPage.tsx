import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowUpRight, Bookmark, CheckCircle2, GraduationCap, MapPin, Search } from 'lucide-react';
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { SafeImage } from '../components/common/SafeImage';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import { apiRequest } from '../services/apiClient';

export const TrainingPage: React.FC = () => {
  const { user } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [q, setQ] = useState('');
  const [format, setFormat] = useState('');
  const [feeType, setFeeType] = useState('');
  const [district, setDistrict] = useState('');

  const { data: locationsData } = useQuery({
    queryKey: ['locations'],
    queryFn: () => apiRequest<{ provinces: string[]; districts: any[] }>('/api/marketplace/locations'),
  });

  const { data: programsData, isLoading } = useQuery({
    queryKey: ['training-programs', q, format, feeType, district],
    queryFn: () => {
      const qs = new URLSearchParams();
      if (q) qs.set('q', q);
      if (format) qs.set('format', format);
      if (feeType) qs.set('feeType', feeType);
      if (district) qs.set('district', district);
      return apiRequest<{ programs: any[] }>(`/api/training?${qs.toString()}`);
    },
  });

  const { data: enrollmentsData } = useQuery({
    queryKey: ['my-enrollments', user?.id],
    enabled: Boolean(user),
    queryFn: () => apiRequest<{ enrollments: any[] }>('/api/training/enrollments/mine'),
  });

  const enrollMutation = useMutation({
    mutationFn: (trainingId: string) =>
      apiRequest(`/api/training/${trainingId}/enroll`, { method: 'POST' }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['my-enrollments'] });
    },
  });

  const progressMutation = useMutation({
    mutationFn: ({ id, progress }: { id: string; progress: number }) =>
      apiRequest(`/api/training/enrollments/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ progress }),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['my-enrollments'] });
    },
  });

  const bookmarkTraining = async (trainingId: string) => {
    if (!user) return navigate('/login');
    await apiRequest('/api/customer/saved', {
      method: 'POST',
      body: JSON.stringify({ itemType: 'TRAINING', itemId: trainingId }),
    });
  };

  const enrollments = enrollmentsData?.enrollments || [];
  const enrolledMap = new Map(enrollments.map((e) => [e.trainingId, e]));
  const programs = programsData?.programs || [];
  const districts = locationsData?.districts || [];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="border-b border-[#24152F]/10 pb-6">
        <span className="text-xs font-mono-num uppercase tracking-[0.2em] text-[#FF705E] font-semibold">
          {t.sections.learningEyebrow}
        </span>
        <h1 className="font-display font-extrabold text-3xl sm:text-4xl text-[#24152F] mt-1">
          {t.sections.learningTitle}
        </h1>
        <p className="text-sm text-[#5A5363] mt-1 max-w-2xl">
          {t.sections.learningSubtitle}
        </p>
      </div>

      {/* My Learning Progress */}
      {user && enrollments.length > 0 && (
        <section className="rounded-3xl border border-[#24152F]/10 bg-white p-6 space-y-4">
          <h2 className="font-display text-lg font-bold text-[#24152F] flex items-center gap-2">
            <GraduationCap className="w-5 h-5 text-[#FF705E]" />
            My Learning Progress
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {enrollments.map((en) => (
              <div key={en.id} className="rounded-2xl border border-[#24152F]/10 bg-[#FAF8F5] p-4 space-y-2.5">
                <div className="flex items-center justify-between text-xs">
                  <Link to={`/training/${en.trainingId}`} className="font-bold text-[#24152F] hover:text-[#FF705E]">
                    {en.training.title}
                  </Link>
                  <span className="font-mono-num text-[#352044] font-bold">{en.progress}%</span>
                </div>
                <div className="w-full h-2 rounded-full bg-[#DCD2F3]/50 overflow-hidden">
                  <div className="h-full bg-[#FF705E]" style={{ width: `${en.progress}%` }} />
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-[#5A5363]">Status: {en.status}</span>
                  <button
                    type="button"
                    onClick={() => progressMutation.mutate({ id: en.id, progress: Math.min(100, en.progress + 30) })}
                    className="font-bold text-[#24152F] hover:text-[#FF705E]"
                  >
                    Mark Progress +30%
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Filters */}
      <div className="rounded-3xl border border-[#24152F]/10 bg-white p-5 shadow-sm grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="relative">
          <Search className="w-4 h-4 text-[#5A5363] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search courses or institutes..."
            className="w-full rounded-xl border border-[#24152F]/12 bg-[#FAF8F5] pl-10 pr-3 py-2.5 text-sm"
          />
        </div>
        <select value={format} onChange={(e) => setFormat(e.target.value)} aria-label="Course format" className="rounded-xl border border-[#24152F]/12 bg-[#FAF8F5] px-3 py-2.5 text-sm">
          <option value="">All Formats</option>
          <option value="IN_PERSON">In-Person</option>
          <option value="ONLINE">Online</option>
          <option value="HYBRID">Hybrid</option>
        </select>
        <select value={feeType} onChange={(e) => setFeeType(e.target.value)} aria-label="Fee or stipend type" className="rounded-xl border border-[#24152F]/12 bg-[#FAF8F5] px-3 py-2.5 text-sm">
          <option value="">Any Fee / Stipend</option>
          <option value="FREE">Free</option>
          <option value="STIPEND">Stipend Paid</option>
          <option value="SUBSIDIZED">Subsidized</option>
        </select>
        <select value={district} onChange={(e) => setDistrict(e.target.value)} aria-label="District filter" className="rounded-xl border border-[#24152F]/12 bg-[#FAF8F5] px-3 py-2.5 text-sm">
          <option value="">All Districts</option>
          {districts.map((d) => (
            <option key={d.name} value={d.name}>{d.name}</option>
          ))}
        </select>
      </div>

      {/* Programs Grid or Authentic Empty State */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {[1, 2, 3].map((n) => <div key={n} className="h-72 rounded-3xl bg-white border border-[#24152F]/10 animate-pulse" />)}
        </div>
      ) : programs.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-[#24152F]/20 bg-white p-12 text-center space-y-4 max-w-2xl mx-auto">
          <div className="w-12 h-12 rounded-2xl bg-[#A9DCC9]/35 text-[#24152F] flex items-center justify-center mx-auto">
            <GraduationCap className="w-6 h-6" />
          </div>
          <h2 className="font-display font-bold text-2xl text-[#24152F]">
            {t.emptyStates.learningTitle}
          </h2>
          <p className="text-sm text-[#5A5363] leading-relaxed">
            {t.emptyStates.learningBody}
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Link
              to="/organizations"
              className="inline-flex items-center gap-2 rounded-xl bg-[#24152F] px-5 py-3 text-xs font-bold text-white hover:bg-[#352044]"
            >
              Partner as a Training Institute <ArrowUpRight className="w-4 h-4" />
            </Link>
            <Link
              to="/dashboard/ai-assistant"
              className="rounded-xl border border-[#24152F]/15 px-5 py-3 text-xs font-bold text-[#24152F] hover:bg-[#FAF8F5]"
            >
              Explore Digital Literacy Guide
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {programs.map((p) => {
            const enrolled = enrolledMap.get(p.id);
            return (
              <article key={p.id} data-cursor="card" className="rounded-3xl border border-[#24152F]/10 bg-white overflow-hidden flex flex-col justify-between hover:shadow-xl hover:shadow-[#24152F]/6 transition-all">
                <div>
                  <Link to={`/training/${p.id}`} className="block h-44 bg-[#FAF8F5]">
                    <SafeImage src={p.imageUrl} alt={p.title} className="w-full h-full object-cover" fallbackLabel={p.providerName} />
                  </Link>
                  <div className="p-6 space-y-2">
                    <div className="flex items-center justify-between text-xs text-[#5A5363]">
                      <span className="font-mono-num font-semibold text-[#FF705E]">{p.format} · {p.feeType}</span>
                      <span className="inline-flex items-center gap-1"><MapPin className="w-3.5 h-3.5" />{p.district}</span>
                    </div>
                    <Link to={`/training/${p.id}`} className="block font-display text-lg font-bold text-[#24152F] hover:text-[#FF705E]">
                      {p.title}
                    </Link>
                    <div className="text-xs font-semibold text-[#352044]">{p.providerName}</div>
                    <p className="text-xs text-[#5A5363] leading-relaxed line-clamp-2">{p.description}</p>
                    <div className="text-xs text-[#5A5363] pt-1 font-mono-num">
                      <div>Duration: {p.duration}</div>
                      <div>Schedule: {p.schedule}</div>
                    </div>
                  </div>
                </div>
                <div className="px-6 py-4 border-t border-[#24152F]/8 bg-[#FAF8F5] flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => bookmarkTraining(p.id)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#5A5363] hover:text-[#24152F]"
                  >
                    <Bookmark className="w-3.5 h-3.5" />
                    Bookmark
                  </button>
                  {enrolled ? (
                    <Link to={`/training/${p.id}`} className="inline-flex items-center gap-1 text-xs font-bold text-[#24152F]">
                      <CheckCircle2 className="w-4 h-4 text-[#A9DCC9]" />
                      Registered
                    </Link>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        if (!user) return navigate('/login');
                        enrollMutation.mutate(p.id);
                      }}
                      className="rounded-xl bg-[#24152F] px-4 py-2 text-xs font-bold text-white hover:bg-[#352044]"
                    >
                      Register
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
