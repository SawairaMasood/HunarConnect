import { useQuery } from '@tanstack/react-query';
import {
  ArrowRight,
  ArrowUpRight,
  Award,
  BellRing,
  Briefcase,
  Building2,
  CheckCircle2,
  Compass,
  EyeOff,
  FileCheck2,
  Flag,
  GraduationCap,
  Hammer,
  Home,
  Laptop,
  LayoutGrid,
  List,
  Lock,
  MapPin,
  MessageSquare,
  Search,
  ShieldCheck,
  Sparkles,
  Users,
  Wand2,
} from 'lucide-react';
import { motion } from 'motion/react';
import React, { Suspense, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AnimatedGradientBackground,
  FloatingArrow,
  FloatingBackground,
  HeroParallaxLayer,
  MagneticButton,
  RevealOnScroll,
} from '../components/motion/MotionPrimitives';
import { SafeImage } from '../components/common/SafeImage';
import { useLanguage } from '../contexts/LanguageContext';
import { apiRequest } from '../services/apiClient';
import { CategoryIcon, getCategoryAccent } from '../utils/categoryVisuals';

const LazyInteractiveHeroScene = React.lazy(() =>
  import('../components/three/InteractiveHeroScene').then((m) => ({
    default: m.InteractiveHeroScene,
  })),
);

export const LandingPage: React.FC = () => {
  const { lang, t } = useLanguage();
  const navigate = useNavigate();

  // Section D: Talent discovery state
  const [talentQ, setTalentQ] = useState('');
  const [talentCategory, setTalentCategory] = useState('');
  const [talentDistrict, setTalentDistrict] = useState('');
  const [talentExp, setTalentExp] = useState('');
  const [talentAvail, setTalentAvail] = useState('');
  const [talentView, setTalentView] = useState<'grid' | 'list'>('grid');

  // Section E: Opportunities discovery state
  const [oppType, setOppType] = useState('');
  const [oppMode, setOppMode] = useState('');
  const [alertEmail, setAlertEmail] = useState('');
  const [alertStatus, setAlertStatus] = useState<{ ok: boolean; text: string } | null>(null);
  const [alertSubmitting, setAlertSubmitting] = useState(false);

  // Section H: AI Workbench preview tab
  const [aiTab, setAiTab] = useState<'profile' | 'translate' | 'skills' | 'match'>('profile');

  const { data: categoriesData } = useQuery({
    queryKey: ['categories'],
    queryFn: () => apiRequest<{ categories: any[] }>('/api/marketplace/categories'),
  });

  const { data: locationsData } = useQuery({
    queryKey: ['locations'],
    queryFn: () => apiRequest<{ districts: Array<{ name: string; province: string }> }>('/api/marketplace/locations'),
  });

  const { data: workersData, isLoading: workersLoading } = useQuery({
    queryKey: ['landing-workers', talentQ, talentCategory, talentDistrict, talentExp, talentAvail],
    queryFn: () => {
      const qs = new URLSearchParams({ limit: '6' });
      if (talentQ) qs.set('q', talentQ);
      if (talentCategory) qs.set('category', talentCategory);
      if (talentDistrict) qs.set('district', talentDistrict);
      if (talentExp) qs.set('experience', talentExp);
      if (talentAvail) qs.set('availability', talentAvail);
      return apiRequest<{ items: any[]; pagination: { total: number } }>(`/api/marketplace/workers?${qs}`);
    },
  });

  const { data: oppsData, isLoading: oppsLoading } = useQuery({
    queryKey: ['landing-opps', oppType, oppMode],
    queryFn: () => {
      const qs = new URLSearchParams({ limit: '6' });
      if (oppType) qs.set('type', oppType);
      if (oppMode) qs.set('workMode', oppMode);
      return apiRequest<{ items: any[]; pagination: { total: number } }>(`/api/opportunities?${qs}`);
    },
  });

  const { data: trainingData } = useQuery({
    queryKey: ['landing-training'],
    queryFn: () => apiRequest<{ programs: any[] }>('/api/training'),
  });

  const categories = categoriesData?.categories || [];
  const districts = locationsData?.districts || [];
  const workers = workersData?.items || [];
  const opportunities = oppsData?.items || [];
  const trainings = (trainingData?.programs || []).slice(0, 3);

  const handleSubscribeAlert = async (e: React.FormEvent) => {
    e.preventDefault();
    setAlertStatus(null);
    setAlertSubmitting(true);
    try {
      const res = await apiRequest<{ message: string }>('/api/opportunity-alerts', {
        method: 'POST',
        body: JSON.stringify({
          email: alertEmail,
          district: talentDistrict || 'All Pakistan',
          category: talentCategory || 'All Skills',
        }),
      });
      setAlertStatus({ ok: true, text: res.message });
      setAlertEmail('');
    } catch (err: any) {
      setAlertStatus({ ok: false, text: err.message || 'Could not register alert.' });
    } finally {
      setAlertSubmitting(false);
    }
  };

  return (
    <div className="overflow-x-clip">
      {/* =========================================================
          SECTION A: IMMERSIVE 3D HERO
      ========================================================= */}
      <section className="relative min-h-[92vh] flex items-center hc-hero-atmosphere hc-grain text-[#FAF8F5] pt-28 pb-20 lg:pt-36 lg:pb-28 overflow-hidden">
        <FloatingBackground variant="hero" />

        {/* Subtle mouse-responsive floating directional accents around hero */}
        <HeroParallaxLayer depth={20} className="pointer-events-none absolute inset-0 z-10">
          <FloatingArrow className="hidden md:block absolute top-32 left-[7%] opacity-75" color="#FFCA70" size={26} />
          <FloatingArrow className="hidden md:block absolute bottom-20 left-[44%] opacity-65" color="#FF705E" direction="right" size={24} />
        </HeroParallaxLayer>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
            {/* Editorial Copy Column */}
            <div className="lg:col-span-6 space-y-7">
              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45 }}
                className="inline-flex items-center gap-3 text-[11px] font-mono-num uppercase tracking-[0.22em] text-[#FFCA70]"
              >
                <span className="h-px w-8 bg-[#FF705E]" />
                <span>{t.hero.label}</span>
              </motion.div>

              <motion.h1
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, delay: 0.08 }}
                className="font-display font-extrabold text-4xl sm:text-6xl lg:text-[4.45rem] leading-[1.03] tracking-tight text-[#FAF8F5]"
              >
                {lang === 'ur' ? (
                  t.hero.headline
                ) : (
                  <>
                    Talent Has{' '}
                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#FF705E] via-[#FFCA70] to-[#DCD2F3]">
                      No Boundaries.
                    </span>
                  </>
                )}
              </motion.h1>

              <div className="space-y-3.5 max-w-xl">
                <motion.p
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.55, delay: 0.16 }}
                  className="font-display font-semibold text-lg sm:text-[1.32rem] text-[#DCD2F3] leading-snug"
                >
                  {t.hero.supportingHeadline}
                </motion.p>

                <motion.p
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.55, delay: 0.22 }}
                  className="text-sm sm:text-base text-[#DCD2F3]/80 max-w-lg leading-relaxed"
                >
                  {t.hero.description}
                </motion.p>
              </div>

              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, delay: 0.28 }}
                className="pt-2 flex flex-wrap items-center gap-4"
              >
                <MagneticButton
                  onClick={() => navigate('/opportunities')}
                  className="group inline-flex items-center gap-2.5 rounded-2xl bg-[#FF705E] px-7 py-4 text-sm font-bold text-white shadow-xl shadow-[#FF705E]/25 hover:bg-[#ff5a45] transition-all min-h-[54px]"
                >
                  <span>{t.hero.ctaPrimary}</span>
                  <ArrowUpRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </MagneticButton>

                <MagneticButton
                  onClick={() => navigate('/register?role=WORKER')}
                  className="group inline-flex items-center gap-2.5 rounded-2xl border border-[#DCD2F3]/30 bg-[#352044]/65 backdrop-blur-sm px-7 py-4 text-sm font-bold text-[#FAF8F5] hover:bg-[#352044] hover:border-[#FFCA70]/60 transition-all min-h-[54px]"
                >
                  <span>{t.hero.ctaSecondary}</span>
                  <ArrowRight className="w-4 h-4 text-[#FFCA70] transition-transform duration-200 group-hover:translate-x-1" />
                </MagneticButton>
              </motion.div>

              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.6, delay: 0.4 }}
                className="pt-5 border-t border-[#DCD2F3]/12 flex flex-wrap items-center gap-x-6 gap-y-2.5 text-xs text-[#DCD2F3]/80"
              >
                <span className="inline-flex items-center gap-2">
                  <Compass className="w-3.5 h-3.5 text-[#A9DCC9]" aria-hidden="true" />
                  12 Core Skill Disciplines
                </span>
                <span className="inline-flex items-center gap-2">
                  <Sparkles className="w-3.5 h-3.5 text-[#FFCA70]" aria-hidden="true" />
                  English & اردو RTL Native
                </span>
                <span className="inline-flex items-center gap-2">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#FF705E]" aria-hidden="true" />
                  Installable Low-Bandwidth PWA
                </span>
              </motion.div>
            </div>

            {/* Seamless Open Interactive 3D Stage (Rendered on both desktop & mobile) */}
            <div className="lg:col-span-6 relative">
              <div className="relative h-[350px] sm:h-[430px] lg:h-[540px] w-full flex items-center justify-center">
                {/* Soft radial ambient halo behind 3D sculpture */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-4 rounded-full bg-[radial-gradient(circle_at_center,rgba(255,112,94,0.16),rgba(53,32,68,0.12)_52%,transparent_72%)] blur-2xl"
                />
                <Suspense
                  fallback={
                    <div className="w-full h-full flex items-center justify-center text-xs text-[#DCD2F3]/70">
                      Initializing 3D network sphere...
                    </div>
                  }
                >
                  <LazyInteractiveHeroScene />
                </Suspense>

                <div className="pointer-events-none absolute bottom-1 inset-x-4 flex items-center justify-between text-[10px] sm:text-[11px] font-mono-num text-[#DCD2F3]/65">
                  <span>INTERACTIVE 3D SKILL GRAPH</span>
                  <span className="hidden sm:inline">MOVE POINTER TO PARALLAX & HOVER NODES</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================
          SECTION B: PLATFORM INTRODUCTION ("Where Skills Meet Possibility.")
      ========================================================= */}
      <section className="relative py-20 lg:py-28 hc-surface-warm overflow-hidden">
        <FloatingBackground variant="light" />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <RevealOnScroll className="lg:col-span-6 space-y-6">
              <span className="inline-block text-xs font-mono-num uppercase tracking-[0.2em] text-[#FF705E] font-semibold">
                {t.intro.eyebrow}
              </span>
              <h2 className="font-display font-extrabold text-3xl sm:text-5xl text-[#24152F] leading-[1.08]">
                {t.intro.headline}
              </h2>
              <p className="text-base text-[#5A5363] leading-relaxed">{t.intro.body}</p>

              <div className="pt-2 space-y-4">
                {[
                  { title: t.intro.pillar1Title, desc: t.intro.pillar1Desc, accent: '#FF705E' },
                  { title: t.intro.pillar2Title, desc: t.intro.pillar2Desc, accent: '#352044' },
                  { title: t.intro.pillar3Title, desc: t.intro.pillar3Desc, accent: '#24152F' },
                ].map((pillar, i) => (
                  <div
                    key={i}
                    className="flex items-start gap-4 rounded-2xl border border-[#24152F]/10 bg-white/80 p-4 hover:border-[#352044]/30 transition-colors"
                  >
                    <span
                      className="mt-1 w-7 h-7 rounded-lg flex items-center justify-center text-xs font-mono-num font-bold text-white shrink-0"
                      style={{ backgroundColor: pillar.accent }}
                    >
                      0{i + 1}
                    </span>
                    <div>
                      <h3 className="font-display font-bold text-[#24152F] text-sm">{pillar.title}</h3>
                      <p className="mt-1 text-xs text-[#5A5363] leading-relaxed">{pillar.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </RevealOnScroll>

            {/* Abstract Editorial Network Illustration */}
            <RevealOnScroll delay={0.12} className="lg:col-span-6">
              <div className="relative rounded-3xl bg-[#24152F] text-[#FAF8F5] p-8 sm:p-10 overflow-hidden shadow-2xl shadow-[#24152F]/15">
                <FloatingBackground variant="dark" />
                <div className="relative z-10 space-y-8">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono-num uppercase tracking-wider text-[#FFCA70]">
                      HUNARCONNECT ARCHITECTURE
                    </span>
                    <FloatingArrow color="#FF705E" size={24} />
                  </div>

                  {/* Abstract vector bridge connecting People <-> Skills <-> Opportunities */}
                  <div className="grid grid-cols-3 gap-3 items-center py-4">
                    <div className="rounded-2xl border border-[#DCD2F3]/15 bg-[#352044]/80 p-4 text-center">
                      <Users className="w-6 h-6 text-[#FFCA70] mx-auto" />
                      <div className="mt-2 font-display font-bold text-sm">People</div>
                      <div className="text-[11px] text-[#DCD2F3]/70">Every district</div>
                    </div>
                    <div className="flex flex-col items-center justify-center gap-2">
                      <div className="w-full h-0.5 bg-gradient-to-r from-[#FFCA70] via-[#FF705E] to-[#A9DCC9]" />
                      <span className="text-[10px] font-mono-num uppercase tracking-widest text-[#DCD2F3]">
                        Verified Graph
                      </span>
                      <div className="w-full h-0.5 bg-gradient-to-r from-[#A9DCC9] via-[#DCD2F3] to-[#FF705E]" />
                    </div>
                    <div className="rounded-2xl border border-[#DCD2F3]/15 bg-[#352044]/80 p-4 text-center">
                      <Briefcase className="w-6 h-6 text-[#A9DCC9] mx-auto" />
                      <div className="mt-2 font-display font-bold text-sm">Opportunities</div>
                      <div className="text-[11px] text-[#DCD2F3]/70">Local & Remote</div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4 pt-2 border-t border-[#DCD2F3]/12 text-xs">
                    <div>
                      <div className="text-[#FF705E] font-mono-num font-semibold">ZERO FABRICATION</div>
                      <p className="mt-1 text-[#DCD2F3]/80 leading-relaxed">
                        Every profile, job, and training listing is genuinely submitted by real members or verified partner organizations.
                      </p>
                    </div>
                    <div>
                      <div className="text-[#A9DCC9] font-mono-num font-semibold">PRIVACY FIRST</div>
                      <p className="mt-1 text-[#DCD2F3]/80 leading-relaxed">
                        Members choose whether to share exact locality or direct phone numbers, with safe in-platform messaging.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </RevealOnScroll>
          </div>
        </div>
      </section>

      {/* =========================================================
          SECTION C: EXPLORE THE SKILLS UNIVERSE (12 Categories)
      ========================================================= */}
      <section className="relative py-20 lg:py-28 hc-surface-lavender border-y border-[#24152F]/8 overflow-hidden">
        <FloatingBackground variant="lavender" />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <RevealOnScroll className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div className="max-w-2xl space-y-3">
              <span className="text-xs font-mono-num uppercase tracking-[0.2em] text-[#FF705E] font-semibold">
                {t.sections.categoriesEyebrow}
              </span>
              <h2 className="font-display font-extrabold text-3xl sm:text-5xl text-[#24152F]">
                {t.sections.categoriesTitle}
              </h2>
              <p className="text-sm sm:text-base text-[#5A5363]">{t.sections.categoriesSubtitle}</p>
            </div>
            <Link
              to="/categories"
              data-cursor="cta"
              className="group inline-flex items-center gap-2 text-sm font-bold text-[#24152F] hover:text-[#FF705E] transition-colors whitespace-nowrap"
            >
              <span>View All 12 Universes</span>
              <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
          </RevealOnScroll>

          {/* Creative Asymmetric Layout across all 12 Skill Categories */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {categories.map((cat, idx) => {
              const accent = getCategoryAccent(cat.slug);
              const isFeatured = idx === 0 || idx === 7;
              return (
                <motion.button
                  key={cat.id}
                  type="button"
                  data-cursor="card"
                  onClick={() => navigate(`/categories/${cat.slug}`)}
                  whileHover={{ y: -5 }}
                  transition={{ duration: 0.22 }}
                  className={`group text-left rounded-3xl border border-[#24152F]/10 p-6 transition-all hover:shadow-xl hover:shadow-[#24152F]/8 ${
                    isFeatured
                      ? 'lg:col-span-2 bg-gradient-to-br from-[#24152F] to-[#352044] text-[#FAF8F5] border-transparent'
                      : 'bg-[#FAF8F5] hover:bg-white text-[#211D27] hover:border-[#352044]/30'
                  }`}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div
                      className="w-12 h-12 rounded-2xl flex items-center justify-center transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3"
                      style={{
                        backgroundColor: isFeatured ? `${accent}28` : `${accent}30`,
                        color: isFeatured ? accent : '#24152F',
                      }}
                    >
                      <CategoryIcon iconName={cat.iconName} className="w-5 h-5" />
                    </div>
                    <ArrowUpRight
                      className={`w-5 h-5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 ${
                        isFeatured ? 'text-[#FFCA70]' : 'text-[#24152F]/35 group-hover:text-[#FF705E]'
                      }`}
                    />
                  </div>
                  <div className="mt-6">
                    <h3 className="font-display font-bold text-lg">
                      {lang === 'ur' ? cat.nameUr : cat.nameEn}
                    </h3>
                    <p
                      className={`mt-1.5 text-xs leading-relaxed line-clamp-2 ${
                        isFeatured ? 'text-[#DCD2F3]/80' : 'text-[#5A5363]'
                      }`}
                    >
                      {cat.description}
                    </p>
                  </div>
                  <div
                    className={`mt-4 pt-3 border-t flex items-center justify-between text-[11px] font-mono-num ${
                      isFeatured ? 'border-white/10 text-[#DCD2F3]/70' : 'border-[#24152F]/8 text-[#5A5363]'
                    }`}
                  >
                    <span>{cat._count?.services || 0} Services</span>
                    <span>{cat._count?.opportunities || 0} Open Opps</span>
                  </div>
                </motion.button>
              );
            })}
          </div>
        </div>
      </section>

      {/* =========================================================
          SECTION D: DISCOVER LOCAL TALENT
      ========================================================= */}
      <section className="relative py-20 lg:py-28 bg-[#FAF8F5]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <RevealOnScroll className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-2 max-w-2xl">
              <span className="text-xs font-mono-num uppercase tracking-[0.2em] text-[#352044] font-semibold">
                {t.sections.talentEyebrow}
              </span>
              <h2 className="font-display font-extrabold text-3xl sm:text-5xl text-[#24152F]">
                {t.sections.talentTitle}
              </h2>
              <p className="text-sm sm:text-base text-[#5A5363]">{t.sections.talentSubtitle}</p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setTalentView('grid')}
                aria-label="Grid view"
                className={`p-2.5 rounded-xl border transition-colors ${
                  talentView === 'grid'
                    ? 'bg-[#24152F] text-white border-[#24152F]'
                    : 'bg-white text-[#5A5363] border-[#24152F]/15'
                }`}
              >
                <LayoutGrid className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setTalentView('list')}
                aria-label="List view"
                className={`p-2.5 rounded-xl border transition-colors ${
                  talentView === 'list'
                    ? 'bg-[#24152F] text-white border-[#24152F]'
                    : 'bg-white text-[#5A5363] border-[#24152F]/15'
                }`}
              >
                <List className="w-4 h-4" />
              </button>
            </div>
          </RevealOnScroll>

          {/* Interactive Filter Bar */}
          <div className="rounded-2xl border border-[#24152F]/10 bg-white p-4 shadow-sm grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            <div className="relative">
              <Search className="w-4 h-4 text-[#5A5363] absolute left-3.5 top-3.5" />
              <input
                value={talentQ}
                onChange={(e) => setTalentQ(e.target.value)}
                placeholder={t.common.searchPlaceholder}
                className="w-full rounded-xl border border-[#24152F]/12 bg-[#FAF8F5] pl-10 pr-3 py-2.5 text-sm min-h-[42px]"
              />
            </div>
            <select
              value={talentCategory}
              onChange={(e) => setTalentCategory(e.target.value)}
              aria-label="Filter by skill category"
              className="rounded-xl border border-[#24152F]/12 bg-[#FAF8F5] px-3 py-2.5 text-sm min-h-[42px]"
            >
              <option value="">{t.common.allCategories}</option>
              {categories.map((c) => (
                <option key={c.id} value={c.slug}>
                  {c.nameEn}
                </option>
              ))}
            </select>
            <select
              value={talentDistrict}
              onChange={(e) => setTalentDistrict(e.target.value)}
              aria-label="Filter by district"
              className="rounded-xl border border-[#24152F]/12 bg-[#FAF8F5] px-3 py-2.5 text-sm min-h-[42px]"
            >
              <option value="">{t.common.allDistricts}</option>
              {districts.map((d) => (
                <option key={d.name} value={d.name}>
                  {d.name} ({d.province})
                </option>
              ))}
            </select>
            <select
              value={talentExp}
              onChange={(e) => setTalentExp(e.target.value)}
              aria-label="Filter by experience"
              className="rounded-xl border border-[#24152F]/12 bg-[#FAF8F5] px-3 py-2.5 text-sm min-h-[42px]"
            >
              <option value="">All Experience Levels</option>
              <option value="ENTRY">Under 2 Years</option>
              <option value="INTERMEDIATE">2 – 5 Years</option>
              <option value="EXPERIENCED">5+ Years</option>
            </select>
            <select
              value={talentAvail}
              onChange={(e) => setTalentAvail(e.target.value)}
              aria-label="Filter by availability"
              className="rounded-xl border border-[#24152F]/12 bg-[#FAF8F5] px-3 py-2.5 text-sm min-h-[42px]"
            >
              <option value="">Any Availability</option>
              <option value="AVAILABLE">Available Now</option>
              <option value="PART_TIME">Part-Time</option>
              <option value="BUSY">Currently Booked</option>
            </select>
          </div>

          {workersLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-64 rounded-3xl bg-white border border-[#24152F]/10 animate-pulse" />
              ))}
            </div>
          ) : workers.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-[#24152F]/20 bg-white p-10 sm:p-14 text-center max-w-3xl mx-auto space-y-5">
              <div className="w-14 h-14 rounded-2xl bg-[#DCD2F3]/45 text-[#24152F] flex items-center justify-center mx-auto">
                <Users className="w-7 h-7" />
              </div>
              <h3 className="font-display font-bold text-2xl text-[#24152F]">{t.emptyStates.talentTitle}</h3>
              <p className="text-sm text-[#5A5363] max-w-xl mx-auto leading-relaxed">
                {t.emptyStates.talentBody}
              </p>
              <div className="flex flex-wrap justify-center gap-3 pt-2">
                <Link
                  to="/register?role=WORKER"
                  data-cursor="cta"
                  className="inline-flex items-center gap-2 rounded-2xl bg-[#FF705E] px-6 py-3.5 text-sm font-bold text-white hover:bg-[#ff5b46] transition-colors"
                >
                  {t.common.joinAsWorker}
                  <ArrowUpRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/talent"
                  className="inline-flex items-center gap-2 rounded-2xl border border-[#24152F]/15 px-6 py-3.5 text-sm font-semibold text-[#24152F] hover:bg-[#FAF8F5] transition-colors"
                >
                  Open Full Talent Directory
                </Link>
              </div>
            </div>
          ) : (
            <div className={talentView === 'grid' ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6' : 'space-y-4'}>
              {workers.map((w) => (
                <article
                  key={w.id}
                  data-cursor="card"
                  className={`rounded-3xl border border-[#24152F]/10 bg-white overflow-hidden hover:border-[#352044]/35 hover:shadow-xl hover:shadow-[#24152F]/8 transition-all ${
                    talentView === 'list' ? 'flex flex-col sm:flex-row items-stretch' : 'flex flex-col justify-between'
                  }`}
                >
                  <div className={talentView === 'list' ? 'sm:w-52 h-44 sm:h-auto shrink-0' : 'h-44'}>
                    <SafeImage src={w.avatarUrl} alt={w.fullName} fallbackLabel={w.district} />
                  </div>
                  <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-xs text-[#5A5363]">
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5 text-[#FF705E]" />
                          {w.district}, {w.province}
                        </span>
                        {w.isVerified && (
                          <span className="inline-flex items-center gap-1 font-semibold text-[#24152F]">
                            <ShieldCheck className="w-3.5 h-3.5 text-[#A9DCC9]" /> Verified
                          </span>
                        )}
                      </div>
                      <h3 className="font-display font-bold text-lg text-[#24152F]">{w.fullName}</h3>
                      <p className="text-xs text-[#5A5363] line-clamp-2">{w.headline || w.bio}</p>
                    </div>
                    <div className="pt-3 border-t border-[#24152F]/8 flex items-center justify-between text-xs">
                      <span className="font-mono-num text-[#5A5363]">
                        {w.yearsExperience} yrs · {w.availabilityStatus.replace('_', ' ')}
                      </span>
                      <Link
                        to={`/talent/${w.id}`}
                        className="inline-flex items-center gap-1 font-bold text-[#FF705E] hover:underline"
                      >
                        {t.common.viewProfile} <ArrowUpRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* =========================================================
          SECTION E: OPPORTUNITIES WITHOUT BOUNDARIES
      ========================================================= */}
      <section className="relative py-20 lg:py-28 hc-surface-peach border-y border-[#24152F]/8 overflow-hidden">
        <FloatingBackground variant="peach" />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <RevealOnScroll className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-2 max-w-2xl">
              <span className="text-xs font-mono-num uppercase tracking-[0.2em] text-[#352044] font-semibold">
                {t.sections.opportunitiesEyebrow}
              </span>
              <h2 className="font-display font-extrabold text-3xl sm:text-5xl text-[#24152F]">
                {t.sections.opportunitiesTitle}
              </h2>
              <p className="text-sm sm:text-base text-[#5A5363]">{t.sections.opportunitiesSubtitle}</p>
            </div>
            <Link
              to="/opportunities"
              className="group inline-flex items-center gap-2 text-sm font-bold text-[#24152F] hover:text-[#FF705E]"
            >
              Browse All Opportunities
              <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
          </RevealOnScroll>

          {/* Interactive Opportunity Type & Work Mode Filter */}
          <div className="flex flex-wrap items-center gap-2">
            {[
              { val: '', label: 'All Opportunities' },
              { val: 'EMPLOYMENT', label: 'Jobs' },
              { val: 'FREELANCING', label: 'Freelance' },
              { val: 'APPRENTICESHIP', label: 'Apprenticeships' },
              { val: 'INTERNSHIP', label: 'Internships' },
              { val: 'SCHOLARSHIP', label: 'Scholarships' },
              { val: 'VOCATIONAL_TRAINING', label: 'Vocational' },
              { val: 'ENTREPRENEURSHIP', label: 'Grants & Business' },
            ].map((item) => (
              <button
                key={item.val || 'all'}
                type="button"
                onClick={() => setOppType(item.val)}
                className={`rounded-xl px-4 py-2 text-xs font-semibold transition-all ${
                  oppType === item.val
                    ? 'bg-[#24152F] text-white shadow-sm'
                    : 'bg-white/90 text-[#24152F] border border-[#24152F]/10 hover:border-[#24152F]/30'
                }`}
              >
                {item.label}
              </button>
            ))}

            <select
              value={oppMode}
              onChange={(e) => setOppMode(e.target.value)}
              aria-label="Filter opportunity work mode"
              className="ml-auto rounded-xl border border-[#24152F]/12 bg-white px-3.5 py-2 text-xs font-semibold text-[#24152F]"
            >
              <option value="">All Work Modes</option>
              <option value="ON_SITE">On-Site</option>
              <option value="HOME_BASED">Home-Based</option>
              <option value="REMOTE">Remote</option>
              <option value="HYBRID">Hybrid</option>
            </select>
          </div>

          {oppsLoading ? (
            <div className="h-56 rounded-3xl bg-white/80 animate-pulse" />
          ) : opportunities.length === 0 ? (
            <div className="rounded-3xl border border-[#24152F]/12 bg-white p-8 sm:p-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-7 space-y-3">
                <div className="inline-flex items-center gap-2 text-xs font-mono-num uppercase tracking-wider text-[#FF705E] font-semibold">
                  <BellRing className="w-4 h-4" />
                  LIVE OPPORTUNITY BOARD
                </div>
                <h3 className="font-display font-bold text-2xl text-[#24152F]">
                  {t.emptyStates.opportunitiesTitle}
                </h3>
                <p className="text-sm text-[#5A5363] leading-relaxed">
                  {t.emptyStates.opportunitiesBody}
                </p>
                <div className="pt-2 flex flex-wrap gap-3">
                  <Link
                    to="/organizations"
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[#24152F]/15 px-4 py-2.5 text-xs font-bold text-[#24152F] hover:bg-[#FAF8F5]"
                  >
                    <Building2 className="w-3.5 h-3.5" />
                    Publish an Opportunity
                  </Link>
                </div>
              </div>

              <form onSubmit={handleSubscribeAlert} className="lg:col-span-5 rounded-2xl bg-[#FAF8F5] border border-[#24152F]/10 p-5 space-y-3">
                <div className="text-sm font-display font-bold text-[#24152F]">
                  Get Notified When Opportunities Open
                </div>
                <p className="text-xs text-[#5A5363]">
                  Enter your email to register for verified job, apprenticeship, and grant notifications.
                </p>
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="email"
                    required
                    value={alertEmail}
                    onChange={(e) => setAlertEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="flex-1 rounded-xl border border-[#24152F]/15 bg-white px-3.5 py-2.5 text-sm min-h-[44px]"
                  />
                  <button
                    type="submit"
                    disabled={alertSubmitting}
                    className="rounded-xl bg-[#24152F] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#352044] transition-colors whitespace-nowrap min-h-[44px]"
                  >
                    {alertSubmitting ? 'Saving...' : 'Notify Me'}
                  </button>
                </div>
                {alertStatus && (
                  <p className={`text-xs font-medium ${alertStatus.ok ? 'text-[#24152F]' : 'text-[#FF705E]'}`}>
                    {alertStatus.text}
                  </p>
                )}
              </form>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {opportunities.map((opp) => (
                <article
                  key={opp.id}
                  data-cursor="card"
                  className="rounded-3xl border border-[#24152F]/10 bg-white p-6 flex flex-col justify-between space-y-4 hover:shadow-xl hover:shadow-[#24152F]/8 transition-all"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between text-xs text-[#5A5363]">
                      <span className="font-mono-num font-semibold text-[#FF705E]">
                        {opp.type.replace(/_/g, ' ')}
                      </span>
                      <span>{opp.district}</span>
                    </div>
                    <h3 className="font-display font-bold text-lg text-[#24152F]">{opp.title}</h3>
                    <div className="text-xs font-medium text-[#352044]">{opp.organizationName}</div>
                    <p className="text-xs text-[#5A5363] line-clamp-3 leading-relaxed">{opp.description}</p>
                  </div>
                  <div className="pt-3 border-t border-[#24152F]/8 flex items-center justify-between text-xs">
                    <span className="font-mono-num text-[#5A5363]">
                      Due {new Date(opp.deadline).toLocaleDateString()}
                    </span>
                    <Link
                      to={`/opportunities/${opp.id}`}
                      className="inline-flex items-center gap-1 font-bold text-[#24152F] hover:text-[#FF705E]"
                    >
                      View & Apply <ArrowUpRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* =========================================================
          SECTION F: HOW IT WORKS (01, 02, 03 with animated arrows)
      ========================================================= */}
      <AnimatedGradientBackground className="py-20 lg:py-28 text-[#FAF8F5]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <RevealOnScroll className="max-w-2xl space-y-3">
            <span className="text-xs font-mono-num uppercase tracking-[0.2em] text-[#FFCA70] font-semibold">
              {t.howItWorks.eyebrow}
            </span>
            <h2 className="font-display font-extrabold text-3xl sm:text-5xl text-white">
              {t.howItWorks.title}
            </h2>
            <p className="text-sm sm:text-base text-[#DCD2F3]/80">{t.howItWorks.subtitle}</p>
          </RevealOnScroll>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 relative">
            {[
              {
                num: t.howItWorks.step1Num,
                title: t.howItWorks.step1Title,
                desc: t.howItWorks.step1Desc,
                color: '#FF705E',
              },
              {
                num: t.howItWorks.step2Num,
                title: t.howItWorks.step2Title,
                desc: t.howItWorks.step2Desc,
                color: '#FFCA70',
              },
              {
                num: t.howItWorks.step3Num,
                title: t.howItWorks.step3Title,
                desc: t.howItWorks.step3Desc,
                color: '#A9DCC9',
              },
            ].map((step, i) => (
              <RevealOnScroll key={step.num} delay={i * 0.1}>
                <div className="h-full rounded-3xl border border-[#DCD2F3]/15 bg-[#352044]/60 p-8 space-y-5 relative overflow-hidden">
                  <div className="flex items-center justify-between">
                    <span
                      className="font-mono-num text-3xl font-extrabold"
                      style={{ color: step.color }}
                    >
                      {step.num}
                    </span>
                    {i < 2 && <FloatingArrow color={step.color} direction="right" size={24} />}
                  </div>
                  <h3 className="font-display font-bold text-2xl text-white">{step.title}</h3>
                  <p className="text-sm text-[#DCD2F3]/80 leading-relaxed">{step.desc}</p>
                </div>
              </RevealOnScroll>
            ))}
          </div>
        </div>
      </AnimatedGradientBackground>

      {/* =========================================================
          SECTION G: BUILT FOR EVERY COMMUNITY
      ========================================================= */}
      <section className="relative py-20 lg:py-28 hc-surface-mint border-b border-[#24152F]/8 overflow-hidden">
        <FloatingBackground variant="mint" />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <RevealOnScroll className="max-w-2xl space-y-3">
            <span className="text-xs font-mono-num uppercase tracking-[0.2em] text-[#FF705E] font-semibold">
              {t.sections.communityEyebrow}
            </span>
            <h2 className="font-display font-extrabold text-3xl sm:text-5xl text-[#24152F]">
              {t.sections.communityTitle}
            </h2>
            <p className="text-sm sm:text-base text-[#5A5363]">{t.sections.communitySubtitle}</p>
          </RevealOnScroll>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {[
              {
                title: 'Rural Communities',
                desc: 'District and tehsil discovery ensures skilled artisans outside major urban hubs are visible to local buyers and partner programs.',
                icon: Compass,
                accent: '#FF705E',
              },
              {
                title: 'Women Entrepreneurs',
                desc: 'Opt-in women-safe visibility, hidden exact street addresses, and in-app messaging eliminate unsolicited phone sharing.',
                icon: ShieldCheck,
                accent: '#352044',
              },
              {
                title: 'Home-Based Workers',
                desc: 'Dedicated Home-Based work-mode filters highlight tailoring, embroidery, baking, and digital services run from home.',
                icon: Home,
                accent: '#FFCA70',
              },
              {
                title: 'Young Professionals',
                desc: 'Apprenticeships, internships, scholarships, and digital freelancing pathways guide emerging graduates and trainees.',
                icon: GraduationCap,
                accent: '#A9DCC9',
              },
              {
                title: 'Skilled Tradespeople',
                desc: 'Solar technicians, carpenters, electricians, plumbers, and mechanics showcase transparent pricing and completed work.',
                icon: Hammer,
                accent: '#FF705E',
              },
              {
                title: 'Local Businesses',
                desc: 'Small shops, cooperatives, and regional employers discover reliable local talent or post verified openings in minutes.',
                icon: Building2,
                accent: '#24152F',
              },
            ].map((item, idx) => {
              const Icon = item.icon;
              return (
                <RevealOnScroll key={item.title} delay={idx * 0.05}>
                  <div className="h-full rounded-3xl border border-[#24152F]/10 bg-white p-7 space-y-4 hover:border-[#352044]/30 transition-colors">
                    <div
                      className="w-11 h-11 rounded-2xl flex items-center justify-center"
                      style={{ backgroundColor: `${item.accent}22`, color: '#24152F' }}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    <h3 className="font-display font-bold text-xl text-[#24152F]">{item.title}</h3>
                    <p className="text-sm text-[#5A5363] leading-relaxed">{item.desc}</p>
                  </div>
                </RevealOnScroll>
              );
            })}
          </div>
        </div>
      </section>

      {/* =========================================================
          SECTION H: HUNARCONNECT AI WORKBENCH PREVIEW
      ========================================================= */}
      <section className="relative py-20 lg:py-28 hc-surface-plum text-[#FAF8F5] hc-grain overflow-hidden">
        <FloatingBackground variant="dark" />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <RevealOnScroll className="lg:col-span-5 space-y-5">
              <span className="inline-flex items-center gap-2 text-xs font-mono-num uppercase tracking-[0.2em] text-[#A9DCC9]">
                <Wand2 className="w-4 h-4" />
                {t.sections.aiEyebrow}
              </span>
              <h2 className="font-display font-extrabold text-3xl sm:text-5xl leading-[1.08] text-white">
                {t.sections.aiTitle}
              </h2>
              <p className="text-sm sm:text-base text-[#DCD2F3]/80 leading-relaxed">
                {t.sections.aiSubtitle}
              </p>
              <div className="rounded-2xl border border-[#FFCA70]/25 bg-[#352044]/70 p-4 text-xs text-[#FFCA70] leading-relaxed">
                <strong>Honest AI Status:</strong> Firebase AI Logic integration is structured and ready for activation once project credentials are configured — HunarConnect never simulates or fakes AI responses.
              </div>
              <Link
                to="/dashboard/ai-assistant"
                data-cursor="cta"
                className="inline-flex items-center gap-2 rounded-2xl bg-[#FFCA70] px-6 py-3.5 text-sm font-bold text-[#24152F] hover:bg-[#ffd58c] transition-colors"
              >
                Open AI Workbench
                <ArrowUpRight className="w-4 h-4" />
              </Link>
            </RevealOnScroll>

            <RevealOnScroll delay={0.1} className="lg:col-span-7">
              <div className="rounded-3xl border border-[#DCD2F3]/18 bg-[#352044]/75 p-6 sm:p-8 shadow-2xl space-y-6">
                <div className="flex flex-wrap gap-2">
                  {[
                    { id: 'profile', label: 'Profile Writer' },
                    { id: 'translate', label: 'Urdu ↔ English' },
                    { id: 'skills', label: 'Skill Discovery' },
                    { id: 'match', label: 'Opportunity Matcher' },
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setAiTab(tab.id as any)}
                      className={`rounded-xl px-4 py-2 text-xs font-bold transition-colors ${
                        aiTab === tab.id
                          ? 'bg-[#FF705E] text-white'
                          : 'bg-[#24152F]/70 text-[#DCD2F3] hover:text-white'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                <div className="rounded-2xl bg-[#24152F] border border-[#DCD2F3]/12 p-6 space-y-4">
                  <div className="flex items-center justify-between text-xs font-mono-num text-[#A9DCC9]">
                    <span>FIREBASE AI LOGIC ADAPTER</span>
                    <span>INTEGRATION PENDING</span>
                  </div>
                  {aiTab === 'profile' && (
                    <div className="space-y-2">
                      <h3 className="font-display font-bold text-lg text-white">Bilingual Profile & Service Generator</h3>
                      <p className="text-sm text-[#DCD2F3]/80">
                        Enter rough notes in Urdu or English about your trade, tools, and years of experience to draft a clear professional headline and service descriptions.
                      </p>
                    </div>
                  )}
                  {aiTab === 'translate' && (
                    <div className="space-y-2">
                      <h3 className="font-display font-bold text-lg text-white">Urdu & English Language Bridge</h3>
                      <p className="text-sm text-[#DCD2F3]/80">
                        Translate opportunity requirements into accessible Urdu or turn Urdu service descriptions into polished English for wider clients.
                      </p>
                    </div>
                  )}
                  {aiTab === 'skills' && (
                    <div className="space-y-2">
                      <h3 className="font-display font-bold text-lg text-white">Interactive Skill Discovery</h3>
                      <p className="text-sm text-[#DCD2F3]/80">
                        Answer simple questions about what you build, repair, or teach to map your experience into HunarConnect’s 12 skill universes.
                      </p>
                    </div>
                  )}
                  {aiTab === 'match' && (
                    <div className="space-y-2">
                      <h3 className="font-display font-bold text-lg text-white">Eligible Opportunity Matcher</h3>
                      <p className="text-sm text-[#DCD2F3]/80">
                        Compares your listed skills, district, and preferred work mode against open verified opportunities and drafts tailored cover notes.
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </RevealOnScroll>
          </div>
        </div>
      </section>

      {/* =========================================================
          SECTION I: LEARNING & GROWTH
      ========================================================= */}
      <section className="relative py-20 lg:py-28 hc-surface-warm overflow-hidden">
        <FloatingBackground variant="light" />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <RevealOnScroll className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-2 max-w-2xl">
              <span className="text-xs font-mono-num uppercase tracking-[0.2em] text-[#352044] font-semibold">
                {t.sections.learningEyebrow}
              </span>
              <h2 className="font-display font-extrabold text-3xl sm:text-5xl text-[#24152F]">
                {t.sections.learningTitle}
              </h2>
              <p className="text-sm sm:text-base text-[#5A5363]">{t.sections.learningSubtitle}</p>
            </div>
            <Link
              to="/training"
              className="group inline-flex items-center gap-2 text-sm font-bold text-[#24152F] hover:text-[#FF705E]"
            >
              Visit Learning Hub
              <ArrowUpRight className="w-4 h-4" />
            </Link>
          </RevealOnScroll>

          {trainings.length === 0 ? (
            <div className="rounded-3xl border border-[#24152F]/12 bg-white p-8 sm:p-12 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
              <div className="space-y-2 max-w-xl">
                <h3 className="font-display font-bold text-2xl text-[#24152F]">
                  {t.emptyStates.learningTitle}
                </h3>
                <p className="text-sm text-[#5A5363] leading-relaxed">{t.emptyStates.learningBody}</p>
              </div>
              <Link
                to="/organizations"
                className="inline-flex items-center gap-2 rounded-2xl bg-[#24152F] px-5 py-3.5 text-sm font-bold text-white hover:bg-[#352044] whitespace-nowrap"
              >
                Partner Training Centers
                <ArrowUpRight className="w-4 h-4" />
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {trainings.map((prog) => (
                <article
                  key={prog.id}
                  data-cursor="card"
                  className="rounded-3xl border border-[#24152F]/10 bg-white p-6 flex flex-col justify-between space-y-4"
                >
                  <div className="space-y-2">
                    <span className="text-xs font-mono-num font-semibold text-[#FF705E]">
                      {prog.feeType} · {prog.format}
                    </span>
                    <h3 className="font-display font-bold text-lg text-[#24152F]">{prog.title}</h3>
                    <div className="text-xs text-[#352044] font-medium">{prog.providerName}</div>
                    <p className="text-xs text-[#5A5363] line-clamp-3">{prog.description}</p>
                  </div>
                  <Link
                    to={`/training/${prog.id}`}
                    className="inline-flex items-center gap-1 text-xs font-bold text-[#24152F] hover:text-[#FF705E]"
                  >
                    Program Details <ArrowUpRight className="w-3.5 h-3.5" />
                  </Link>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* =========================================================
          SECTION J: TRUST & SAFETY
      ========================================================= */}
      <section className="relative py-20 lg:py-24 hc-surface-lavender border-y border-[#24152F]/8 overflow-hidden">
        <FloatingBackground variant="lavender" />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <RevealOnScroll className="max-w-2xl space-y-3">
            <span className="text-xs font-mono-num uppercase tracking-[0.2em] text-[#24152F] font-semibold">
              {t.sections.trustEyebrow}
            </span>
            <h2 className="font-display font-extrabold text-3xl sm:text-4xl text-[#24152F]">
              {t.sections.trustTitle}
            </h2>
            <p className="text-sm sm:text-base text-[#5A5363]">{t.sections.trustSubtitle}</p>
          </RevealOnScroll>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {[
              {
                icon: FileCheck2,
                title: 'Earned Verification',
                desc: 'Only profiles reviewed with valid documents or community references display Verified status.',
              },
              {
                icon: MessageSquare,
                title: 'Safe Messaging',
                desc: 'Communicate inside HunarConnect with one-click block controls before sharing external contacts.',
              },
              {
                icon: Flag,
                title: 'Active Reporting',
                desc: 'Report suspicious listings, messages, or accounts directly to moderation queues.',
              },
              {
                icon: EyeOff,
                title: 'Privacy Controls',
                desc: 'Hide exact village/street location and phone numbers whenever you prefer.',
              },
              {
                icon: CheckCircle2,
                title: 'Transparent Listings',
                desc: 'Clear deadlines, eligibility, and compensation fields prevent misleading postings.',
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="rounded-2xl border border-[#24152F]/10 bg-white p-5 space-y-3">
                  <Icon className="w-5 h-5 text-[#24152F]" />
                  <h3 className="font-display font-bold text-sm text-[#24152F]">{item.title}</h3>
                  <p className="text-xs text-[#5A5363] leading-relaxed">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* =========================================================
          SECTION K: COMMUNITY STORIES (Zero Fabrication Guarantee)
      ========================================================= */}
      <section className="relative py-20 lg:py-24 hc-surface-peach overflow-hidden">
        <FloatingBackground variant="peach" />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="rounded-3xl border border-[#24152F]/10 bg-white p-8 sm:p-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-3">
              <span className="text-xs font-mono-num uppercase tracking-[0.2em] text-[#FF705E] font-semibold">
                {t.sections.storiesEyebrow}
              </span>
              <h2 className="font-display font-extrabold text-3xl sm:text-4xl text-[#24152F]">
                {t.sections.storiesTitle}
              </h2>
              <p className="text-sm sm:text-base text-[#5A5363] leading-relaxed">
                {t.emptyStates.storiesBody}
              </p>
            </div>
            <div className="lg:col-span-5 rounded-2xl bg-[#FAF8F5] border border-[#24152F]/10 p-6 space-y-3">
              <div className="flex items-center gap-2 text-xs font-mono-num font-bold text-[#24152F]">
                <Award className="w-4 h-4 text-[#FF705E]" />
                AUTHENTICITY COMMITMENT
              </div>
              <p className="text-xs text-[#5A5363] leading-relaxed">
                Every review and story on HunarConnect is tied to an actual registered member account and completed service request.
              </p>
              <Link
                to="/about"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#24152F] hover:text-[#FF705E]"
              >
                Read Our Community Principles <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================
          SECTION L: FINAL CALL TO ACTION
      ========================================================= */}
      <AnimatedGradientBackground className="py-24 lg:py-32 text-[#FAF8F5]">
        <FloatingArrow className="hidden md:block absolute top-14 left-[14%]" color="#FFCA70" size={30} />
        <FloatingArrow className="hidden md:block absolute bottom-14 right-[14%]" color="#FF705E" direction="right" size={30} />

        <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center space-y-7">
          <span className="inline-block text-xs font-mono-num uppercase tracking-[0.22em] text-[#FFCA70]">
            START YOUR JOURNEY
          </span>
          <h2 className="font-display font-extrabold text-4xl sm:text-6xl leading-[1.06] text-white">
            Ready to Make Your Skills Visible Across Pakistan?
          </h2>
          <p className="text-base text-[#DCD2F3]/85 max-w-2xl mx-auto leading-relaxed">
            Whether you craft handmade goods, provide technical trades, teach, freelance digitally, or hire local talent — HunarConnect is built for you.
          </p>
          <div className="pt-2 flex flex-wrap justify-center gap-4">
            <MagneticButton
              onClick={() => navigate('/register?role=WORKER')}
              className="group inline-flex items-center gap-2 rounded-2xl bg-[#FF705E] px-7 py-4 text-sm font-bold text-white shadow-xl shadow-[#FF705E]/25 hover:bg-[#ff5b46] transition-all min-h-[52px]"
            >
              <span>{t.common.joinAsWorker}</span>
              <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </MagneticButton>
            <MagneticButton
              onClick={() => navigate('/opportunities')}
              className="group inline-flex items-center gap-2 rounded-2xl border border-[#DCD2F3]/30 bg-[#352044]/70 px-7 py-4 text-sm font-bold text-white hover:bg-[#352044] transition-all min-h-[52px]"
            >
              <span>{t.common.exploreOpportunities}</span>
              <ArrowRight className="w-4 h-4 text-[#FFCA70] transition-transform group-hover:translate-x-1" />
            </MagneticButton>
          </div>
        </div>
      </AnimatedGradientBackground>
    </div>
  );
};
