import { useQuery } from '@tanstack/react-query';
import { CheckCircle2, ChevronLeft, ChevronRight } from 'lucide-react';
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { apiRequest, uploadFile } from '../services/apiClient';

const STEPS = [
  'Personal Details',
  'Location',
  'Skills',
  'Experience',
  'First Service',
  'Portfolio Sample',
  'Availability & Privacy',
  'Profile Complete',
];

export const OnboardingPage: React.FC = () => {
  const { user, refreshUser } = useAuth();
  const navigate = useNavigate();

  const [step, setStep] = useState(user?.workerProfile?.onboardingStep || 1);
  const [headline, setHeadline] = useState(user?.workerProfile?.headline || '');
  const [bio, setBio] = useState(user?.workerProfile?.bio || '');
  const [province, setProvince] = useState(user?.province || 'Punjab');
  const [district, setDistrict] = useState(user?.district || 'Lahore');
  const [cityVillage, setCityVillage] = useState(user?.cityVillage || '');
  const [skillName, setSkillName] = useState('');
  const [skillCatId, setSkillCatId] = useState('');
  const [yearsExp, setYearsExp] = useState(2);
  const [education, setEducation] = useState('');
  const [serviceTitle, setServiceTitle] = useState('');
  const [serviceDesc, setServiceDesc] = useState('');
  const [servicePrice, setServicePrice] = useState('1500');
  const [portfolioTitle, setPortfolioTitle] = useState('');
  const [portfolioDesc, setPortfolioDesc] = useState('');
  const [portfolioImg, setPortfolioImg] = useState<string | null>(null);
  const [workType, setWorkType] = useState<'HOME_BASED' | 'ON_SITE' | 'REMOTE' | 'HYBRID'>('HOME_BASED');
  const [availability, setAvailability] = useState<'AVAILABLE' | 'BUSY' | 'PART_TIME'>('AVAILABLE');
  const [showExactLocality, setShowExactLocality] = useState(false);
  const [womenFocusedSafe, setWomenFocusedSafe] = useState(false);
  const [saving, setSaving] = useState(false);

  const { data: categoriesData } = useQuery({
    queryKey: ['categories'],
    queryFn: () => apiRequest<{ categories: any[] }>('/api/marketplace/categories'),
  });

  const categories = categoriesData?.categories || [];
  const activeCatId = skillCatId || categories[0]?.id || '';

  const saveProgress = async (nextStep: number, redirectDashboard = false) => {
    setSaving(true);
    try {
      await apiRequest('/api/worker/profile', {
        method: 'PUT',
        body: JSON.stringify({
          headline,
          bio,
          province,
          district,
          cityVillage,
          yearsExperience: yearsExp,
          education,
          workType,
          availabilityStatus: availability,
          showExactLocality,
          womenFocusedSafe,
          onboardingStep: nextStep,
          ...(skillName && activeCatId
            ? { skills: [{ name: skillName, categoryId: activeCatId, proficiency: 'INTERMEDIATE' }] }
            : {}),
        }),
      });

      if (step === 5 && serviceTitle && serviceDesc && activeCatId) {
        await apiRequest('/api/worker/services', {
          method: 'POST',
          body: JSON.stringify({
            categoryId: activeCatId,
            title: serviceTitle,
            description: serviceDesc,
            pricingType: 'FIXED',
            priceMin: Number(servicePrice) || 1000,
            serviceLocation: `${district}, ${province}`,
            workMode: workType === 'HYBRID' ? 'ON_SITE' : workType,
          }),
        });
      }

      if (step === 6 && portfolioTitle && portfolioDesc && activeCatId) {
        await apiRequest('/api/worker/portfolio', {
          method: 'POST',
          body: JSON.stringify({
            categoryId: activeCatId,
            title: portfolioTitle,
            description: portfolioDesc,
            imageUrl: portfolioImg,
            completedOn: '2026-11',
            skillsUsed: skillName || 'Craftsmanship',
          }),
        });
      }

      await refreshUser();
      if (redirectDashboard) {
        navigate('/dashboard');
      } else {
        setStep(nextStep);
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-12 space-y-6">
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs font-semibold text-[#5A5363]">
          <span>Guided Talent Setup · Step {step} of 8</span>
          <span className="font-mono-num text-[#FF705E] font-bold">{Math.round((step / 8) * 100)}%</span>
        </div>
        <div className="w-full h-2.5 rounded-full bg-[#DCD2F3]/50 overflow-hidden">
          <div className="h-full bg-[#FF705E] transition-all" style={{ width: `${(step / 8) * 100}%` }} />
        </div>
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#24152F] pt-2">{STEPS[step - 1]}</h1>
      </div>

      <div className="rounded-3xl border border-[#24152F]/12 bg-white p-6 sm:p-8 space-y-5 shadow-sm">
        {step === 1 && (
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#211D27] mb-1">Professional Headline</label>
              <input
                value={headline}
                onChange={(e) => setHeadline(e.target.value)}
                placeholder="e.g., Ladies Tailor & Phulkari Embroidery Artisan"
                className="w-full rounded-xl border border-[#24152F]/15 bg-[#FAF8F5] px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#211D27] mb-1">Short Introduction / Bio</label>
              <textarea
                rows={4}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Tell clients about your craft, quality standards, and how you work..."
                className="w-full rounded-xl border border-[#24152F]/15 bg-[#FAF8F5] px-3.5 py-2.5 text-sm"
              />
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold mb-1">Province</label>
              <input value={province} onChange={(e) => setProvince(e.target.value)} className="w-full rounded-xl border border-[#24152F]/15 bg-[#FAF8F5] px-3.5 py-2.5 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">District</label>
              <input value={district} onChange={(e) => setDistrict(e.target.value)} className="w-full rounded-xl border border-[#24152F]/15 bg-[#FAF8F5] px-3.5 py-2.5 text-sm" />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold mb-1">City / Town / Area</label>
              <input value={cityVillage} onChange={(e) => setCityVillage(e.target.value)} className="w-full rounded-xl border border-[#24152F]/15 bg-[#FAF8F5] px-3.5 py-2.5 text-sm" />
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold mb-1">Primary Skill Universe</label>
              <select value={activeCatId} onChange={(e) => setSkillCatId(e.target.value)} className="w-full rounded-xl border border-[#24152F]/15 bg-[#FAF8F5] px-3.5 py-2.5 text-sm">
                {categories.map((c) => <option key={c.id} value={c.id}>{c.nameEn}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Your Main Practical Skill</label>
              <input value={skillName} onChange={(e) => setSkillName(e.target.value)} placeholder="e.g., Bridal Stitching, Solar Inverter Wiring, React UI" className="w-full rounded-xl border border-[#24152F]/15 bg-[#FAF8F5] px-3.5 py-2.5 text-sm" />
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold mb-1">Years of Practical Experience</label>
              <input type="number" min={0} max={60} value={yearsExp} onChange={(e) => setYearsExp(Number(e.target.value))} className="w-full rounded-xl border border-[#24152F]/15 bg-[#FAF8F5] px-3.5 py-2.5 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Education or Trade Training</label>
              <input value={education} onChange={(e) => setEducation(e.target.value)} placeholder="e.g., TEVTA Trade Certificate / Self-taught Artisan" className="w-full rounded-xl border border-[#24152F]/15 bg-[#FAF8F5] px-3.5 py-2.5 text-sm" />
            </div>
          </div>
        )}

        {step === 5 && (
          <div className="space-y-4">
            <p className="text-xs text-[#5A5363]">Add your first service listing so local clients can request quotes (you can skip or add more later).</p>
            <input value={serviceTitle} onChange={(e) => setServiceTitle(e.target.value)} placeholder="Service Title" className="w-full rounded-xl border border-[#24152F]/15 bg-[#FAF8F5] px-3.5 py-2.5 text-sm" />
            <textarea rows={3} value={serviceDesc} onChange={(e) => setServiceDesc(e.target.value)} placeholder="Describe what is included..." className="w-full rounded-xl border border-[#24152F]/15 bg-[#FAF8F5] px-3.5 py-2.5 text-sm" />
            <input type="number" value={servicePrice} onChange={(e) => setServicePrice(e.target.value)} placeholder="Starting Price (PKR)" className="w-full rounded-xl border border-[#24152F]/15 bg-[#FAF8F5] px-3.5 py-2.5 text-sm" />
          </div>
        )}

        {step === 6 && (
          <div className="space-y-4">
            <p className="text-xs text-[#5A5363]">Upload a photo of your real work (max 2MB).</p>
            <input value={portfolioTitle} onChange={(e) => setPortfolioTitle(e.target.value)} placeholder="Sample Work Title" className="w-full rounded-xl border border-[#24152F]/15 bg-[#FAF8F5] px-3.5 py-2.5 text-sm" />
            <textarea rows={2} value={portfolioDesc} onChange={(e) => setPortfolioDesc(e.target.value)} placeholder="Brief note about materials or time taken" className="w-full rounded-xl border border-[#24152F]/15 bg-[#FAF8F5] px-3.5 py-2.5 text-sm" />
            <input
              type="file"
              accept=".jpg,.jpeg,.png,.webp"
              onChange={async (e) => {
                const file = e.target.files?.[0];
                if (file) {
                  const res = await uploadFile(file);
                  setPortfolioImg(res.url);
                }
              }}
              className="text-xs"
            />
          </div>
        )}

        {step === 7 && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold mb-1">Preferred Work Style</label>
                <select value={workType} onChange={(e) => setWorkType(e.target.value as any)} className="w-full rounded-xl border border-[#24152F]/15 bg-[#FAF8F5] px-3.5 py-2.5 text-sm">
                  <option value="HOME_BASED">Home-Based</option>
                  <option value="ON_SITE">On-Site / Workshop</option>
                  <option value="REMOTE">Remote / Online</option>
                  <option value="HYBRID">Hybrid</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Current Availability</label>
                <select value={availability} onChange={(e) => setAvailability(e.target.value as any)} className="w-full rounded-xl border border-[#24152F]/15 bg-[#FAF8F5] px-3.5 py-2.5 text-sm">
                  <option value="AVAILABLE">Available</option>
                  <option value="PART_TIME">Part-Time</option>
                  <option value="BUSY">Currently Busy</option>
                </select>
              </div>
            </div>
            <label className="flex items-center gap-2 text-xs">
              <input type="checkbox" checked={showExactLocality} onChange={(e) => setShowExactLocality(e.target.checked)} />
              <span>Show my exact neighborhood publicly (unchecked displays district only)</span>
            </label>
            <label className="flex items-center gap-2 text-xs">
              <input type="checkbox" checked={womenFocusedSafe} onChange={(e) => setWomenFocusedSafe(e.target.checked)} />
              <span>Highlight under Women Artisans & Privacy-Safe Discovery</span>
            </label>
          </div>
        )}

        {step === 8 && (
          <div className="py-6 text-center space-y-3">
            <CheckCircle2 className="w-12 h-12 text-[#A9DCC9] mx-auto" />
            <h2 className="font-display text-xl font-bold text-[#24152F]">Your Skill Profile Is Ready</h2>
            <p className="text-sm text-[#5A5363] max-w-md mx-auto">
              Manage your services, upload portfolio samples, apply for opportunities, or request verification from your Workspace Dashboard.
            </p>
          </div>
        )}

        <div className="pt-4 border-t border-[#24152F]/10 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            disabled={step <= 1}
            onClick={() => setStep((s) => Math.max(1, s - 1))}
            className="inline-flex items-center gap-1 rounded-xl border border-[#24152F]/15 px-4 py-2.5 text-xs font-semibold disabled:opacity-40"
          >
            <ChevronLeft className="w-4 h-4" />
            Back
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => saveProgress(step, true)}
              disabled={saving}
              className="rounded-xl border border-[#24152F]/15 px-4 py-2.5 text-xs font-semibold text-[#5A5363]"
            >
              Save & Continue Later
            </button>

            {step < 8 ? (
              <button
                type="button"
                onClick={() => saveProgress(step + 1, false)}
                disabled={saving}
                className="inline-flex items-center gap-1 rounded-xl bg-[#24152F] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#352044]"
              >
                <span>{saving ? 'Saving...' : 'Save & Next'}</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => saveProgress(8, true)}
                className="rounded-xl bg-[#FF705E] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#ff5a45]"
              >
                Go to Dashboard
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
