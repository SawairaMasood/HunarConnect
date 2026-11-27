import React, { createContext, useContext, useEffect, useState } from 'react';

export type Language = 'en' | 'ur';

interface Translations {
  brand: string;
  nav: {
    discover: string;
    findTalent: string;
    opportunities: string;
    learningHub: string;
    organizations: string;
    about: string;
    contact: string;
    login: string;
    joinCta: string;
    dashboard: string;
    messages: string;
    notifications: string;
    aiAssistant: string;
    settings: string;
    logout: string;
  };
  hero: {
    label: string;
    headline: string;
    supportingHeadline: string;
    description: string;
    ctaPrimary: string;
    ctaSecondary: string;
  };
  intro: {
    eyebrow: string;
    headline: string;
    body: string;
    pillar1Title: string;
    pillar1Desc: string;
    pillar2Title: string;
    pillar2Desc: string;
    pillar3Title: string;
    pillar3Desc: string;
  };
  howItWorks: {
    eyebrow: string;
    title: string;
    subtitle: string;
    step1Num: string;
    step1Title: string;
    step1Desc: string;
    step2Num: string;
    step2Title: string;
    step2Desc: string;
    step3Num: string;
    step3Title: string;
    step3Desc: string;
  };
  sections: {
    categoriesEyebrow: string;
    categoriesTitle: string;
    categoriesSubtitle: string;
    talentEyebrow: string;
    talentTitle: string;
    talentSubtitle: string;
    opportunitiesEyebrow: string;
    opportunitiesTitle: string;
    opportunitiesSubtitle: string;
    communityEyebrow: string;
    communityTitle: string;
    communitySubtitle: string;
    aiEyebrow: string;
    aiTitle: string;
    aiSubtitle: string;
    learningEyebrow: string;
    learningTitle: string;
    learningSubtitle: string;
    trustEyebrow: string;
    trustTitle: string;
    trustSubtitle: string;
    storiesEyebrow: string;
    storiesTitle: string;
    storiesSubtitle: string;
  };
  emptyStates: {
    talentTitle: string;
    talentBody: string;
    opportunitiesTitle: string;
    opportunitiesBody: string;
    learningTitle: string;
    learningBody: string;
    storiesTitle: string;
    storiesBody: string;
    dashboardBody: string;
  };
  common: {
    viewProfile: string;
    contactWorker: string;
    verified: string;
    searchPlaceholder: string;
    allCategories: string;
    allDistricts: string;
    applyNow: string;
    save: string;
    saved: string;
    loading: string;
    offlineBadge: string;
    joinAsWorker: string;
    exploreOpportunities: string;
    partnerWithUs: string;
  };
}

const DICTIONARY: Record<Language, Translations> = {
  en: {
    brand: 'HunarConnect',
    nav: {
      discover: 'Discover',
      findTalent: 'Find Talent',
      opportunities: 'Opportunities',
      learningHub: 'Learning Hub',
      organizations: 'For Organizations',
      about: 'About',
      contact: 'Contact',
      login: 'Sign In',
      joinCta: 'Join HunarConnect',
      dashboard: 'Dashboard',
      messages: 'Messages',
      notifications: 'Notifications',
      aiAssistant: 'HunarConnect AI',
      settings: 'Settings',
      logout: 'Sign Out',
    },
    hero: {
      label: 'CONNECTING TALENT ACROSS COMMUNITIES',
      headline: 'Talent Has No Boundaries.',
      supportingHeadline: 'Discover local talent. Unlock opportunities. Build a future through your skills.',
      description:
        'HunarConnect brings skilled individuals, local communities, businesses and opportunities together — creating new possibilities for people across Pakistan.',
      ctaPrimary: 'Explore Opportunities',
      ctaSecondary: 'Showcase Your Skills',
    },
    intro: {
      eyebrow: 'THE PLATFORM',
      headline: 'Where Skills Meet Possibility.',
      body: 'Across Pakistan, extraordinary craftsmanship, technical expertise, and digital capability exist in every town and neighborhood — yet access to verified work and growth remains fragmented. HunarConnect replaces invisibility with structured profiles, direct connections, and clear pathways to income.',
      pillar1Title: 'Structured Skill Identity',
      pillar1Desc: 'Every maker, technician, educator, and freelancer presents verified work history, bilingual services, and portfolios.',
      pillar2Title: 'Boundary-Free Discovery',
      pillar2Desc: 'Filter by skill universe, district, work mode, experience, and availability across rural and urban communities.',
      pillar3Title: 'Safe, Direct Linkage',
      pillar3Desc: 'Privacy-first visibility settings, transparent opportunities, and real-time in-platform messaging.',
    },
    howItWorks: {
      eyebrow: 'THREE CLEAR STEPS',
      title: 'Designed for Every Journey.',
      subtitle: 'Built for low-bandwidth mobile connections and desktop clarity in both English and Urdu.',
      step1Num: '01',
      step1Title: 'Build Your Identity.',
      step1Desc: 'Create your bilingual profile, choose your district and privacy preferences, and highlight your craft.',
      step2Num: '02',
      step2Title: 'Showcase Your Skills.',
      step2Desc: 'Publish services with transparent pricing, upload genuine portfolio work, and list your certifications.',
      step3Num: '03',
      step3Title: 'Connect With Opportunities.',
      step3Desc: 'Receive service inquiries, apply for verified jobs, apprenticeships, grants, and vocational training.',
    },
    sections: {
      categoriesEyebrow: 'SKILLS UNIVERSE',
      categoriesTitle: 'Explore the Skills Universe.',
      categoriesSubtitle: 'Twelve interconnected disciplines spanning traditional heritage crafts, home trades, agriculture, education, and modern digital work.',
      talentEyebrow: 'LOCAL NETWORK',
      talentTitle: 'Discover Local Talent.',
      talentSubtitle: 'Real profiles published by skilled members across Pakistan as they join the network.',
      opportunitiesEyebrow: 'OPPORTUNITIES WITHOUT BOUNDARIES',
      opportunitiesTitle: 'Verified Pathways to Work & Growth.',
      opportunitiesSubtitle: 'Jobs, freelance projects, apprenticeships, scholarships, vocational programs, and entrepreneurship grants.',
      communityEyebrow: 'BUILT FOR EVERY COMMUNITY',
      communityTitle: 'Inclusive Infrastructure Across Pakistan.',
      communitySubtitle: 'Thoughtfully engineered for diverse work realities — from home-based workshops to remote studios and field trades.',
      aiEyebrow: 'INTELLIGENT WORKBENCH',
      aiTitle: 'Your Skills. Your Story. AI-Powered Possibilities.',
      aiSubtitle: 'Guided bilingual profile drafting, skill discovery, opportunity matching, and digital literacy tools designed to work with Firebase AI Logic.',
      learningEyebrow: 'LEARNING & GROWTH',
      learningTitle: 'Vocational & Digital Upskilling.',
      learningSubtitle: 'Verified workshops, apprenticeships, and certification programs published by partner institutes.',
      trustEyebrow: 'TRUST & SAFETY',
      trustTitle: 'Verified, Transparent & Respectful by Default.',
      trustSubtitle: 'Clear verification standards, granular privacy controls, and active moderation keep communities safe.',
      storiesEyebrow: 'COMMUNITY STORIES',
      storiesTitle: 'Real Voices From the Network.',
      storiesSubtitle: 'Verified reviews and community stories appear here only after real completed engagements.',
    },
    emptyStates: {
      talentTitle: 'Be Among the First Skilled Members.',
      talentBody: 'No registered talent profiles are listed for these filters yet. Skilled individuals can create a profile in minutes to become discoverable across Pakistan.',
      opportunitiesTitle: 'No verified opportunities available yet.',
      opportunitiesBody: 'Verified jobs, apprenticeships, grants, and projects published by organizations will appear here. Register below to get notified as new opportunities open.',
      learningTitle: 'No training programs published yet.',
      learningBody: 'Verified vocational institutes, NGOs, and training centers can publish free, stipend, or subsidized courses here.',
      storiesTitle: 'Verified Stories Grow With Real Work.',
      storiesBody: 'HunarConnect never publishes fabricated testimonials. Authentic feedback and community milestones will appear here as real members complete projects together.',
      dashboardBody: 'Your activity will appear here as you begin using HunarConnect.',
    },
    common: {
      viewProfile: 'View Profile',
      contactWorker: 'Request Service',
      verified: 'Verified',
      searchPlaceholder: 'Search skills, talent, or districts...',
      allCategories: 'All Categories',
      allDistricts: 'All Districts',
      applyNow: 'Apply Now',
      save: 'Save',
      saved: 'Saved',
      loading: 'Loading...',
      offlineBadge: 'Offline Mode — Cached view active',
      joinAsWorker: 'Join as a Skilled Worker',
      exploreOpportunities: 'Explore Opportunities',
      partnerWithUs: 'Partner as an Organization',
    },
  },
  ur: {
    brand: 'ہنر کنیکٹ',
    nav: {
      discover: 'دریافت کریں',
      findTalent: 'ہنرمند تلاش کریں',
      opportunities: 'مواقع',
      learningHub: 'سیکھنے کا مرکز',
      organizations: 'اداروں کے لیے',
      about: 'تعارف',
      contact: 'رابطہ',
      login: 'سائن ان',
      joinCta: 'ہنر کنیکٹ میں شامل ہوں',
      dashboard: 'ڈیش بورڈ',
      messages: 'پیغامات',
      notifications: 'اطلاعات',
      aiAssistant: 'ہنر کنیکٹ اے آئی',
      settings: 'ترتیبات',
      logout: 'سائن آؤٹ',
    },
    hero: {
      label: 'کمیونٹیز کے درمیان صلاحیتوں کا رابطہ',
      headline: 'صلاحیت کی کوئی سرحد نہیں۔',
      supportingHeadline: 'مقامی ہنر دریافت کریں۔ نئے مواقع کھولیں۔ اپنی مہارت سے مستقبل بنائیں۔',
      description:
        'ہنر کنیکٹ پورے پاکستان میں ہنرمند افراد، مقامی کمیونٹیز، کاروباروں اور مواقع کو ایک ساتھ جوڑتا ہے — تاکہ ہر فرد کے لیے ترقی کے نئے راستے کھلیں۔',
      ctaPrimary: 'مواقع دیکھیں',
      ctaSecondary: 'اپنا ہنر دکھائیں',
    },
    intro: {
      eyebrow: 'پلیٹ فارم',
      headline: 'جہاں ہنر امکانات سے ملتا ہے۔',
      body: 'پاکستان کے ہر شہر، قصبے اور گاؤں میں غیر معمولی دستکاری، فنی مہارت اور ڈیجیٹل صلاحیت موجود ہے — لیکن مستند کام اور ترقی تک رسائی اب بھی بکھری ہوئی ہے۔ ہنر کنیکٹ اس خلا کو منظم پروفائلز، براہ راست رابطوں اور شفاف مواقع سے پُر کرتا ہے۔',
      pillar1Title: 'مستند ہنر کی شناخت',
      pillar1Desc: 'ہر کاریگر، ٹیکنیشن، استاد اور فری لانسر اپنا کام، دو لسانی خدمات اور پورٹ فولیو پیش کر سکتا ہے۔',
      pillar2Title: 'سرحدوں سے آزاد تلاش',
      pillar2Desc: 'شعبے، ضلع، کام کے انداز، تجربے اور دستیابی کے مطابق دیہی اور شہری ٹیلنٹ تلاش کریں۔',
      pillar3Title: 'محفوظ اور براہ راست رابطہ',
      pillar3Desc: 'پرائیویسی کنٹرولز، شفاف مواقع اور پلیٹ فارم کے اندر محفوظ پیغام رسانی۔',
    },
    howItWorks: {
      eyebrow: 'تین آسان مراحل',
      title: 'ہر سفر کے لیے تیار کردہ۔',
      subtitle: 'کم انٹرنیٹ والے موبائل فونز اور ڈیسک ٹاپ دونوں پر اردو اور انگریزی میں واضح رہنمائی۔',
      step1Num: '۰۱',
      step1Title: 'اپنی شناخت بنائیں۔',
      step1Desc: 'اپنا دو لسانی پروفائل بنائیں، ضلع اور پرائیویسی کی ترجیحات منتخب کریں اور اپنا ہنر واضح کریں۔',
      step2Num: '۰۲',
      step2Title: 'اپنا ہنر دکھائیں۔',
      step2Desc: 'واضح قیمتوں کے ساتھ خدمات شائع کریں، حقیقی کام کی تصاویر اپ لوڈ کریں اور سرٹیفکیٹس شامل کریں۔',
      step3Num: '۰۳',
      step3Title: 'مواقع سے جڑیں۔',
      step3Desc: 'خدمات کی درخواستیں وصول کریں اور مستند ملازمتوں، اپرنٹس شپ اور تربیتی پروگراموں کے لیے درخواست دیں۔',
    },
    sections: {
      categoriesEyebrow: 'ہنر کی دنیا',
      categoriesTitle: 'ہنر کی کائنات دریافت کریں۔',
      categoriesSubtitle: 'روایتی دستکاری، گھریلو خدمات، زراعت، تعلیم اور جدید ڈیجیٹل کام پر مشتمل بارہ شعبے۔',
      talentEyebrow: 'مقامی نیٹ ورک',
      talentTitle: 'مقامی ہنرمند دریافت کریں۔',
      talentSubtitle: 'پاکستان بھر سے شامل ہونے والے حقیقی ہنرمند افراد کے پروفائلز۔',
      opportunitiesEyebrow: 'بے سرحد مواقع',
      opportunitiesTitle: 'کام اور ترقی کے مستند راستے۔',
      opportunitiesSubtitle: 'ملازمتیں، فری لانس منصوبے، اپرنٹس شپ، اسکالرشپس، فنی تربیت اور چھوٹے کاروبار کی گرانٹس۔',
      communityEyebrow: 'ہر کمیونٹی کے لیے',
      communityTitle: 'پاکستان بھر کے لیے شمولیتی نظام۔',
      communitySubtitle: 'گھریلو ورکشاپس سے لے کر ریموٹ اسٹوڈیوز اور فیلڈ ٹریڈز تک ہر طرزِ عمل کے لیے موزوں۔',
      aiEyebrow: 'ذہین معاون',
      aiTitle: 'آپ کا ہنر۔ آپ کی کہانی۔ اے آئی کے نئے امکانات۔',
      aiSubtitle: 'اردو اور انگریزی پروفائل سازی، ہنر کی شناخت، مواقع سے مطابقت اور ڈیجیٹل خواندگی کے ٹولز۔',
      learningEyebrow: 'سیکھنا اور ترقی',
      learningTitle: 'فنی اور ڈیجیٹل تربیت۔',
      learningSubtitle: 'شراکت دار اداروں کی جانب سے شائع کردہ مستند ورکشاپس اور سرٹیفکیٹ کورسز۔',
      trustEyebrow: 'اعتماد اور تحفظ',
      trustTitle: 'مصدقہ، شفاف اور باوقار ماحول۔',
      trustSubtitle: 'واضح تصدیقی معیار، پرائیویسی کنٹرولز اور فعال نگرانی ہر صارف کو محفوظ رکھتی ہے۔',
      storiesEyebrow: 'کمیونٹی کی کہانیاں',
      storiesTitle: 'نیٹ ورک کی حقیقی آوازیں۔',
      storiesSubtitle: 'مصدقہ تبصرے اور کامیابیاں صرف حقیقی مکمل ہونے والے کاموں کے بعد یہاں شامل کی جاتی ہیں۔',
    },
    emptyStates: {
      talentTitle: 'پہلے ہنرمند اراکین میں شامل ہوں۔',
      talentBody: 'ان فلٹرز کے تحت ابھی کوئی رجسٹرڈ پروفائل موجود نہیں ہے۔ ہنرمند افراد چند منٹوں میں اپنا پروفائل بنا کر پورے پاکستان میں نمایاں ہو سکتے ہیں۔',
      opportunitiesTitle: 'ابھی کوئی مستند موقع دستیاب نہیں ہے۔',
      opportunitiesBody: 'اداروں کی جانب سے شائع ہونے والی مستند ملازمتیں، اپرنٹس شپ اور گرانٹس یہاں نظر آئیں گی۔ نئے مواقع کی اطلاع کے لیے رجسٹر کریں۔',
      learningTitle: 'ابھی کوئی تربیتی پروگرام شائع نہیں ہوا۔',
      learningBody: 'مستند فنی ادارے، این جی اوز اور تربیتی مراکز یہاں مفت یا وظیفہ والے کورسز شائع کر سکتے ہیں۔',
      storiesTitle: 'حقیقی کہانیاں حقیقی کام کے ساتھ بنتی ہیں۔',
      storiesBody: 'ہنر کنیکٹ کبھی فرضی کہانیاں شائع نہیں کرتا۔ جیسے جیسے اراکین حقیقی کام مکمل کریں گے، ان کے مستند تجربات یہاں شامل ہوں گے۔',
      dashboardBody: 'جیسے ہی آپ ہنر کنیکٹ استعمال کرنا شروع کریں گے، آپ کی سرگرمیاں یہاں نظر آئیں گی۔',
    },
    common: {
      viewProfile: 'پروفائل دیکھیں',
      contactWorker: 'خدمت کی درخواست',
      verified: 'تصدیق شدہ',
      searchPlaceholder: 'ہنر، کاریگر یا ضلع تلاش کریں...',
      allCategories: 'تمام شعبے',
      allDistricts: 'تمام اضلاع',
      applyNow: 'درخواست دیں',
      save: 'محفوظ کریں',
      saved: 'محفوظ شدہ',
      loading: 'لوڈ ہو رہا ہے...',
      offlineBadge: 'آف لائن موڈ — محفوظ شدہ مواد فعال ہے',
      joinAsWorker: 'بطور ہنرمند شامل ہوں',
      exploreOpportunities: 'مواقع دیکھیں',
      partnerWithUs: 'بطور ادارہ شامل ہوں',
    },
  },
};

interface LanguageContextValue {
  lang: Language;
  setLang: (lang: Language) => void;
  toggleLang: () => void;
  t: Translations;
  isRtl: boolean;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [lang, setLangState] = useState<Language>(() => {
    const saved = typeof localStorage !== 'undefined' ? localStorage.getItem('hc_lang') : null;
    return saved === 'ur' ? 'ur' : 'en';
  });

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ur' ? 'rtl' : 'ltr';
    try {
      localStorage.setItem('hc_lang', lang);
    } catch {
      // ignore storage errors
    }
  }, [lang]);

  const setLang = (next: Language) => setLangState(next);
  const toggleLang = () => setLangState((prev) => (prev === 'en' ? 'ur' : 'en'));

  return (
    <LanguageContext.Provider
      value={{
        lang,
        setLang,
        toggleLang,
        t: DICTIONARY[lang],
        isRtl: lang === 'ur',
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
};

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error('useLanguage must be used inside LanguageProvider');
  return ctx;
}
