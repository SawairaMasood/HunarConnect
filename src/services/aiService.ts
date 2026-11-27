export type InferencePath = 'on-device' | 'cloud' | 'unconfigured';

export interface AiAvailabilityStatus {
  configured: boolean;
  online: boolean;
  onDeviceSupported: boolean;
  recommendedPath: InferencePath;
  providerLabel: string;
  missingConfigKeys: string[];
}

export interface AiResponse<T> {
  status: 'SUCCESS' | 'INTEGRATION_PENDING' | 'OFFLINE' | 'ERROR';
  inferencePath: InferencePath;
  data?: T;
  message: string;
  setupInstructions?: string[];
}

export interface GeneratedProfileDraft {
  headline: string;
  bio: string;
  skills: string[];
  serviceDescription: string;
  portfolioIntro: string;
}

export interface OpportunityMatchInput {
  workerSkills: string[];
  district: string;
  workType: string;
  experienceYears: number;
  opportunities: Array<{
    id: string;
    title: string;
    district: string;
    workMode: string;
    skillsRequired: string;
    eligibility: string;
  }>;
}

export function getFirebaseAiConfigStatus(): AiAvailabilityStatus {
  const apiKey = import.meta.env.VITE_FIREBASE_API_KEY;
  const projectId = import.meta.env.VITE_FIREBASE_PROJECT_ID;
  const appId = import.meta.env.VITE_FIREBASE_APP_ID;
  const aiEnabled = import.meta.env.VITE_FIREBASE_AI_ENABLED === 'true';

  const missingConfigKeys: string[] = [];
  if (!apiKey) missingConfigKeys.push('VITE_FIREBASE_API_KEY');
  if (!projectId) missingConfigKeys.push('VITE_FIREBASE_PROJECT_ID');
  if (!appId) missingConfigKeys.push('VITE_FIREBASE_APP_ID');
  if (!aiEnabled) missingConfigKeys.push('VITE_FIREBASE_AI_ENABLED=true');

  const online = typeof navigator !== 'undefined' ? navigator.onLine : true;
  const hasBrowserAi =
    typeof window !== 'undefined' &&
    Boolean((window as unknown as { ai?: { languageModel?: unknown } }).ai?.languageModel);

  const configured = missingConfigKeys.length === 0;
  const recommendedPath: InferencePath = !configured
    ? 'unconfigured'
    : hasBrowserAi
    ? 'on-device'
    : 'cloud';

  return {
    configured,
    online,
    onDeviceSupported: hasBrowserAi,
    recommendedPath,
    providerLabel: configured
      ? 'Firebase AI Logic (Hybrid: On-Device + Cloud)'
      : 'Firebase AI Logic (Integration Pending)',
    missingConfigKeys,
  };
}

function buildPendingResponse<T>(featureName: string): AiResponse<T> {
  const status = getFirebaseAiConfigStatus();
  if (!status.online && !status.onDeviceSupported) {
    return {
      status: 'OFFLINE',
      inferencePath: 'unconfigured',
      message: `${featureName} requires an internet connection or a browser supporting on-device Gemini Nano inference.`,
      setupInstructions: [
        'Reconnect to Wi-Fi or mobile data to use cloud inference.',
        'You can still edit and save your profile manually while offline.',
      ],
    };
  }

  return {
    status: 'INTEGRATION_PENDING',
    inferencePath: 'unconfigured',
    message: `Firebase AI Logic is not yet configured in this environment. ${featureName} will activate once Firebase AI Logic Web SDK credentials and App Check are connected in Phase 2 — no fake AI responses are generated.`,
    setupInstructions: [
      'Provision a Firebase project and enable Firebase AI Logic (Gemini Developer API / Vertex AI) + App Check.',
      `Set missing environment keys: ${status.missingConfigKeys.join(', ')}.`,
      'Hybrid inference will automatically route via PREFER_ON_DEVICE (Gemini Nano where supported) with cloud fallback.',
    ],
  };
}

/**
 * HunarConnect AI Service Abstraction
 * Strictly reserves actual model inference for Firebase AI Logic Web SDK
 * with hybrid on-device + cloud routing. Never fabricates mock AI outputs.
 */
export const hunarAiService = {
  getStatus: getFirebaseAiConfigStatus,

  async generateProfessionalProfile(_input: {
    rawNotes: string;
    language: 'en' | 'ur';
    district: string;
  }): Promise<AiResponse<GeneratedProfileDraft>> {
    return buildPendingResponse<GeneratedProfileDraft>('AI Professional Profile Generator');
  },

  async translateAndSimplify(_input: {
    text: string;
    targetLanguage: 'en' | 'ur';
    mode: 'translate' | 'simplify';
  }): Promise<AiResponse<{ translatedText: string }>> {
    return buildPendingResponse<{ translatedText: string }>('Urdu-English Language Assistant');
  },

  async discoverSkills(_input: {
    answers: string;
    language: 'en' | 'ur';
  }): Promise<AiResponse<{ suggestedCategories: string[]; nextQuestions: string[] }>> {
    return buildPendingResponse('AI Skill Discovery');
  },

  async generateServiceDescription(_input: {
    serviceTitle: string;
    notes: string;
    language: 'en' | 'ur';
  }): Promise<AiResponse<{ description: string }>> {
    return buildPendingResponse('AI Service Description Generator');
  },

  async matchOpportunities(
    _input: OpportunityMatchInput,
  ): Promise<AiResponse<{ rankedIds: string[]; rationale: Record<string, string> }>> {
    return buildPendingResponse('AI Opportunity Matching');
  },

  async assistApplication(_input: {
    opportunityTitle: string;
    eligibility: string;
    workerBio: string;
    language: 'en' | 'ur';
  }): Promise<AiResponse<{ eligibilitySummary: string; draftCoverNote: string }>> {
    return buildPendingResponse('AI Application Assistant');
  },

  async digitalLiteracyGuide(_input: {
    topic: 'account' | 'portfolio' | 'finding-work' | 'applying' | 'online-safety';
    language: 'en' | 'ur';
  }): Promise<AiResponse<{ guideSteps: string[] }>> {
    return buildPendingResponse('AI Digital Literacy Assistant');
  },
};
