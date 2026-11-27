import { ArrowUpRight, Compass, Globe, Mail, MapPin, Shield, WifiOff } from 'lucide-react';
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatedGradientBackground } from '../components/motion/MotionPrimitives';
import { apiRequest } from '../services/apiClient';

export const AboutPage: React.FC = () => (
  <div>
    <AnimatedGradientBackground className="pt-32 pb-20 text-[#FAF8F5]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-7 space-y-5">
          <span className="inline-flex items-center gap-2 text-xs font-mono-num uppercase tracking-[0.2em] text-[#FFCA70]">
            <Compass className="w-4 h-4" /> MISSION & ARCHITECTURE
          </span>
          <h1 className="font-display font-extrabold text-4xl sm:text-5xl text-white leading-tight">
            Talent Has No Boundaries. Every Skill Deserves Visibility.
          </h1>
          <p className="text-base text-[#DCD2F3]/85 leading-relaxed">
            Across Pakistan, millions of artisans, technicians, home-based makers, farmers, tutors, and digital freelancers build real value every day — often relying solely on informal word-of-mouth. HunarConnect replaces invisibility with accessible, bilingual, low-bandwidth digital infrastructure.
          </p>
        </div>

        <div className="lg:col-span-5 rounded-3xl border border-[#DCD2F3]/20 bg-[#352044]/70 p-8 space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-[#FF705E]/20 text-[#FFCA70] flex items-center justify-center">
            <Globe className="w-6 h-6" />
          </div>
          <h2 className="font-display font-bold text-xl text-white">Nationwide Inclusive Design</h2>
          <p className="text-sm text-[#DCD2F3]/80 leading-relaxed">
            Engineered in English and Urdu RTL with privacy controls for home-based women workers, verifiable skill portfolios, and transparent connections to employers and training institutes.
          </p>
        </div>
      </div>
    </AnimatedGradientBackground>

    <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16 grid grid-cols-1 md:grid-cols-3 gap-6">
      {[
        {
          title: 'Zero Fake Profiles',
          body: 'HunarConnect never displays fabricated people, artificial reviews, or simulated statistics. Every profile belongs to a real registered member.',
        },
        {
          title: 'Privacy by Choice',
          body: 'Workers decide whether their exact neighborhood or phone number is visible, while keeping direct communication safe inside the platform.',
        },
        {
          title: 'Built for Growth',
          body: 'From local service bookings to vocational workshops and hybrid AI assistance, every workflow strengthens long-term livelihoods.',
        },
      ].map((card) => (
        <div key={card.title} className="rounded-3xl border border-[#24152F]/10 bg-white p-7 space-y-2.5">
          <h3 className="font-display font-bold text-lg text-[#24152F]">{card.title}</h3>
          <p className="text-sm text-[#5A5363] leading-relaxed">{card.body}</p>
        </div>
      ))}
    </section>
  </div>
);

export const ContactPage: React.FC = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      const res = await apiRequest<{ message: string }>('/api/contact', {
        method: 'POST',
        body: JSON.stringify({ name, email, phone, subject, message }),
      });
      setSent(res.message);
      setName('');
      setEmail('');
      setPhone('');
      setSubject('');
      setMessage('');
    } catch (err) {
      setError((err as Error).message);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12 grid grid-cols-1 md:grid-cols-12 gap-8">
      <div className="md:col-span-5 space-y-4">
        <span className="text-xs font-mono-num uppercase tracking-[0.2em] text-[#FF705E] font-semibold">
          GET IN TOUCH
        </span>
        <h1 className="font-display text-3xl font-extrabold text-[#24152F]">Contact HunarConnect</h1>
        <p className="text-sm text-[#5A5363] leading-relaxed">
          Reach out for NGO partnerships, district vocational centers, community verification coordination, or technical support.
        </p>
        <div className="space-y-3 text-xs text-[#211D27] pt-2">
          <div className="flex items-center gap-2.5">
            <MapPin className="w-4 h-4 text-[#FF705E]" /> Serving communities across Pakistan
          </div>
          <div className="flex items-center gap-2.5">
            <Mail className="w-4 h-4 text-[#352044]" /> Inquiries submitted here go directly to the HunarConnect team
          </div>
        </div>
        <div className="pt-4">
          <Link to="/organizations" className="inline-flex items-center gap-1 text-xs font-bold text-[#FF705E] hover:underline">
            Explore Organization Partnerships <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="md:col-span-7 rounded-3xl border border-[#24152F]/10 bg-white p-6 sm:p-8 space-y-4 shadow-sm">
        <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Your Name" className="w-full rounded-xl border border-[#24152F]/15 bg-[#FAF8F5] px-3.5 py-2.5 text-sm" />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email Address" className="rounded-xl border border-[#24152F]/15 bg-[#FAF8F5] px-3.5 py-2.5 text-sm" />
          <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Phone (optional)" className="rounded-xl border border-[#24152F]/15 bg-[#FAF8F5] px-3.5 py-2.5 text-sm" />
        </div>
        <input required value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="Subject" className="w-full rounded-xl border border-[#24152F]/15 bg-[#FAF8F5] px-3.5 py-2.5 text-sm" />
        <textarea required minLength={10} rows={4} value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Your message..." className="w-full rounded-xl border border-[#24152F]/15 bg-[#FAF8F5] px-3.5 py-2.5 text-sm" />
        {sent && <p className="text-xs font-semibold text-[#24152F]">{sent}</p>}
        {error && <p className="text-xs text-[#FF705E]">{error}</p>}
        <button type="submit" className="rounded-xl bg-[#24152F] px-6 py-3 text-xs font-bold text-white hover:bg-[#352044] min-h-[44px]">
          Send Message
        </button>
      </form>
    </div>
  );
};

export const LegalPage: React.FC<{ section: 'privacy' | 'terms' | 'safety' | 'community' }> = ({ section }) => {
  const content: Record<string, { title: string; points: string[] }> = {
    privacy: {
      title: 'Privacy Policy',
      points: [
        'We collect only information necessary to build your skill profile, connect you with service requests, and process applications.',
        'Members control whether their exact locality or direct phone number is visible to others.',
        'Uploaded verification documents are accessible only to authorized administrators for review.',
        'Sensitive credentials are never stored in browser localStorage.',
      ],
    },
    terms: {
      title: 'Terms of Service',
      points: [
        'Users must provide truthful information regarding their practical skills, experience, and offered opportunities.',
        'HunarConnect facilitates direct community connections and does not act as an unauthorized broker or withhold worker wages.',
        'Accounts engaging in fraud, misrepresentation, or harassment may be suspended by administrators.',
      ],
    },
    safety: {
      title: 'Safety Guidelines',
      points: [
        'Use in-platform messaging before sharing personal home addresses or private phone numbers.',
        'Agree on service scope, timeline, and pricing clearly before starting work.',
        'For on-site visits, meet in well-lit public areas or bring a family member when appropriate.',
        'Report any suspicious profile, payment scam, or inappropriate behavior immediately using the Report button.',
      ],
    },
    community: {
      title: 'Community Guidelines',
      points: [
        'Treat every artisan, worker, customer, and learner with dignity and fairness.',
        'Leave honest, constructive reviews based only on real completed services.',
        'Opportunity providers must state eligibility, compensation, and deadlines transparently.',
      ],
    },
  };

  const doc = content[section];
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12">
      <div className="rounded-3xl border border-[#24152F]/10 bg-white p-7 sm:p-9 space-y-5 shadow-sm">
        <div className="flex items-center gap-2.5 text-[#24152F]">
          <Shield className="w-5 h-5 text-[#FF705E]" />
          <h1 className="font-display text-2xl font-extrabold">{doc.title}</h1>
        </div>
        <ul className="space-y-3 text-sm text-[#5A5363] list-disc pl-5 leading-relaxed">
          {doc.points.map((p, i) => <li key={i}>{p}</li>)}
        </ul>
      </div>
    </div>
  );
};

export const OfflineFallbackPage: React.FC = () => (
  <div className="max-w-lg mx-auto px-4 py-16 text-center space-y-4">
    <WifiOff className="w-10 h-10 text-[#FF705E] mx-auto" />
    <h1 className="font-display text-2xl font-extrabold text-[#24152F]">You Are Currently Offline</h1>
    <p className="text-sm text-[#5A5363]">
      Previously visited pages and cached training resources remain readable. Reconnect to mobile data or Wi-Fi to submit new applications or messages.
    </p>
    <Link to="/" className="inline-block rounded-xl bg-[#24152F] px-6 py-3 text-xs font-bold text-white">
      Return Home
    </Link>
  </div>
);
