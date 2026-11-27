import { useQuery } from '@tanstack/react-query';
import { ArrowUpRight, Briefcase, Compass, GraduationCap, MapPin, Search, Sparkles, Users } from 'lucide-react';
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatedGradientBackground, FloatingArrow, RevealOnScroll } from '../components/motion/MotionPrimitives';
import { SafeImage } from '../components/common/SafeImage';
import { useLanguage } from '../contexts/LanguageContext';
import { apiRequest } from '../services/apiClient';
import { CategoryIcon, getCategoryAccent } from '../utils/categoryVisuals';

export const DiscoverPage: React.FC = () => {
  const { lang } = useLanguage();
  const navigate = useNavigate();
  const [q, setQ] = useState('');
  const [activeFeed, setActiveFeed] = useState<'all' | 'talent' | 'opportunities' | 'training'>('all');

  const { data: categoriesData } = useQuery({
    queryKey: ['categories'],
    queryFn: () => apiRequest<{ categories: any[] }>('/api/marketplace/categories'),
  });

  const { data: workersData } = useQuery({
    queryKey: ['discover-workers', q],
    queryFn: () =>
      apiRequest<{ items: any[] }>(`/api/marketplace/workers?limit=6${q ? `&q=${encodeURIComponent(q)}` : ''}`),
  });

  const { data: oppsData } = useQuery({
    queryKey: ['discover-opps', q],
    queryFn: () =>
      apiRequest<{ items: any[] }>(`/api/opportunities?limit=6${q ? `&q=${encodeURIComponent(q)}` : ''}`),
  });

  const { data: trainData } = useQuery({
    queryKey: ['discover-training', q],
    queryFn: () =>
      apiRequest<{ programs: any[] }>(`/api/training${q ? `?q=${encodeURIComponent(q)}` : ''}`),
  });

  const categories = categoriesData?.categories || [];
  const workers = workersData?.items || [];
  const opportunities = oppsData?.items || [];
  const programs = (trainData?.programs || []).slice(0, 6);

  return (
    <div>
      <AnimatedGradientBackground className="pt-32 pb-16 text-[#FAF8F5]">
        <FloatingArrow className="hidden md:block absolute top-32 right-[12%]" color="#FFCA70" size={28} />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="max-w-3xl space-y-4">
            <span className="inline-flex items-center gap-2 text-xs font-mono-num uppercase tracking-[0.2em] text-[#FFCA70]">
              <Compass className="w-4 h-4" /> UNIFIED DISCOVERY HUB
            </span>
            <h1 className="font-display font-extrabold text-4xl sm:text-5xl text-white leading-tight">
              Discover Skills, Talent & Verified Pathways.
            </h1>
            <p className="text-sm sm:text-base text-[#DCD2F3]/85">
              Search across all 12 skill universes, registered specialists, open opportunities, and training institutes across Pakistan.
            </p>
          </div>

          <div className="rounded-2xl bg-white/10 backdrop-blur-md border border-[#DCD2F3]/20 p-2 flex flex-col sm:flex-row gap-2 max-w-3xl">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-[#DCD2F3] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search embroidery, solar, web dev, Chakwal, apprenticeships..."
                className="w-full rounded-xl bg-[#24152F]/70 border border-[#DCD2F3]/15 pl-10 pr-4 py-3 text-sm text-white placeholder:text-[#DCD2F3]/60 min-h-[46px]"
              />
            </div>
            <div className="flex items-center gap-1.5 overflow-x-auto">
              {[
                { id: 'all', label: 'Everything' },
                { id: 'talent', label: 'Talent' },
                { id: 'opportunities', label: 'Opportunities' },
                { id: 'training', label: 'Learning' },
              ].map((tItem) => (
                <button
                  key={tItem.id}
                  type="button"
                  onClick={() => setActiveFeed(tItem.id as any)}
                  className={`rounded-xl px-4 py-2.5 text-xs font-bold whitespace-nowrap transition-colors min-h-[44px] ${
                    activeFeed === tItem.id
                      ? 'bg-[#FF705E] text-white'
                      : 'bg-[#24152F]/50 text-[#DCD2F3] hover:text-white'
                  }`}
                >
                  {tItem.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </AnimatedGradientBackground>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-16">
        {/* Skills Universe Strip */}
        <RevealOnScroll className="space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="font-display font-bold text-2xl text-[#24152F] flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-[#FF705E]" />
              Browse by Skill Universe
            </h2>
            <Link to="/categories" className="text-xs font-bold text-[#352044] hover:text-[#FF705E] inline-flex items-center gap-1">
              All 12 Universes <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {categories.map((cat) => {
              const accent = getCategoryAccent(cat.slug);
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => navigate(`/categories/${cat.slug}`)}
                  className="group text-left rounded-2xl border border-[#24152F]/10 bg-white p-4 hover:border-[#352044]/35 hover:shadow-md transition-all"
                >
                  <div
                    className="w-9 h-9 rounded-xl flex items-center justify-center mb-3"
                    style={{ backgroundColor: `${accent}26`, color: '#24152F' }}
                  >
                    <CategoryIcon iconName={cat.iconName} className="w-4 h-4" />
                  </div>
                  <div className="font-display font-bold text-xs text-[#24152F] group-hover:text-[#FF705E] transition-colors">
                    {lang === 'ur' ? cat.nameUr : cat.nameEn}
                  </div>
                </button>
              );
            })}
          </div>
        </RevealOnScroll>

        {/* Talent Section */}
        {(activeFeed === 'all' || activeFeed === 'talent') && (
          <section className="space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="font-display font-bold text-2xl text-[#24152F] flex items-center gap-2">
                <Users className="w-5 h-5 text-[#352044]" />
                Skilled Talent
              </h2>
              <Link to="/talent" className="text-xs font-bold text-[#FF705E] hover:underline">
                Open Talent Directory →
              </Link>
            </div>
            {workers.length === 0 ? (
              <div className="rounded-3xl border border-[#24152F]/10 bg-white p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div>
                  <h3 className="font-display font-bold text-lg text-[#24152F]">No talent profiles listed yet</h3>
                  <p className="text-xs text-[#5A5363] mt-1">
                    Skilled workers and freelancers who join HunarConnect will appear here once their profiles are published.
                  </p>
                </div>
                <Link to="/register?role=WORKER" className="rounded-xl bg-[#24152F] px-5 py-2.5 text-xs font-bold text-white whitespace-nowrap">
                  Create Worker Profile
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {workers.map((w) => (
                  <Link
                    key={w.id}
                    to={`/talent/${w.id}`}
                    className="rounded-3xl border border-[#24152F]/10 bg-white overflow-hidden hover:shadow-lg transition-all"
                  >
                    <div className="h-40">
                      <SafeImage src={w.avatarUrl} alt={w.fullName} fallbackLabel={w.district} />
                    </div>
                    <div className="p-5 space-y-1.5">
                      <div className="text-xs text-[#5A5363] flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-[#FF705E]" /> {w.district}
                      </div>
                      <div className="font-display font-bold text-base text-[#24152F]">{w.fullName}</div>
                      <div className="text-xs text-[#5A5363] line-clamp-2">{w.headline || w.bio}</div>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </section>
        )}

        {/* Opportunities Section */}
        {(activeFeed === 'all' || activeFeed === 'opportunities') && (
          <section className="space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="font-display font-bold text-2xl text-[#24152F] flex items-center gap-2">
                <Briefcase className="w-5 h-5 text-[#FF705E]" />
                Verified Opportunities
              </h2>
              <Link to="/opportunities" className="text-xs font-bold text-[#FF705E] hover:underline">
                View Opportunity Board →
              </Link>
            </div>
            {opportunities.length === 0 ? (
              <div className="rounded-3xl border border-[#24152F]/10 bg-white p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div>
                  <h3 className="font-display font-bold text-lg text-[#24152F]">No verified opportunities available yet</h3>
                  <p className="text-xs text-[#5A5363] mt-1">
                    Verified employers, NGOs, and community partners can publish opportunities directly from the Organizations portal.
                  </p>
                </div>
                <Link to="/organizations" className="rounded-xl border border-[#24152F]/20 px-5 py-2.5 text-xs font-bold text-[#24152F] whitespace-nowrap">
                  For Organizations
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {opportunities.map((o) => (
                  <Link
                    key={o.id}
                    to={`/opportunities/${o.id}`}
                    className="rounded-3xl border border-[#24152F]/10 bg-white p-6 space-y-2 hover:border-[#352044]/35 transition-all"
                  >
                    <div className="text-xs font-mono-num text-[#FF705E] font-semibold">
                      {o.type.replace(/_/g, ' ')} · {o.district}
                    </div>
                    <div className="font-display font-bold text-lg text-[#24152F]">{o.title}</div>
                    <div className="text-xs text-[#5A5363]">{o.organizationName}</div>
                  </Link>
                ))}
              </div>
            )}
          </section>
        )}

        {/* Learning Programs */}
        {(activeFeed === 'all' || activeFeed === 'training') && (
          <section className="space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="font-display font-bold text-2xl text-[#24152F] flex items-center gap-2">
                <GraduationCap className="w-5 h-5 text-[#352044]" />
                Learning & Training Programs
              </h2>
              <Link to="/training" className="text-xs font-bold text-[#FF705E] hover:underline">
                Visit Learning Hub →
              </Link>
            </div>
            {programs.length === 0 ? (
              <div className="rounded-3xl border border-[#24152F]/10 bg-white p-8">
                <h3 className="font-display font-bold text-lg text-[#24152F]">No training programs published yet</h3>
                <p className="text-xs text-[#5A5363] mt-1">
                  Partner training institutes and community centers will list verified courses here.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {programs.map((p) => (
                  <Link
                    key={p.id}
                    to={`/training/${p.id}`}
                    className="rounded-3xl border border-[#24152F]/10 bg-white p-6 space-y-2 hover:border-[#352044]/35 transition-all"
                  >
                    <div className="text-xs font-mono-num text-[#FF705E] font-semibold">
                      {p.format} · {p.feeType}
                    </div>
                    <div className="font-display font-bold text-base text-[#24152F]">{p.title}</div>
                    <div className="text-xs text-[#5A5363]">{p.providerName}</div>
                  </Link>
                ))}
              </div>
            )}
          </section>
        )}
      </div>
    </div>
  );
};
