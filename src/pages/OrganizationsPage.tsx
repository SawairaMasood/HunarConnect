import { ArrowUpRight, Briefcase, Building2, CheckCircle2, GraduationCap, ShieldCheck, Users } from 'lucide-react';
import React from 'react';
import { Link } from 'react-router-dom';
import { AnimatedGradientBackground, FloatingArrow, RevealOnScroll } from '../components/motion/MotionPrimitives';
import { useAuth } from '../contexts/AuthContext';

export const OrganizationsPage: React.FC = () => {
  const { user } = useAuth();

  return (
    <div>
      <AnimatedGradientBackground className="pt-32 pb-20 text-[#FAF8F5]">
        <FloatingArrow className="hidden md:block absolute top-32 right-[10%]" color="#FF705E" size={30} />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-6">
            <span className="inline-flex items-center gap-2 text-xs font-mono-num uppercase tracking-[0.2em] text-[#FFCA70]">
              <Building2 className="w-4 h-4" /> FOR ORGANIZATIONS & EMPLOYERS
            </span>
            <h1 className="font-display font-extrabold text-4xl sm:text-6xl leading-[1.05] text-white">
              Connect With Skilled Talent Across Every District.
            </h1>
            <p className="text-base text-[#DCD2F3]/85 max-w-2xl leading-relaxed">
              Whether you are an NGO running livelihood cohorts, a vocational training institute, a local enterprise, or an employer — publish verified jobs, apprenticeships, grants, and workshops directly on HunarConnect.
            </p>
            <div className="flex flex-wrap gap-4 pt-2">
              <Link
                to={user?.role === 'PROVIDER' || user?.role === 'ADMIN' ? '/opportunities' : '/register?role=PROVIDER'}
                data-cursor="cta"
                className="inline-flex items-center gap-2 rounded-2xl bg-[#FF705E] px-6 py-4 text-sm font-bold text-white hover:bg-[#ff5a45] transition-colors"
              >
                <span>{user?.role === 'PROVIDER' || user?.role === 'ADMIN' ? 'Manage & Publish Opportunities' : 'Register as Organization Partner'}</span>
                <ArrowUpRight className="w-4 h-4" />
              </Link>
              <Link
                to="/talent"
                className="inline-flex items-center gap-2 rounded-2xl border border-[#DCD2F3]/30 bg-[#352044]/60 px-6 py-4 text-sm font-bold text-white hover:bg-[#352044] transition-colors"
              >
                Browse Talent Directory
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5 rounded-3xl border border-[#DCD2F3]/18 bg-[#352044]/70 p-7 space-y-4">
            <div className="text-xs font-mono-num uppercase tracking-wider text-[#A9DCC9]">
              PARTNER CAPABILITIES
            </div>
            {[
              'Publish transparent jobs, freelance contracts, and batch craft orders',
              'Host apprenticeships, internships, scholarships, and skill grants',
              'Review applicant cover notes & uploaded work samples in one pipeline',
              'Shortlist, accept, or message candidates inside safe platform threads',
            ].map((point) => (
              <div key={point} className="flex items-start gap-3 text-sm text-[#FAF8F5]">
                <CheckCircle2 className="w-4 h-4 text-[#FFCA70] shrink-0 mt-1" />
                <span>{point}</span>
              </div>
            ))}
          </div>
        </div>
      </AnimatedGradientBackground>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 space-y-12">
        <RevealOnScroll className="max-w-2xl space-y-2">
          <span className="text-xs font-mono-num uppercase tracking-[0.2em] text-[#FF705E] font-semibold">
            PARTNERSHIP MODELS
          </span>
          <h2 className="font-display font-extrabold text-3xl sm:text-4xl text-[#24152F]">
            Built for Institutions, Employers & Local Initiatives.
          </h2>
        </RevealOnScroll>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              icon: Briefcase,
              title: 'Employers & Local Businesses',
              desc: 'Discover tradespeople, technicians, tailors, and digital freelancers by district or publish structured job openings.',
              cta: 'Register as Employer / Customer',
              to: '/register?role=CUSTOMER',
            },
            {
              icon: Users,
              title: 'NGOs & Livelihood Programs',
              desc: 'List women-focused home production batches, micro-enterprise grants, and regional craft linkages.',
              cta: 'Register as Opportunity Provider',
              to: '/register?role=PROVIDER',
            },
            {
              icon: GraduationCap,
              title: 'Vocational & Training Institutes',
              desc: 'Coordinate free, stipend-supported, or subsidized training cohorts across rural and urban districts.',
              cta: 'Contact Training Coordination',
              to: '/contact',
            },
          ].map((card) => {
            const Icon = card.icon;
            return (
              <div key={card.title} className="rounded-3xl border border-[#24152F]/10 bg-white p-7 flex flex-col justify-between space-y-6">
                <div className="space-y-3">
                  <div className="w-11 h-11 rounded-2xl bg-[#DCD2F3]/45 text-[#24152F] flex items-center justify-center">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="font-display font-bold text-xl text-[#24152F]">{card.title}</h3>
                  <p className="text-sm text-[#5A5363] leading-relaxed">{card.desc}</p>
                </div>
                <Link
                  to={card.to}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-[#FF705E] hover:underline"
                >
                  {card.cta} <ArrowUpRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            );
          })}
        </div>

        <div className="rounded-3xl border border-[#24152F]/10 bg-[#A9DCC9]/20 p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex items-start gap-4 max-w-2xl">
            <ShieldCheck className="w-7 h-7 text-[#24152F] shrink-0 mt-1" />
            <div>
              <h3 className="font-display font-bold text-lg text-[#24152F]">Transparent Moderation & Trust</h3>
              <p className="text-sm text-[#5A5363] mt-1">
                All organization listings include clear eligibility criteria, deadlines, and compensation terms, subject to platform moderation and community reporting.
              </p>
            </div>
          </div>
          <Link to="/contact" className="rounded-xl bg-[#24152F] px-5 py-3 text-xs font-bold text-white whitespace-nowrap">
            Contact Partnerships
          </Link>
        </div>
      </section>
    </div>
  );
};
