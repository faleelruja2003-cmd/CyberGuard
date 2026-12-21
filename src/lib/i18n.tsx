import React, { createContext, useContext, useEffect, useState } from 'react';
import type { ViewId } from '../types/app.ts';

export type UiLanguage = 'en' | 'si' | 'ta';

const STORAGE_KEY = 'cyberguard_ui_lang';

function isValidLang(value: unknown): value is UiLanguage {
  return value === 'en' || value === 'si' || value === 'ta';
}

function readInitialLang(): UiLanguage {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (isValidLang(saved)) return saved;
  } catch {
    // Ignore storage access errors
  }
  return 'en';
}

export interface UiDictionary {
  navGroups: {
    core: string;
    learn: string;
    system: string;
  };
  navItems: Record<ViewId, string>;
  sidebarFooter: string;
  signIn: string;
  signOut: string;
  dashboard: {
    eyebrow: string;
    heroTitle: string;
    heroBody: string;
    scanMessageCta: string;
    checkUrlCta: string;
    kpiTotal: string;
    kpiScams: string;
    kpiScamsSub: string;
    kpiSafe: string;
    kpiSafeSub: string;
    kpiHigh: string;
    kpiHighSub: string;
    quickScan: string;
    quickUrl: string;
    quickHistory: string;
    quickReport: string;
    quickLearn: string;
    weeklyTitle: string;
    langDistTitle: string;
    langDistSub: string;
    categoryTitle: string;
    viewGuide: string;
    recentTitle: string;
    recentSub: string;
    allHistory: string;
    colPreview: string;
    colLanguage: string;
    colRisk: string;
    colScore: string;
  };
  scanner: {
    title: string;
    subtitle: string;
    channelLabel: string;
    modeLabel: string;
    inputLabel: string;
    inputPlaceholder: string;
    privacyHint: string;
    samplesLabel: string;
    saveCheckbox: string;
    clearBtn: string;
    analyzeBtn: string;
    analyzingBtn: string;
    adviceTitle: string;
    highlightedTitle: string;
    whyTitle: string;
    rulesTitle: string;
    urlsTitle: string;
    riskScoreLabel: string;
    confidenceLabel: string;
  };
  urlScanner: {
    title: string;
    subtitle: string;
    inputLabel: string;
    checkBtn: string;
    checkingBtn: string;
    samplesLabel: string;
    indicatorsTitle: string;
    threatIntelTitle: string;
  };
  history: {
    title: string;
    subtitle: string;
    searchPlaceholder: string;
    allRisks: string;
    allLangs: string;
    loading: string;
    empty: string;
  };
  categories: {
    title: string;
    subtitle: string;
    warningSigns: string;
    examplePatterns: string;
    preventionAdvice: string;
  };
  education: {
    title: string;
    subtitle: string;
    labels: Record<string, string>;
  };
  report: {
    title: string;
    subtitle: string;
    formTitle: string;
    categoryLabel: string;
    languageLabel: string;
    messageLabel: string;
    contextLabel: string;
    submitBtn: string;
    submittingBtn: string;
    governanceTitle: string;
  };
  research: {
    title: string;
    subtitle: string;
    tabEval: string;
    tabArch: string;
    allLanguages: string;
  };
  profile: {
    title: string;
    signInTitle: string;
    signInBody: string;
    signInBtn: string;
    displayName: string;
    preferredLanguage: string;
    district: string;
    saveConsent: string;
    anonymizeConsent: string;
    saveBtn: string;
    savingBtn: string;
    savedMsg: string;
  };
}

export const UI_COPY: Record<UiLanguage, UiDictionary> = {
  en: {
    navGroups: {
      core: 'Detection',
      learn: 'Intelligence & Safety',
      system: 'Research & Account',
    },
    navItems: {
      dashboard: 'Dashboard',
      'message-scanner': 'Message Scanner',
      'url-scanner': 'URL Checker',
      history: 'Scan History',
      categories: 'Scam Categories',
      education: 'Safety Learning',
      report: 'Report a Scam',
      research: 'Research & Eval',
      admin: 'Admin Console',
      profile: 'Profile',
    },
    sidebarFooter: 'Multilingual explainable scam research platform for Sri Lanka.',
    signIn: 'Sign In',
    signOut: 'Sign Out',
    dashboard: {
      eyebrow: 'Sri Lankan Multilingual Cybersecurity Protection',
      heroTitle: 'Explainable Scam Detection Across Sinhala, Tamil & English',
      heroBody:
        'Inspect suspicious SMS, WhatsApp, email, and social media messages in English, Sinhala, Tamil, Singlish, Tanglish, or code-mixed text with rule-level explanations and a trained TF-IDF classification engine.',
      scanMessageCta: 'Scan a Message',
      checkUrlCta: 'Check a URL',
      kpiTotal: 'Total Analysed',
      kpiScams: 'Potential Scams',
      kpiScamsSub: 'Medium & high-risk classifications',
      kpiSafe: 'Safe Messages',
      kpiSafeSub: 'Low-risk indicators detected',
      kpiHigh: 'High-Risk Alerts',
      kpiHighSub: 'Urgent multi-indicator detections',
      quickScan: 'Scan Message',
      quickUrl: 'Check URL',
      quickHistory: 'View History',
      quickReport: 'Report a Scam',
      quickLearn: 'Learn Safety',
      weeklyTitle: 'Weekly Detection Activity',
      langDistTitle: 'Language Distribution',
      langDistSub: 'Detected scripts and transliterated styles across scans',
      categoryTitle: 'Scam Category Breakdown',
      viewGuide: 'View guide',
      recentTitle: 'Recent Scan Activity',
      recentSub: 'Previews are automatically redacted for privacy',
      allHistory: 'All history',
      colPreview: 'Preview',
      colLanguage: 'Language',
      colRisk: 'Risk',
      colScore: 'Score',
    },
    scanner: {
      title: 'Multilingual Scam Message Scanner',
      subtitle:
        'Analyze SMS, WhatsApp, email, or social media messages across English, Sinhala, Tamil, Singlish, Tanglish, and code-mixed text.',
      channelLabel: 'Message source channel',
      modeLabel: 'Language detection mode',
      inputLabel: 'Paste suspicious message content',
      inputPlaceholder:
        'Paste SMS, WhatsApp, email, or social media text here (Sinhala, Tamil, English, Singlish, Tanglish, or mixed)...',
      privacyHint:
        'Sensitive items such as OTPs, card numbers, emails, and phone numbers are automatically redacted if saved.',
      samplesLabel: 'Load an illustrative test example:',
      saveCheckbox: 'Save anonymized summary to scan history',
      clearBtn: 'Clear',
      analyzeBtn: 'Analyze Message',
      analyzingBtn: 'Analyzing...',
      adviceTitle: 'Safety Recommendation',
      highlightedTitle: 'Highlighted Suspicious Indicators',
      whyTitle: 'Why this prediction was made',
      rulesTitle: 'Triggered Detection Rules',
      urlsTitle: 'Embedded URL Risk Indicators',
      riskScoreLabel: 'Risk Score',
      confidenceLabel: 'Model Confidence',
    },
    urlScanner: {
      title: 'Phishing URL Checker',
      subtitle:
        'Safely inspect domain structure, obfuscation patterns, and Google Safe Browsing reputation without ever opening or visiting the suspicious website.',
      inputLabel: 'Enter URL to inspect statically',
      checkBtn: 'Check URL',
      checkingBtn: 'Checking...',
      samplesLabel: 'Try illustrative URLs:',
      indicatorsTitle: 'Suspicious Structural Indicators',
      threatIntelTitle: 'Threat Intelligence',
    },
    history: {
      title: 'Scan History',
      subtitle:
        'Review previous anonymized message and URL checks. Demo baseline records are explicitly labelled.',
      searchPlaceholder: 'Search preview, category, or rule ID...',
      allRisks: 'All Risk Levels',
      allLangs: 'All Languages',
      loading: 'Loading scan history...',
      empty: 'No scan records match your current filter.',
    },
    categories: {
      title: 'Sri Lankan Scam Category Intelligence',
      subtitle:
        'Reference profiles for common fraud patterns targeting Sri Lankan users. All example messages are explicitly illustrative.',
      warningSigns: 'Common Warning Signs',
      examplePatterns: 'Illustrative Example Patterns',
      preventionAdvice: 'Prevention Advice',
    },
    education: {
      title: 'Cyber Safety Learning Centre',
      subtitle:
        'Clear, practical guidance available in English, Sinhala, and Tamil for Sri Lankan users.',
      labels: {
        'Core Defense': 'Core Defense',
        'Account Protection': 'Account Protection',
        'Banking Safety': 'Banking Safety',
        'Link Inspection': 'Link Inspection',
        'Job Safety': 'Job Safety',
        'Incident Response': 'Incident Response',
      },
    },
    report: {
      title: 'Community Scam Reporting',
      subtitle:
        'Voluntarily share suspicious messages to assist research. Submissions are automatically anonymized and reviewed by an administrator.',
      formTitle: 'Submit Suspicious Message',
      categoryLabel: 'Scam category',
      languageLabel: 'Message language',
      messageLabel: 'Suspicious message text (personal details will be redacted automatically)',
      contextLabel: 'Optional context (how it reached you)',
      submitBtn: 'Submit Report',
      submittingBtn: 'Submitting...',
      governanceTitle: 'Governance & Verified Feed',
    },
    research: {
      title: 'Research & Model Evaluation',
      subtitle:
        'Held-out benchmark metrics comparing Rule-Based, TF-IDF Logistic Regression, and Hybrid detection with strict train/test separation.',
      tabEval: 'Evaluation Metrics',
      tabArch: 'Architecture & Deployment',
      allLanguages: 'All Languages',
    },
    profile: {
      title: 'User Profile',
      signInTitle: 'Sign in to manage your profile',
      signInBody:
        'Set your preferred safety language, history consent, and anonymization preferences.',
      signInBtn: 'Sign In / Register',
      displayName: 'Display name',
      preferredLanguage: 'Preferred language',
      district: 'District (optional)',
      saveConsent: 'Allow saving scan summaries to my personal history',
      anonymizeConsent:
        'Automatically redact phone numbers, emails, NICs, and OTPs before storage',
      saveBtn: 'Save Preferences',
      savingBtn: 'Saving...',
      savedMsg: 'Profile preferences saved.',
    },
  },
  si: {
    navGroups: {
      core: 'හඳුනාගැනීම',
      learn: 'බුද්ධිය සහ ආරක්ෂාව',
      system: 'පර්යේෂණ සහ ගිණුම',
    },
    navItems: {
      dashboard: 'ප්‍රධාන පුවරුව',
      'message-scanner': 'පණිවිඩ පරීක්ෂකය',
      'url-scanner': 'URL පරීක්ෂකය',
      history: 'පරීක්ෂණ ඉතිහාසය',
      categories: 'වංචා වර්ග',
      education: 'ආරක්ෂක අධ්‍යාපනය',
      report: 'වංචාවක් වාර්තා කරන්න',
      research: 'පර්යේෂණ සහ ඇගයීම',
      admin: 'පරිපාලක පුවරුව',
      profile: 'පැතිකඩ',
    },
    sidebarFooter: 'ශ්‍රී ලංකාව සඳහා බහුභාෂා පැහැදිලි කළ හැකි වංචා හඳුනාගැනීමේ පද්ධතිය.',
    signIn: 'පිවිසෙන්න',
    signOut: 'ඉවත් වන්න',
    dashboard: {
      eyebrow: 'ශ්‍රී ලාංකික බහුභාෂා සයිබර් ආරක්ෂාව',
      heroTitle: 'සිංහල, දෙමළ සහ ඉංග්‍රීසි හරහා පැහැදිලි වංචා හඳුනාගැනීම',
      heroBody:
        'සිංහල, දෙමළ, ඉංග්‍රීසි, සිංග්ලිෂ්, ටැන්ග්ලිෂ් හෝ මිශ්‍ර භාෂාවලින් එන සැකසහිත SMS, WhatsApp සහ විද්‍යුත් තැපැල් පණිවිඩ නීති-පාදක සහ TF-IDF ආකෘති මගින් පරීක්ෂා කරන්න.',
      scanMessageCta: 'පණිවිඩයක් පරීක්ෂා කරන්න',
      checkUrlCta: 'URL එකක් පරීක්ෂා කරන්න',
      kpiTotal: 'මුළු පරීක්ෂණ',
      kpiScams: 'සැකසහිත වංචා',
      kpiScamsSub: 'මධ්‍යම සහ ඉහළ අවදානම් හඳුනාගැනීම්',
      kpiSafe: 'ආරක්ෂිත පණිවිඩ',
      kpiSafeSub: 'අඩු අවදානම් ලක්ෂණ හමු විය',
      kpiHigh: 'ඉහළ අවදානම් ඇඟවීම්',
      kpiHighSub: 'හදිසි බහු-සාධක හඳුනාගැනීම්',
      quickScan: 'පණිවිඩ පරීක්ෂාව',
      quickUrl: 'URL පරීක්ෂාව',
      quickHistory: 'ඉතිහාසය බලන්න',
      quickReport: 'වාර්තා කරන්න',
      quickLearn: 'ආරක්ෂක දැනුම',
      weeklyTitle: 'සතිපතා හඳුනාගැනීමේ ක්‍රියාකාරකම්',
      langDistTitle: 'භාෂා ව්‍යාප්තිය',
      langDistSub: 'හඳුනාගත් අක්ෂර සහ ලේඛන ශෛලීන්',
      categoryTitle: 'වංචා වර්ග බෙදාහැරීම',
      viewGuide: 'මාර්ගෝපදේශය',
      recentTitle: 'මෑතකාලීන පරීක්ෂණ',
      recentSub: 'පෞද්ගලිකත්වය සඳහා තොරතුරු ස්වයංක්‍රීයව සඟවා ඇත',
      allHistory: 'සම්පූර්ණ ඉතිහාසය',
      colPreview: 'පෙරදසුන',
      colLanguage: 'භාෂාව',
      colRisk: 'අවදානම',
      colScore: 'ලකුණු',
    },
    scanner: {
      title: 'බහුභාෂා වංචා පණිවිඩ පරීක්ෂකය',
      subtitle:
        'ඉංග්‍රීසි, සිංහල, දෙමළ, සිංග්ලිෂ්, ටැන්ග්ලිෂ් හෝ මිශ්‍ර භාෂාවලින් එන SMS, WhatsApp, විද්‍යුත් තැපැල් හෝ සමාජ මාධ්‍ය පණිවිඩ විශ්ලේෂණය කරන්න.',
      channelLabel: 'පණිවිඩය ලැබුණු මාධ්‍යය',
      modeLabel: 'භාෂා හඳුනාගැනීමේ ආකාරය',
      inputLabel: 'සැකසහිත පණිවිඩය මෙහි අලවන්න',
      inputPlaceholder:
        'SMS, WhatsApp, විද්‍යුත් තැපැල් හෝ සමාජ මාධ්‍ය පණිවිඩය මෙහි අලවන්න...',
      privacyHint:
        'OTP, කාඩ් අංක, විද්‍යුත් තැපැල් සහ දුරකථන අංක සුරැකීමට පෙර ස්වයංක්‍රීයව සඟවනු ලැබේ.',
      samplesLabel: 'නිදර්ශන පරීක්ෂණ උදාහරණයක් තෝරන්න:',
      saveCheckbox: 'නිර්නාමික සාරාංශය පරීක්ෂණ ඉතිහාසයට සුරකින්න',
      clearBtn: 'මකන්න',
      analyzeBtn: 'පණිවිඩය විශ්ලේෂණය කරන්න',
      analyzingBtn: 'විශ්ලේෂණය වෙමින්...',
      adviceTitle: 'ආරක්ෂක නිර්දේශය',
      highlightedTitle: 'හඳුනාගත් සැකසහිත ලක්ෂණ',
      whyTitle: 'මෙම තීරණයට හේතු',
      rulesTitle: 'ක්‍රියාත්මක වූ හඳුනාගැනීමේ නීති',
      urlsTitle: 'අඩංගු URL අවදානම් ලක්ෂණ',
      riskScoreLabel: 'අවදානම් ලකුණු',
      confidenceLabel: 'ආකෘති විශ්වාසය',
    },
    urlScanner: {
      title: 'ෆිෂින් URL පරීක්ෂකය',
      subtitle:
        'සැකසහිත වෙබ් අඩවිය විවෘත නොකරම එහි ලිපින ව්‍යුහය සහ Google Safe Browsing තත්ත්වය ආරක්ෂිතව පරීක්ෂා කරන්න.',
      inputLabel: 'පරීක්ෂා කිරීමට URL ලිපිනය ඇතුළත් කරන්න',
      checkBtn: 'URL පරීක්ෂා කරන්න',
      checkingBtn: 'පරීක්ෂා වෙමින්...',
      samplesLabel: 'නිදර්ශන URL ලිපින අත්හදා බලන්න:',
      indicatorsTitle: 'සැකසහිත ව්‍යුහාත්මක ලක්ෂණ',
      threatIntelTitle: 'තර්ජන බුද්ධි වාර්තාව',
    },
    history: {
      title: 'පරීක්ෂණ ඉතිහාසය',
      subtitle:
        'පෙර සිදු කළ නිර්නාමික පණිවිඩ සහ URL පරීක්ෂණ බලන්න. නිදර්ශන දත්ත පැහැදිලිව සලකුණු කර ඇත.',
      searchPlaceholder: 'පෙරදසුන, වර්ගය හෝ නීති අංකය සොයන්න...',
      allRisks: 'සියලු අවදානම් මට්ටම්',
      allLangs: 'සියලු භාෂා',
      loading: 'ඉතිහාසය පූරණය වෙමින්...',
      empty: 'ඔබේ පෙරහනට ගැළපෙන වාර්තා හමු නොවීය.',
    },
    categories: {
      title: 'ශ්‍රී ලාංකික වංචා වර්ග මාර්ගෝපදේශය',
      subtitle:
        'ශ්‍රී ලංකාවේ බහුලව දැකිය හැකි වංචා රටා පිළිබඳ විස්තර. සියලු උදාහරණ නිදර්ශන සඳහා පමණි.',
      warningSigns: 'පොදු අනතුරු ඇඟවීමේ ලකුණු',
      examplePatterns: 'නිදර්ශන උදාහරණ රටා',
      preventionAdvice: 'ආරක්ෂා වීමේ උපදෙස්',
    },
    education: {
      title: 'සයිබර් ආරක්ෂක ඉගෙනුම් මධ්‍යස්ථානය',
      subtitle: 'ශ්‍රී ලාංකික පරිශීලකයින් සඳහා සිංහල, දෙමළ සහ ඉංග්‍රීසි භාෂාවලින් ප්‍රායෝගික මගපෙන්වීම.',
      labels: {
        'Core Defense': 'මූලික ආරක්ෂාව',
        'Account Protection': 'ගිණුම් ආරක්ෂාව',
        'Banking Safety': 'බැංකු ආරක්ෂාව',
        'Link Inspection': 'සබැඳි පරීක්ෂාව',
        'Job Safety': 'රැකියා ආරක්ෂාව',
        'Incident Response': 'සිද්ධි ප්‍රතිචාරය',
      },
    },
    report: {
      title: 'ප්‍රජා වංචා වාර්තාකරණය',
      subtitle:
        'පර්යේෂණ සඳහා සැකසහිත පණිවිඩ ස්වේච්ඡාවෙන් බෙදාගන්න. පුද්ගලික තොරතුරු ස්වයංක්‍රීයව ඉවත් කර පරිපාලක පරීක්ෂාවට යවනු ලැබේ.',
      formTitle: 'සැකසහිත පණිවිඩයක් ඉදිරිපත් කරන්න',
      categoryLabel: 'වංචා වර්ගය',
      languageLabel: 'පණිවිඩයේ භාෂාව',
      messageLabel: 'සැකසහිත පණිවිඩය (පුද්ගලික තොරතුරු ස්වයංක්‍රීයව සඟවයි)',
      contextLabel: 'අමතර විස්තර (විකල්ප)',
      submitBtn: 'වාර්තාව යවන්න',
      submittingBtn: 'යවමින් පවතී...',
      governanceTitle: 'පාලනය සහ තහවුරු කළ වාර්තා',
    },
    research: {
      title: 'පර්යේෂණ සහ ආකෘති ඇගයීම',
      subtitle:
        'නීති-පාදක, TF-IDF Logistic Regression සහ දෙමුහුන් (Hybrid) හඳුනාගැනීමේ ප්‍රතිඵල සංසන්දනය.',
      tabEval: 'ඇගයීම් දත්ත',
      tabArch: 'ව්‍යුහය සහ යෙදවුම',
      allLanguages: 'සියලු භාෂා',
    },
    profile: {
      title: 'පරිශීලක පැතිකඩ',
      signInTitle: 'පැතිකඩ කළමනාකරණයට පිවිසෙන්න',
      signInBody: 'ඔබ කැමති භාෂාව, ඉතිහාස අවසරය සහ නිර්නාමිකකරණ සැකසුම් සකසන්න.',
      signInBtn: 'පිවිසෙන්න / ලියාපදිංචි වන්න',
      displayName: 'ප්‍රදර්ශන නම',
      preferredLanguage: 'කැමති භාෂාව',
      district: 'දිස්ත්‍රික්කය (විකල්ප)',
      saveConsent: 'මගේ පරීක්ෂණ සාරාංශ ඉතිහාසයට සුරැකීමට ඉඩ දෙන්න',
      anonymizeConsent: 'සුරැකීමට පෙර දුරකථන, ඊමේල්, NIC සහ OTP ස්වයංක්‍රීයව සඟවන්න',
      saveBtn: 'සැකසුම් සුරකින්න',
      savingBtn: 'සුරකිමින්...',
      savedMsg: 'පැතිකඩ සැකසුම් සුරකින ලදී.',
    },
  },
  ta: {
    navGroups: {
      core: 'கண்டறிதல்',
      learn: 'தகவல் & பாதுகாப்பு',
      system: 'ஆராய்ச்சி & கணக்கு',
    },
    navItems: {
      dashboard: 'டாஷ்போர்டு',
      'message-scanner': 'செய்தி ஸ்கேனர்',
      'url-scanner': 'URL சரிபார்ப்பு',
      history: 'ஸ்கேன் வரலாறு',
      categories: 'மோசடி வகைகள்',
      education: 'பாதுகாப்பு கல்வி',
      report: 'மோசடியை புகாரளி',
      research: 'ஆராய்ச்சி & மதிப்பீடு',
      admin: 'நிர்வாகப் பலகை',
      profile: 'சுயவிவரம்',
    },
    sidebarFooter: 'இலங்கைக்கான பன்மொழி விளக்கக்கூடிய மோசடி ஆராய்ச்சி தளம்.',
    signIn: 'உள்நுழைக',
    signOut: 'வெளியேறுக',
    dashboard: {
      eyebrow: 'இலங்கை பன்மொழி சைபர் பாதுகாப்பு',
      heroTitle: 'சிங்களம், தமிழ் மற்றும் ஆங்கிலத்தில் விளக்கக்கூடிய மோசடி கண்டறிதல்',
      heroBody:
        'ஆங்கிலம், சிங்களம், தமிழ், சிங்கிலிஷ், தங்கிலிஷ் அல்லது கலப்பு மொழி SMS, WhatsApp மற்றும் மின்னஞ்சல் செய்திகளை விதி மற்றும் TF-IDF இயந்திரம் மூலம் ஆய்வு செய்யுங்கள்.',
      scanMessageCta: 'செய்தியை ஸ்கேன் செய்க',
      checkUrlCta: 'URL சரிபார்க்கவும்',
      kpiTotal: 'மொத்த ஆய்வுகள்',
      kpiScams: 'சாத்தியமான மோசடிகள்',
      kpiScamsSub: 'நடுத்தர மற்றும் அதிக ஆபத்து வகைகள்',
      kpiSafe: 'பாதுகாப்பான செய்திகள்',
      kpiSafeSub: 'குறைந்த ஆபத்து அறிகுறிகள்',
      kpiHigh: 'அதிக ஆபத்து எச்சரிக்கைகள்',
      kpiHighSub: 'அவசர பல-அறிகுறி கண்டறிதல்கள்',
      quickScan: 'செய்தி ஸ்கேன்',
      quickUrl: 'URL சரிபார்ப்பு',
      quickHistory: 'வரலாறு',
      quickReport: 'புகாரளி',
      quickLearn: 'பாதுகாப்பு கற்க',
      weeklyTitle: 'வாராந்திர கண்டறிதல் செயல்பாடு',
      langDistTitle: 'மொழிப் பரவல்',
      langDistSub: 'ஸ்கேன்களில் கண்டறியப்பட்ட எழுத்து மற்றும் மொழி பாணிகள்',
      categoryTitle: 'மோசடி வகை விவரம்',
      viewGuide: 'வழிகாட்டி',
      recentTitle: 'சமீபத்திய ஸ்கேன் செயல்பாடு',
      recentSub: 'தனியுரிமைக்காக தனிப்பட்ட விவரங்கள் மறைக்கப்பட்டுள்ளன',
      allHistory: 'அனைத்து வரலாறு',
      colPreview: 'முன்னோட்டம்',
      colLanguage: 'மொழி',
      colRisk: 'ஆபத்து',
      colScore: 'மதிப்பெண்',
    },
    scanner: {
      title: 'பன்மொழி மோசடி செய்தி ஸ்கேனர்',
      subtitle:
        'ஆங்கிலம், சிங்களம், தமிழ், சிங்கிலிஷ், தங்கிலிஷ் மற்றும் கலப்பு மொழி SMS, WhatsApp, மின்னஞ்சல் அல்லது சமூக ஊடக செய்திகளை ஆய்வு செய்யுங்கள்.',
      channelLabel: 'செய்தி வந்த வழி',
      modeLabel: 'மொழி கண்டறிதல் முறை',
      inputLabel: 'சந்தேகத்திற்குரிய செய்தியை ஒட்டவும்',
      inputPlaceholder:
        'SMS, WhatsApp, மின்னஞ்சல் அல்லது சமூக ஊடக உரையை இங்கே ஒட்டவும்...',
      privacyHint:
        'OTP, அட்டை எண்கள், மின்னஞ்சல்கள் மற்றும் தொலைபேசி எண்கள் சேமிப்பதற்கு முன் தானாகவே மறைக்கப்படும்.',
      samplesLabel: 'மாதிரி சோதனைச் செய்தியைத் தேர்ந்தெடுக்கவும்:',
      saveCheckbox: 'பெயர் மறைக்கப்பட்ட சுருக்கத்தை வரலாற்றில் சேமிக்கவும்',
      clearBtn: 'அழி',
      analyzeBtn: 'செய்தியை ஆய்வு செய்க',
      analyzingBtn: 'ஆய்வு செய்யப்படுகிறது...',
      adviceTitle: 'பாதுகாப்பு பரிந்துரை',
      highlightedTitle: 'கண்டறியப்பட்ட சந்தேக அறிகுறிகள்',
      whyTitle: 'இந்த கணிப்பு ஏன் வழங்கப்பட்டது',
      rulesTitle: 'செயல்பட்ட கண்டறிதல் விதிகள்',
      urlsTitle: 'இணைக்கப்பட்ட URL ஆபத்து அறிகுறிகள்',
      riskScoreLabel: 'ஆபத்து மதிப்பெண்',
      confidenceLabel: 'மாதிரி நம்பிக்கை',
    },
    urlScanner: {
      title: 'ஃபிஷிங் URL சரிபார்ப்பான்',
      subtitle:
        'சந்தேகமான இணையதளத்தைத் திறக்காமலேயே டொமைன் அமைப்பு மற்றும் Google Safe Browsing நிலையை பாதுகாப்பாக ஆய்வு செய்யுங்கள்.',
      inputLabel: 'ஆய்வு செய்ய வேண்டிய URL முகவரியை உள்ளிடவும்',
      checkBtn: 'URL சரிபார்க்கவும்',
      checkingBtn: 'சரிபார்க்கப்படுகிறது...',
      samplesLabel: 'மாதிரி URLகளை முயற்சிக்கவும்:',
      indicatorsTitle: 'சந்தேக கட்டமைப்பு அறிகுறிகள்',
      threatIntelTitle: 'அச்சுறுத்தல் நுண்ணறிவு',
    },
    history: {
      title: 'ஸ்கேன் வரலாறு',
      subtitle:
        'முந்தைய பெயர் மறைக்கப்பட்ட செய்தி மற்றும் URL சோதனைகளைப் பார்வையிடுங்கள். மாதிரி பதிவுகள் தெளிவாகக் குறிக்கப்பட்டுள்ளன.',
      searchPlaceholder: 'முன்னோட்டம், வகை அல்லது விதி எண்ணைத் தேடவும்...',
      allRisks: 'அனைத்து ஆபத்து நிலைகள்',
      allLangs: 'அனைத்து மொழிகள்',
      loading: 'ஸ்கேன் வரலாறு ஏற்றப்படுகிறது...',
      empty: 'உங்கள் வடிகட்டிக்குப் பொருந்தும் பதிவுகள் இல்லை.',
    },
    categories: {
      title: 'இலங்கை மோசடி வகைத் தகவல்கள்',
      subtitle:
        'இலங்கை பயனர்களை இலக்காகக் கொள்ளும் பொதுவான மோசடி முறைகளின் குறிப்பு. அனைத்து உதாரணங்களும் மாதிரியானவை.',
      warningSigns: 'பொதுவான எச்சரிக்கை அறிகுறிகள்',
      examplePatterns: 'மாதிரி உதாரண வடிவங்கள்',
      preventionAdvice: 'தடுப்பு ஆலோசனை',
    },
    education: {
      title: 'சைபர் பாதுகாப்பு கற்றல் மையம்',
      subtitle: 'இலங்கை பயனர்களுக்கான சிங்களம், தமிழ் மற்றும் ஆங்கிலத்தில் தெளிவான வழிகாட்டுதல்.',
      labels: {
        'Core Defense': 'அடிப்படை பாதுகாப்பு',
        'Account Protection': 'கணக்கு பாதுகாப்பு',
        'Banking Safety': 'வங்கி பாதுகாப்பு',
        'Link Inspection': 'இணைப்பு ஆய்வு',
        'Job Safety': 'வேலை பாதுகாப்பு',
        'Incident Response': 'நடவடிக்கை முறை',
      },
    },
    report: {
      title: 'சமூக மோசடி புகாரளிப்பு',
      subtitle:
        'ஆராய்ச்சிக்கு உதவ சந்தேகமான செய்திகளைப் பகிரவும். தனிப்பட்ட விவரங்கள் தானாகவே மறைக்கப்பட்டு நிர்வாகியால் சரிபார்க்கப்படும்.',
      formTitle: 'சந்தேகத்திற்குரிய செய்தியைச் சமர்ப்பிக்கவும்',
      categoryLabel: 'மோசடி வகை',
      languageLabel: 'செய்தி மொழி',
      messageLabel: 'சந்தேகமான செய்தி உரை (தனிப்பட்ட விவரங்கள் மறைக்கப்படும்)',
      contextLabel: 'கூடுதல் விவரம் (விருப்பத்திற்குரியது)',
      submitBtn: 'புகாரைச் சமர்ப்பிக்கவும்',
      submittingBtn: 'சமர்ப்பிக்கப்படுகிறது...',
      governanceTitle: 'மேலாண்மை & உறுதிப்படுத்தப்பட்ட ஊட்டம்',
    },
    research: {
      title: 'ஆராய்ச்சி & மாதிரி மதிப்பீடு',
      subtitle:
        'விதி-அடிப்படையிலான, TF-IDF Logistic Regression மற்றும் கலப்பின கண்டறிதல் முறைகளின் ஒப்பீடு.',
      tabEval: 'மதிப்பீட்டு அளவுகள்',
      tabArch: 'கட்டமைப்பு & பதிப்பு',
      allLanguages: 'அனைத்து மொழிகள்',
    },
    profile: {
      title: 'பயனர் சுயவிவரம்',
      signInTitle: 'சுயவிவரத்தை நிர்வகிக்க உள்நுழைக',
      signInBody:
        'உங்கள் விருப்ப மொழி, வரலாறு அனுமதி மற்றும் தனியுரிமை அமைப்புகளை மாற்றுங்கள்.',
      signInBtn: 'உள்நுழைக / பதிவு செய்க',
      displayName: 'காட்சிப் பெயர்',
      preferredLanguage: 'விருப்ப மொழி',
      district: 'மாவட்டம் (விருப்பத்திற்குரியது)',
      saveConsent: 'ஸ்கேன் சுருக்கங்களை எனது வரலாற்றில் சேமிக்க அனுமதி',
      anonymizeConsent: 'சேமிக்கும் முன் எண்கள், மின்னஞ்சல், NIC மற்றும் OTP ஐ மறை',
      saveBtn: 'அமைப்புகளைச் சேமி',
      savingBtn: 'சேமிக்கப்படுகிறது...',
      savedMsg: 'சுயவிவர அமைப்புகள் சேமிக்கப்பட்டன.',
    },
  },
};

interface LanguageContextValue {
  lang: UiLanguage;
  setLang: (next: UiLanguage) => void;
  t: UiDictionary;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [lang, setLangState] = useState<UiLanguage>(() => readInitialLang());

  const setLang = (next: UiLanguage) => {
    setLangState(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Ignore storage access errors
    }
  };

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  return (
    <LanguageContext.Provider value={{ lang, setLang, t: UI_COPY[lang] }}>
      {children}
    </LanguageContext.Provider>
  );
};

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error('useLanguage must be used within LanguageProvider');
  }
  return ctx;
}
