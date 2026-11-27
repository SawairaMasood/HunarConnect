import { useQuery } from '@tanstack/react-query';
import {
  AlertCircle,
  BookOpen,
  Briefcase,
  Cpu,
  FileText,
  Languages,
  Sparkles,
  UserCheck,
  Wrench,
} from 'lucide-react';
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../contexts/LanguageContext';
import { apiRequest } from '../services/apiClient';
import { hunarAiService, type AiResponse } from '../services/aiService';

type ToolId =
  | 'profile'
  | 'translate'
  | 'skills'
  | 'service'
  | 'matching'
  | 'application'
  | 'literacy';

export const AiAssistantPage: React.FC = () => {
  const { lang } = useLanguage();
  const status = hunarAiService.getStatus();

  const [activeTool, setActiveTool] = useState<ToolId>('profile');
  const [rawNotes, setRawNotes] = useState('');
  const [translateText, setTranslateText] = useState('');
  const [translateMode, setTranslateMode] = useState<'translate' | 'simplify'>('translate');
  const [skillAnswers, setSkillAnswers] = useState('');
  const [serviceTitle, setServiceTitle] = useState('');
  const [serviceNotes, setServiceNotes] = useState('');
  const [literacyTopic, setLiteracyTopic] = useState<'account' | 'portfolio' | 'finding-work' | 'applying' | 'online-safety'>('account');
  const [selectedOppId, setSelectedOppId] = useState('');
  const [aiResult, setAiResult] = useState<AiResponse<any> | null>(null);
  const [running, setRunning] = useState(false);

  const { data: oppsData } = useQuery({
    queryKey: ['ai-real-opps'],
    queryFn: () => apiRequest<{ items: any[] }>('/api/opportunities?limit=10'),
  });

  const realOpps = oppsData?.items || [];

  const runTool = async (e: React.FormEvent) => {
    e.preventDefault();
    setRunning(true);
    try {
      let res: AiResponse<any>;
      if (activeTool === 'profile') {
        res = await hunarAiService.generateProfessionalProfile({
          rawNotes,
          language: lang,
          district: 'Pakistan',
        });
      } else if (activeTool === 'translate') {
        res = await hunarAiService.translateAndSimplify({
          text: translateText,
          targetLanguage: lang === 'en' ? 'ur' : 'en',
          mode: translateMode,
        });
      } else if (activeTool === 'skills') {
        res = await hunarAiService.discoverSkills({ answers: skillAnswers, language: lang });
      } else if (activeTool === 'service') {
        res = await hunarAiService.generateServiceDescription({
          serviceTitle,
          notes: serviceNotes,
          language: lang,
        });
      } else if (activeTool === 'matching') {
        res = await hunarAiService.matchOpportunities({
          workerSkills: [rawNotes || 'Practical Craftsmanship'],
          district: 'Pakistan',
          workType: 'HOME_BASED',
          experienceYears: 2,
          opportunities: realOpps,
        });
      } else if (activeTool === 'application') {
        const opp = realOpps.find((o) => o.id === selectedOppId) || realOpps[0];
        res = await hunarAiService.assistApplication({
          opportunityTitle: opp?.title || 'Draft Opportunity Note',
          eligibility: opp?.eligibility || '',
          workerBio: rawNotes,
          language: lang,
        });
      } else {
        res = await hunarAiService.digitalLiteracyGuide({
          topic: literacyTopic,
          language: lang,
        });
      }
      setAiResult(res);
    } finally {
      setRunning(false);
    }
  };

  const tools: Array<{ id: ToolId; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { id: 'profile', label: 'A. Profile Generator', icon: UserCheck },
    { id: 'translate', label: 'B. Urdu–English Assistant', icon: Languages },
    { id: 'skills', label: 'C. Skill Discovery', icon: Sparkles },
    { id: 'service', label: 'D. Service Description', icon: Wrench },
    { id: 'matching', label: 'E. Opportunity Matching', icon: Briefcase },
    { id: 'application', label: 'F. Application Assistant', icon: FileText },
    { id: 'literacy', label: 'G. Digital Literacy Guide', icon: BookOpen },
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-6">
      {/* Header */}
      <div className="rounded-3xl bg-[#24152F] text-[#FAF8F5] p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6 border border-[#DCD2F3]/15">
        <div>
          <div className="text-xs font-mono-num uppercase tracking-[0.2em] font-semibold text-[#FFCA70]">
            HYBRID AI WORKBENCH · FIREBASE AI LOGIC READY
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-white mt-2">
            HunarConnect AI — Digital Growth Assistant
          </h1>
          <p className="text-sm text-[#DCD2F3]/85 mt-1.5 max-w-2xl">
            Helps skilled members build honest bilingual profiles, translate Urdu and English, and draft applications without inventing credentials.
          </p>
        </div>

        <div className="rounded-2xl border border-[#DCD2F3]/20 bg-[#352044]/75 p-4 text-xs space-y-1.5 min-w-[270px]">
          <div className="flex items-center gap-1.5 font-bold text-white">
            <Cpu className="w-4 h-4 text-[#FF705E]" />
            <span>{status.providerLabel}</span>
          </div>
          <div className="text-[#DCD2F3]/80 font-mono-num">
            Connectivity: {status.online ? 'Online' : 'Offline'} · On-Device Nano:{' '}
            {status.onDeviceSupported ? 'Supported' : 'Not detected'}
          </div>
          <div className="text-[#FFCA70] font-semibold">
            Inference Path: {status.recommendedPath === 'unconfigured' ? 'Integration Pending' : status.recommendedPath}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Tool Selector */}
        <aside className="lg:col-span-4 space-y-2">
          {tools.map((tItem) => {
            const Icon = tItem.icon;
            const active = activeTool === tItem.id;
            return (
              <button
                key={tItem.id}
                type="button"
                onClick={() => {
                  setActiveTool(tItem.id);
                  setAiResult(null);
                }}
                className={`w-full flex items-center gap-3 rounded-2xl border px-4 py-3.5 text-left text-sm font-semibold transition-colors ${
                  active
                    ? 'border-[#24152F] bg-[#24152F] text-white shadow-md'
                    : 'border-[#24152F]/10 bg-white text-[#211D27] hover:bg-[#DCD2F3]/20'
                }`}
              >
                <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-[#FF705E]' : 'text-[#352044]'}`} />
                <span>{tItem.label}</span>
              </button>
            );
          })}
        </aside>

        {/* Active AI Workbench */}
        <section className="lg:col-span-8 rounded-3xl border border-[#24152F]/10 bg-white p-6 sm:p-8 space-y-5">
          <form onSubmit={runTool} className="space-y-4">
            {activeTool === 'profile' && (
              <>
                <h2 className="font-display text-lg font-bold text-[#24152F]">AI Professional Profile Generator</h2>
                <p className="text-xs text-[#5A5363]">
                  Write a few lines in Urdu or English about your craft or experience. Never fabricates degrees or unverified credentials.
                </p>
                <textarea
                  required
                  rows={4}
                  value={rawNotes}
                  onChange={(e) => setRawNotes(e.target.value)}
                  placeholder="Describe the practical work you do, years of experience, and preferred district..."
                  className="w-full rounded-xl border border-[#24152F]/15 bg-[#FAF8F5] px-3.5 py-2.5 text-sm"
                />
              </>
            )}

            {activeTool === 'translate' && (
              <>
                <h2 className="font-display text-lg font-bold text-[#24152F]">Urdu–English Language Assistant</h2>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setTranslateMode('translate')}
                    className={`px-3.5 py-2 rounded-xl text-xs font-bold border ${
                      translateMode === 'translate' ? 'bg-[#24152F] text-white border-[#24152F]' : 'border-[#24152F]/15'
                    }`}
                  >
                    Translate Urdu ↔ English
                  </button>
                  <button
                    type="button"
                    onClick={() => setTranslateMode('simplify')}
                    className={`px-3.5 py-2 rounded-xl text-xs font-bold border ${
                      translateMode === 'simplify' ? 'bg-[#24152F] text-white border-[#24152F]' : 'border-[#24152F]/15'
                    }`}
                  >
                    Simplify Opportunity Requirements
                  </button>
                </div>
                <textarea
                  required
                  rows={4}
                  value={translateText}
                  onChange={(e) => setTranslateText(e.target.value)}
                  placeholder="Paste profile text, service description, or opportunity requirements..."
                  className="w-full rounded-xl border border-[#24152F]/15 bg-[#FAF8F5] px-3.5 py-2.5 text-sm"
                />
              </>
            )}

            {activeTool === 'skills' && (
              <>
                <h2 className="font-display text-lg font-bold text-[#24152F]">AI Skill Discovery</h2>
                <p className="text-xs text-[#5A5363]">
                  Describe daily crafts, repairs, services, or digital tasks you perform. Suggestions never claim formal certification.
                </p>
                <textarea
                  required
                  rows={4}
                  value={skillAnswers}
                  onChange={(e) => setSkillAnswers(e.target.value)}
                  placeholder="Example: I repair household wiring, solar inverters, and water pumps..."
                  className="w-full rounded-xl border border-[#24152F]/15 bg-[#FAF8F5] px-3.5 py-2.5 text-sm"
                />
              </>
            )}

            {activeTool === 'service' && (
              <>
                <h2 className="font-display text-lg font-bold text-[#24152F]">AI Service Description Generator</h2>
                <input
                  required
                  value={serviceTitle}
                  onChange={(e) => setServiceTitle(e.target.value)}
                  placeholder="Service Title (e.g., Custom Ladies Stitching)"
                  className="w-full rounded-xl border border-[#24152F]/15 bg-[#FAF8F5] px-3.5 py-2.5 text-sm"
                />
                <textarea
                  required
                  rows={3}
                  value={serviceNotes}
                  onChange={(e) => setServiceNotes(e.target.value)}
                  placeholder="Key details: delivery days, materials, pricing..."
                  className="w-full rounded-xl border border-[#24152F]/15 bg-[#FAF8F5] px-3.5 py-2.5 text-sm"
                />
              </>
            )}

            {activeTool === 'matching' && (
              <>
                <h2 className="font-display text-lg font-bold text-[#24152F]">AI Opportunity Matching</h2>
                <p className="text-xs text-[#5A5363]">
                  Matches your skills against the {realOpps.length} live open opportunity listings currently in HunarConnect.
                </p>
                <input
                  required
                  value={rawNotes}
                  onChange={(e) => setRawNotes(e.target.value)}
                  placeholder="Your main skills (e.g., Embroidery, Solar Installation, Urdu Typing)"
                  className="w-full rounded-xl border border-[#24152F]/15 bg-[#FAF8F5] px-3.5 py-2.5 text-sm"
                />
              </>
            )}

            {activeTool === 'application' && (
              <>
                <h2 className="font-display text-lg font-bold text-[#24152F]">AI Application Assistant</h2>
                <p className="text-xs text-[#5A5363]">
                  Helps summarize eligibility and draft an honest application note for your review.
                </p>
                {realOpps.length > 0 ? (
                  <select
                    value={selectedOppId || realOpps[0]?.id || ''}
                    onChange={(e) => setSelectedOppId(e.target.value)}
                    className="w-full rounded-xl border border-[#24152F]/15 bg-[#FAF8F5] px-3.5 py-2.5 text-sm"
                  >
                    {realOpps.map((o) => (
                      <option key={o.id} value={o.id}>{o.title}</option>
                    ))}
                  </select>
                ) : (
                  <div className="rounded-xl border border-[#24152F]/10 bg-[#FAF8F5] px-3.5 py-2.5 text-xs text-[#5A5363]">
                    No verified opportunities posted yet — drafting against a general application template.
                  </div>
                )}
                <textarea
                  required
                  rows={3}
                  value={rawNotes}
                  onChange={(e) => setRawNotes(e.target.value)}
                  placeholder="Briefly describe your practical experience..."
                  className="w-full rounded-xl border border-[#24152F]/15 bg-[#FAF8F5] px-3.5 py-2.5 text-sm"
                />
              </>
            )}

            {activeTool === 'literacy' && (
              <>
                <h2 className="font-display text-lg font-bold text-[#24152F]">AI Digital Literacy Assistant</h2>
                <select
                  value={literacyTopic}
                  onChange={(e) => setLiteracyTopic(e.target.value as any)}
                  className="w-full rounded-xl border border-[#24152F]/15 bg-[#FAF8F5] px-3.5 py-2.5 text-sm"
                >
                  <option value="account">How to create and protect an account</option>
                  <option value="portfolio">How to take clear portfolio photos</option>
                  <option value="finding-work">How to find local & remote work safely</option>
                  <option value="applying">How to apply for opportunities step-by-step</option>
                  <option value="online-safety">Staying safe online & protecting privacy</option>
                </select>
              </>
            )}

            <button
              type="submit"
              disabled={running}
              className="inline-flex items-center gap-2 rounded-xl bg-[#FF705E] px-5 py-3 text-xs font-bold text-white hover:bg-[#ff5a45] min-h-[44px]"
            >
              <Sparkles className="w-4 h-4" />
              {running ? 'Checking Firebase AI Logic...' : 'Run with Firebase AI Logic'}
            </button>
          </form>

          {/* Honest Integration-Pending / Error / Result Panel */}
          {aiResult && (
            <div className="rounded-2xl border border-[#FFCA70] bg-[#FAF8F5] p-5 space-y-3">
              <div className="flex items-start gap-2.5">
                <AlertCircle className="w-5 h-5 text-[#FF705E] shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <div className="text-sm font-bold text-[#24152F]">
                    {aiResult.status === 'INTEGRATION_PENDING'
                      ? 'Firebase AI Logic Integration Pending'
                      : aiResult.status}
                  </div>
                  <p className="text-xs text-[#211D27] leading-relaxed">{aiResult.message}</p>
                </div>
              </div>
              {aiResult.setupInstructions && (
                <ul className="text-xs text-[#5A5363] space-y-1 pl-7 list-disc">
                  {aiResult.setupInstructions.map((line, i) => (
                    <li key={i}>{line}</li>
                  ))}
                </ul>
              )}
              <div className="pt-2 border-t border-[#24152F]/10 flex flex-wrap gap-4 text-xs">
                <Link to="/dashboard" className="font-bold text-[#24152F] underline">
                  Edit Profile Manually in Dashboard →
                </Link>
                <Link to="/opportunities" className="font-bold text-[#FF705E] underline">
                  Browse Open Opportunities →
                </Link>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
