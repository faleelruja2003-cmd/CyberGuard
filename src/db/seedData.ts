export const SEED_SCAM_CATEGORIES = [
  {
    slug: 'banking',
    name: 'Banking Scams',
    description:
      'Fraudulent SMS, WhatsApp, or email alerts impersonating Sri Lankan banks to steal online banking logins, card numbers, or KYC details.',
    warningSigns: [
      'Urgent claims that your account or ATM card is blocked today.',
      'Links using unofficial domains (.xyz, .top, shortened URLs) instead of official bank domains.',
      'Requests for card number, expiry date, CVV, or online banking password.',
    ],
    examplePatterns: [
      'Illustrative: "BOC Alert: Account suspended in 24 hrs. Update KYC at http://boc-verify.xyz"',
      'Illustrative: "Oyage banku ginuma block wei. Danma card details ewanna."',
    ],
    preventionAdvice: [
      'Type your bank’s official website address directly into the browser.',
      'Call the customer hotline printed on the back of your bank card.',
      'Enable official transaction SMS/app notifications.',
    ],
    severityLevel: 'High',
  },
  {
    slug: 'otp',
    name: 'OTP Scams',
    description:
      'Social engineering messages or calls tricking victims into reading back, forwarding, or entering a 6-digit One-Time Password (OTP).',
    warningSigns: [
      'Someone claiming to be from a bank, WhatsApp support, or courier asks for a code you just received.',
      'Messages claiming a "refund" or "security reset" requires your SMS verification code.',
      'Sudden urgent pressure not to hang up or delay.',
    ],
    examplePatterns: [
      'Illustrative: "Share the 6-digit OTP sent to your mobile to cancel unauthorized charge."',
      'Illustrative: "Unga phone ku vandha OTP code udane sollunga."',
    ],
    preventionAdvice: [
      'Never share an OTP or WhatsApp verification code with anyone — not even bank staff.',
      'Enable two-step verification inside WhatsApp and banking apps.',
      'Remember an OTP is always for approving an action you initiated.',
    ],
    severityLevel: 'High',
  },
  {
    slug: 'prize_lottery',
    name: 'Prize & Lottery Scams',
    description:
      'Unsolicited announcements claiming you won a cash raffle, telecom anniversary draw, or lottery you never entered.',
    warningSigns: [
      'Unexpected winnings of Rs. 500,000 or more via SMS/WhatsApp.',
      'Requirement to pay a "processing fee", "tax", or "eZ Cash deposit" before release.',
      'Generic greetings with high excitement and countdown deadlines.',
    ],
    examplePatterns: [
      'Illustrative: "Suba pathum! Oba laksha 5 thagi dinagena atha. Fee Rs. 2,500 eZ Cash karanna."',
      'Illustrative: "வாழ்த்துக்கள்! நீங்கள் ரூ. 5 லட்சம் பரிசு வென்றுள்ளீர்கள்."',
    ],
    preventionAdvice: [
      'You cannot win a legitimate draw you never entered.',
      'Never pay upfront fees to claim prize money.',
      'Confirm telecom promotions directly on official carrier apps.',
    ],
    severityLevel: 'High',
  },
  {
    slug: 'fake_job',
    name: 'Fake Job Recruitment',
    description:
      'Part-time remote "task" offers (YouTube likes, product ratings) or overseas visa offers demanding registration deposits.',
    warningSigns: [
      'Promises of Rs. 8,000–25,000 per day for very simple mobile tasks.',
      'Recruitment exclusively through anonymous WhatsApp or Telegram accounts.',
      'Small initial payout followed by requests for larger prepaid "VIP task" deposits.',
    ],
    examplePatterns: [
      'Illustrative: "Work from home! Simple YouTube tasks. Earn Rs. 12,000 daily via Telegram HR."',
      'Illustrative: "Gedara idan easy job! Registration fee Rs. 3,000 danna."',
    ],
    preventionAdvice: [
      'Legitimate employers never charge upfront deposits to work.',
      'Verify Sri Lankan foreign employment agencies via the SLBFE registry.',
      'Ignore unsolicited Telegram task-earning groups.',
    ],
    severityLevel: 'High',
  },
  {
    slug: 'delivery',
    name: 'Delivery & Parcel Scams',
    description:
      'Spoofed courier messages pretending to be Sri Lanka Post, DHL, Aramex, or local couriers claiming a parcel is held for address update or fee payment.',
    warningSigns: [
      'Claims of a "pending parcel" you did not order.',
      'Small redelivery or customs fee lure (e.g., Rs. 200–500) leading to a card payment page.',
      'Shortened or misspelled courier links.',
    ],
    examplePatterns: [
      'Illustrative: "SL Post: Incomplete address. Pay Rs. 250 redelivery fee at http://slp-fee.top"',
      'Illustrative: "Unga parcel thadai aagi irukku. Mugavari update pannunga."',
    ],
    preventionAdvice: [
      'Track orders only on the merchant’s app or official courier domain.',
      'Never enter card details from an SMS link for small redelivery fees.',
    ],
    severityLevel: 'Medium',
  },
  {
    slug: 'government',
    name: 'Government Impersonation',
    description:
      'Scams posing as Inland Revenue, Sri Lanka Police/CID, Customs, Central Bank, or welfare schemes like Aswesuma/Samurdhi.',
    warningSigns: [
      'Threats of arrest warrants, court summons, or immediate fines via SMS.',
      'Unofficial welfare claim links asking for bank logins or NIC numbers.',
      'Non-.gov.lk domains pretending to be government websites.',
    ],
    examplePatterns: [
      'Illustrative: "Aswesuma subsidy approved. Enter bank details at http://aswesuma-gov-lk.click"',
      'Illustrative: "ශ්‍රී ලංකා පොලිසිය නීතිමය පියවර වළක්වා ගැනීමට වහාම ගෙවන්න."',
    ],
    preventionAdvice: [
      'Verify official notices directly at .gov.lk websites or your Divisional Secretariat.',
      'Sri Lanka Police and courts do not settle warrants through eZ Cash or SMS links.',
    ],
    severityLevel: 'High',
  },
  {
    slug: 'online_payment',
    name: 'Online Payment Scams',
    description:
      'Fake payment slips, QR-code traps, and advance-fee requests on online marketplaces and social media shops.',
    warningSigns: [
      'Buyer/seller insisting on a rushed transfer or sending edited payment screenshots.',
      'Requests to scan a QR code or enter a PIN simply to "receive" money.',
      'Prices far below normal market value demanding full advance payment.',
    ],
    examplePatterns: [
      'Illustrative: "Scan this link and approve the payment request to receive your refund."',
      'Illustrative: "Advance Rs. 5,000 transfer karanna item eka reserve karanna."',
    ],
    preventionAdvice: [
      'Always verify incoming funds directly inside your bank app, not from screenshots.',
      'You never need to enter an OTP or PIN to receive money.',
    ],
    severityLevel: 'Medium',
  },
  {
    slug: 'investment',
    name: 'Investment & Financial Scams',
    description:
      'Unregulated crypto, forex, pyramid, or "double your money" schemes promising guaranteed high daily returns.',
    warningSigns: [
      'Promises of guaranteed, 100% risk-free, or doubled money within days.',
      'Heavy pressure to recruit friends or move funds into personal bank accounts/USDT.',
      'Unverifiable VIP trading screenshots and fake testimonials.',
    ],
    examplePatterns: [
      'Illustrative: "Guaranteed 100% risk-free daily profit! Invest Rs. 15,000 in VIP crypto."',
      'Illustrative: "Salli deguna karanna sure labha crypto group!"',
    ],
    preventionAdvice: [
      'Check Central Bank of Sri Lanka warnings on unauthorized finance schemes.',
      'If returns sound too fast and guaranteed, assume high fraud risk.',
    ],
    severityLevel: 'High',
  },
];

export const SEED_SAFETY_EDUCATION = [
  {
    slug: 'identify-phishing',
    topicOrder: 1,
    titleEn: 'How to Identify Phishing Messages',
    titleSi: 'ෆිෂින් (Phishing) පණිවිඩ හඳුනාගන්නා ආකාරය',
    titleTa: 'ஃபிஷிங் (Phishing) செய்திகளை அடையாளம் காண்பது எப்படி',
    summaryEn:
      'Phishing messages imitate trusted banks, couriers, or government offices using urgency and deceptive links to steal personal details.',
    summarySi:
      'ෆිෂින් පණිවිඩ ඔබ විශ්වාස කරන බැංකු, කුරියර් හෝ රජයේ ආයතන ලෙස පෙනී සිට හදිසි තත්ත්වයක් මවා පුද්ගලික තොරතුරු සොරාගැනීමට උත්සාහ කරයි.',
    summaryTa:
      'ஃபிஷிங் செய்திகள் நம்பகமான வங்கிகள், கூரியர் அல்லது அரசு அலுவலகங்கள் போல் நடித்து அவசரத்தை உருவாக்கி தனிப்பட்ட விவரங்களைத் திருட முயலுகின்றன.',
    stepsEn: [
      'Pause whenever a message demands action within 1 hour or 24 hours.',
      'Check for poor grammar, mixed scripts, or unofficial sender phone numbers.',
      'Never click links inside unexpected messages—verify through the official app.',
    ],
    stepsSi: [
      'පැය 1 කින් හෝ 24 කින් ක්‍රියා කරන ලෙස බලකරන පණිවිඩ වලදී මොහොතක් නවතින්න.',
      'නොගැලපෙන වචන හෝ පුද්ගලික දුරකථන අංක වලින් එන පණිවිඩ පරීක්ෂා කරන්න.',
      'නොදන්නා සබැඳි ක්ලික් නොකර නිල යෙදුම හරහා තහවුරු කරන්න.',
    ],
    stepsTa: [
      '1 மணி அல்லது 24 மணி நேரத்தில் செயல்பட கட்டாயப்படுத்தும் செய்திகளில் சற்று நின்று சிந்திக்கவும்.',
      'தவறான இலக்கணம் அல்லது தனிப்பட்ட எண்களிலிருந்து வரும் செய்திகளைச் சரிபார்க்கவும்.',
      'எதிர்பாராத இணைப்புகளை கிளிக் செய்யாமல் அதிகாரப்பூர்வ செயலி மூலம் உறுதிப்படுத்தவும்.',
    ],
    exampleLabel: 'Core Defense',
  },
  {
    slug: 'protect-otp',
    topicOrder: 2,
    titleEn: 'Why OTPs Must Always Remain Private',
    titleSi: 'OTP අංකය සැමවිටම රහසක් ලෙස තබාගත යුත්තේ ඇයි',
    titleTa: 'OTP குறியீடுகளை ஏன் எப்போதும் ரகசியமாக வைத்திருக்க வேண்டும்',
    summaryEn:
      'A One-Time Password (OTP) acts as your digital signature. Sharing it lets scammers approve bank transfers or hijack WhatsApp.',
    summarySi:
      'OTP අංකය ඔබේ ඩිජිටල් අත්සනයි. එය වෙනත් කෙනෙකුට ලබාදීමෙන් ඔවුන්ට මුදල් මාරු කිරීමට හෝ ඔබේ WhatsApp ගිණුම පැහැරගැනීමට හැකිය.',
    summaryTa:
      'OTP என்பது உங்கள் டிஜிட்டல் கையொப்பம் போன்றது. அதைப் பகிர்வதால் மோசடியாளர்கள் பணப் பரிமாற்றம் செய்யவோ WhatsApp கணக்கை எடுத்துக்கொள்ளவோ முடியும்.',
    stepsEn: [
      'Banks and support agents will never ask for your OTP over phone or SMS.',
      'Read the full SMS text carefully—check the merchant name and amount.',
      'Turn on Two-Step Verification PIN inside WhatsApp Settings.',
    ],
    stepsSi: [
      'කිසිදු බැංකුවක් හෝ ආයතනයක් දුරකථනයෙන් ඔබේ OTP අංකය ඉල්ලන්නේ නැත.',
      'ලැබෙන SMS පණිවිඩයේ සඳහන් ආයතනය සහ මුදල හොඳින් කියවන්න.',
      'WhatsApp සැකසුම් තුළ Two-Step Verification සක්‍රීය කරන්න.',
    ],
    stepsTa: [
      'வங்கிகளும் ஆதரவு ஊழியர்களும் ஒருபோதும் உங்கள் OTP எண்ணைக் கேட்க மாட்டார்கள்.',
      'வந்த SMS செய்தியில் உள்ள வணிகப் பெயர் மற்றும் தொகையை முழுமையாகப் படிக்கவும்.',
      'WhatsApp அமைப்புகளில் Two-Step Verification PIN ஐ இயக்கவும்.',
    ],
    exampleLabel: 'Account Protection',
  },
  {
    slug: 'fake-bank-messages',
    topicOrder: 3,
    titleEn: 'How Fake Bank Alerts Work',
    titleSi: 'ව්‍යාජ බැංකු පණිවිඩ ක්‍රියාත්මක වන ආකාරය',
    titleTa: 'போலி வங்கி செய்திகள் எவ்வாறு செயல்படுகின்றன',
    summaryEn:
      'Scammers spoof official-sounding sender names and claim your account is frozen or KYC expired to rush you onto a clone login page.',
    summarySi:
      'වංචාකරුවන් නිල බැංකු නාමයන්ට සමාන නම් භාවිතා කර ගිණුම අත්හිටුවන බව පවසමින් ව්‍යාජ වෙබ් අඩවි වෙත ඔබව යොමු කරයි.',
    summaryTa:
      'மோசடியாளர்கள் அதிகாரப்பூர்வ வங்கிப் பெயர்களைப் போல் நடித்து, கணக்கு முடக்கப்படும் எனக் கூறி போலி இணையதளத்திற்கு அழைத்துச் செல்கின்றனர்.',
    stepsEn: [
      'Look carefully at the web domain—official Sri Lankan banks use domains like .lk or verified .com addresses.',
      'Ignore SMS threats demanding card numbers, PINs, or CVV codes.',
      'Contact your nearest branch or hotline on the back of your card.',
    ],
    stepsSi: [
      'වෙබ් ලිපිනය හොඳින් පරීක්ෂා කරන්න—ශ්‍රී ලංකාවේ නිල බැංකු .lk හෝ තහවුරු කළ වෙබ් අඩවි භාවිතා කරයි.',
      'කාඩ් අංක, PIN හෝ CVV ඉල්ලන SMS පණිවිඩ නොසලකා හරින්න.',
      'ඔබේ කාඩ්පතේ පිටුපස ඇති නිල දුරකථන අංකයෙන් බැංකුව අමතන්න.',
    ],
    stepsTa: [
      'இணைய முகவரியை கவனமாகச் சரிபார்க்கவும்—அதிகாரப்பூர்வ வங்கிகள் .lk அல்லது உறுதிப்படுத்தப்பட்ட தளங்களைப் பயன்படுத்துகின்றன.',
      'அட்டை எண், PIN அல்லது CVV கேட்கும் SMS மிரட்டல்களைப் புறக்கணிக்கவும்.',
      'உங்கள் அட்டையின் பின்புறம் உள்ள அதிகாரப்பூர்வ எண்ணை அழைக்கவும்.',
    ],
    exampleLabel: 'Banking Safety',
  },
  {
    slug: 'suspicious-urls',
    topicOrder: 4,
    titleEn: 'How to Spot Suspicious URLs',
    titleSi: 'සැකසහිත වෙබ් සබැඳි (URL) හඳුනාගන්නා ආකාරය',
    titleTa: 'சந்தேகத்திற்குரிய இணைய முகவரிகளை (URL) கண்டறிவது எப்படி',
    summaryEn:
      'Deceptive links hide behind shorteners, extra subdomains, raw IP addresses, or misspelled brand names.',
    summarySi:
      'වංචනික සබැඳි කෙටි කළ ලිපින, අමතර උප-වසම් (subdomains), IP ලිපින හෝ වැරදි ලෙස ලියූ ආයතන නම් පිටුපස සැඟවී ඇත.',
    summaryTa:
      'ஏமாற்று இணைப்புகள் சுருக்கப்பட்ட URLகள், கூடுதல் துணை டொமைன்கள், IP முகவரிகள் அல்லது தவறான பெயர்களின் பின்னால் மறைந்திருக்கும்.',
    stepsEn: [
      'Inspect the real root domain right before the first single slash (/).',
      'Be cautious of .xyz, .top, .click, and shortened links in bank or courier texts.',
      'Paste suspicious links into CyberGuard URL Checker instead of opening them.',
    ],
    stepsSi: [
      'පළමු ඇල ඉරට (/) කලින් ඇති සැබෑ මූලික වෙබ් ලිපිනය හොඳින් පරීක්ෂා කරන්න.',
      '.xyz, .top, .click වැනි සැකසහිත ලිපින හා කෙටි කළ සබැඳි ගැන ප්‍රවේශම් වන්න.',
      'සබැඳිය විවෘත නොකර CyberGuard URL Checker මගින් පරීක්ෂා කරන්න.',
    ],
    stepsTa: [
      'முதல் சாய்வு கோட்டிற்கு (/) முன்புள்ள உண்மையான முதன்மை டொமைனைச் சரிபார்க்கவும்.',
      '.xyz, .top, .click மற்றும் சுருக்கப்பட்ட இணைப்புகள் குறித்து எச்சரிக்கையாக இருங்கள்.',
      'சந்தேகமான இணைப்பைத் திறக்காமல் CyberGuard URL Checker இல் சோதிக்கவும்.',
    ],
    exampleLabel: 'Link Inspection',
  },
  {
    slug: 'avoid-job-scams',
    topicOrder: 5,
    titleEn: 'Avoiding Online Job & Task Scams',
    titleSi: 'මාර්ගගත රැකියා වංචා වලින් ආරක්ෂා වීම',
    titleTa: 'ஆன்லைன் வேலை மற்றும் பணி மோசடிகளைத் தவிர்ப்பது',
    summaryEn:
      'Unrealistic pay for liking videos or rating products often escalates into prepaid deposit demands via Telegram or WhatsApp.',
    summarySi:
      'වීඩියෝ වලට කැමති වීම වැනි පහසු කටයුතු වලින් විශාල මුදලක් ලබාදෙන බව පවසා පසුව තැන්පතු මුදල් ලබාගැනීමට උත්සාහ කරයි.',
    summaryTa:
      'வீடியோக்களுக்கு லைக் போடுவது போன்ற எளிய பணிகளுக்கு அதிக சம்பளம் தருவதாகக் கூறி டெலிகிராம் மூலம் முன்பணம் கேட்கின்றனர்.',
    stepsEn: [
      'Treat "guaranteed daily income with no experience" claims as high risk.',
      'Never send money to "unlock" earned salary or bonus balances.',
      'Verify overseas employment offers with Sri Lanka Bureau of Foreign Employment (SLBFE).',
    ],
    stepsSi: [
      'අත්දැකීම් නොමැතිව දිනපතා විශාල ආදායම් ලබාදෙන බව කියන පොරොන්දු ගැන සැක කරන්න.',
      'උපයාගත් වැටුප් නිදහස් කිරීමට මුදල් තැන්පත් නොකරන්න.',
      'විදේශ රැකියා පිළිබඳව විදේශ සේවා නියුක්ති කාර්යාංශය (SLBFE) හරහා තහවුරු කරගන්න.',
    ],
    stepsTa: [
      'அனுபவமின்றி தினமும் அதிக வருமானம் என்ற வாக்குறுதிகளை நம்ப வேண்டாம்.',
      'சம்பளத்தைப் பெற முன்பணம் அல்லது கட்டணம் செலுத்த வேண்டாம்.',
      'வெளிநாட்டு வேலைகளை SLBFE அதிகாரப்பூர்வ வழியில் உறுதிப்படுத்தவும்.',
    ],
    exampleLabel: 'Job Safety',
  },
  {
    slug: 'report-scams',
    topicOrder: 6,
    titleEn: 'How to Report Suspicious Messages',
    titleSi: 'සැකසහිත පණිවිඩ වාර්තා කරන ආකාරය',
    titleTa: 'சந்தேகத்திற்குரிய செய்திகளைப் புகாரளிப்பது எப்படி',
    summaryEn:
      'If you encounter a scam or lose funds, act quickly to alert your bank and national cyber authorities in Sri Lanka.',
    summarySi:
      'ඔබට වංචා පණිවිඩයක් ලැබුණහොත් හෝ මුදල් අහිමි වූයේ නම් වහාම ඔබේ බැංකුව සහ නිල සයිබර් ආරක්ෂණ ආයතන දැනුවත් කරන්න.',
    summaryTa:
      'மோசடி செய்தி கிடைத்தால் அல்லது பணம் இழந்தால், உடனடியாக உங்கள் வங்கி மற்றும் தேசிய சைபர் பாதுகாப்பு அமைப்புகளுக்குத் தெரிவிக்கவும்.',
    stepsEn: [
      'If money or card details were exposed, contact your bank immediately to block the card.',
      'Report cyber incidents to Sri Lanka CERT|CC (cert.gov.lk) or the Police Cyber Crime unit.',
      'Submit an anonymized copy to CyberGuard Community Reports to help improve multilingual detection.',
    ],
    stepsSi: [
      'මුදල් හෝ කාඩ් තොරතුරු හෙළි වූයේ නම් වහාම බැංකුව අමතා කාඩ්පත අවහිර කරන්න.',
      'ශ්‍රී ලංකා CERT|CC (cert.gov.lk) හෝ පොලිස් සයිබර් අපරාධ ඒකකයට වාර්තා කරන්න.',
      'බහුභාෂා හඳුනාගැනීම වැඩිදියුණු කිරීමට පුද්ගලික තොරතුරු ඉවත් කර CyberGuard වෙත වාර්තා කරන්න.',
    ],
    stepsTa: [
      'பணம் அல்லது அட்டை விவரங்கள் பகிரப்பட்டிருந்தால் உடனடியாக வங்கியை அழைத்து அட்டையை முடக்கவும்.',
      'Sri Lanka CERT|CC (cert.gov.lk) அல்லது பொலிஸ் சைபர் குற்றப் பிரிவில் புகார் செய்யவும்.',
      'பன்மொழி கண்டறிதலை மேம்படுத்த தனிப்பட்ட விவரங்களை நீக்கி CyberGuard இல் சமர்ப்பிக்கவும்.',
    ],
    exampleLabel: 'Incident Response',
  },
];

export const SEED_DEMO_SCANS = [
  {
    scanType: 'message',
    sourceChannel: 'sms',
    messagePreview: 'BOC Alert: Account suspended in 24h. Verify OTP [REDACTED] at http://boc-verify.xyz',
    detectedLanguage: 'en',
    riskCategory: 'High',
    riskScore: 89,
    modelConfidence: 87,
    scamCategory: 'OTP Theft Scam',
    triggeredRules: ['R01', 'R05', 'R06', 'R07', 'R09'],
    suspiciousPhrases: ['suspended', '24h', 'OTP', 'http://boc-verify.xyz'],
    explanation: 'Combines bank impersonation, urgency, account suspension threats, an OTP request, and an unofficial URL.',
    recommendation: 'Do not share your OTP or click the link. Contact Bank of Ceylon directly via official channels.',
    daysAgo: 6,
  },
  {
    scanType: 'message',
    sourceChannel: 'whatsapp',
    messagePreview: 'Oyage banku ginuma adama block wei! Ikmanata OTP eka ewanna http://boc-alert.top',
    detectedLanguage: 'singlish',
    riskCategory: 'High',
    riskScore: 91,
    modelConfidence: 82,
    scamCategory: 'OTP Theft Scam',
    triggeredRules: ['R01', 'R05', 'R06', 'R07', 'R09'],
    suspiciousPhrases: ['block wei', 'Ikmanata', 'OTP eka ewanna', 'boc-alert.top'],
    explanation: 'Singlish banking alert creating panic and asking for an OTP through an unverified .top domain.',
    recommendation: 'Never share your OTP via WhatsApp. Confirm account status inside your official banking app.',
    daysAgo: 5,
  },
  {
    scanType: 'message',
    sourceChannel: 'sms',
    messagePreview: 'සුභ පැතුම්! ඔබ රුපියල් ලක්ෂ 5 ක ලොතරැයි ත්‍යාගය දිනාගෙන ඇත. ගාස්තුව ගෙවන්න.',
    detectedLanguage: 'si',
    riskCategory: 'High',
    riskScore: 78,
    modelConfidence: 84,
    scamCategory: 'Prize & Lottery Scam',
    triggeredRules: ['R02', 'R03'],
    suspiciousPhrases: ['සුභ පැතුම්', 'දිනාගෙන ඇත', 'ගාස්තුව ගෙවන්න'],
    explanation: 'Unsolicited Sinhala lottery prize claim demanding an advance fee payment.',
    recommendation: 'Do not transfer money to claim unexpected prizes.',
    daysAgo: 4,
  },
  {
    scanType: 'message',
    sourceChannel: 'whatsapp',
    messagePreview: 'Unga vanki kanakku udane mudakkapadum. OTP sollunga http://bank-check.xyz',
    detectedLanguage: 'tanglish',
    riskCategory: 'High',
    riskScore: 86,
    modelConfidence: 80,
    scamCategory: 'OTP Theft Scam',
    triggeredRules: ['R01', 'R05', 'R06', 'R07', 'R09'],
    suspiciousPhrases: ['mudakkapadum', 'udane', 'OTP sollunga', 'bank-check.xyz'],
    explanation: 'Tanglish threat of immediate account blocking requesting an OTP via a suspicious domain.',
    recommendation: 'Ignore the request and contact your bank directly using official phone numbers.',
    daysAgo: 4,
  },
  {
    scanType: 'message',
    sourceChannel: 'social',
    messagePreview: 'Work from home! Simple YouTube tasks. Earn Rs. 12,000 daily. Message our Telegram HR.',
    detectedLanguage: 'en',
    riskCategory: 'Medium',
    riskScore: 61,
    modelConfidence: 76,
    scamCategory: 'Fake Job Recruitment',
    triggeredRules: ['R10'],
    suspiciousPhrases: ['Work from home', 'YouTube tasks', 'Earn Rs. 12,000 daily', 'Telegram'],
    explanation: 'Matches common task-based recruitment lures promising unrealistic daily income.',
    recommendation: 'Do not pay registration or task deposits for unsolicited Telegram job offers.',
    daysAgo: 3,
  },
  {
    scanType: 'message',
    sourceChannel: 'sms',
    messagePreview: 'உங்கள் பார்சல் தவறான முகவரி காரணமாக நிறுத்தப்பட்டுள்ளது. சுங்கக் கட்டணம் செலுத்தவும்.',
    detectedLanguage: 'ta',
    riskCategory: 'Medium',
    riskScore: 58,
    modelConfidence: 78,
    scamCategory: 'Delivery & Parcel Scam',
    triggeredRules: ['R03', 'R11'],
    suspiciousPhrases: ['பார்சல்', 'தவறான முகவரி', 'சுங்கக் கட்டணம்'],
    explanation: 'Tamil parcel-held notice asking for a customs/redelivery fee payment.',
    recommendation: 'Verify tracking numbers only on official courier websites.',
    daysAgo: 2,
  },
  {
    scanType: 'message',
    sourceChannel: 'whatsapp',
    messagePreview: 'URGENT BOC Alert: ඔබේ account eka suspended wei! Verify karanna OTP eka ewanna.',
    detectedLanguage: 'mixed',
    riskCategory: 'High',
    riskScore: 84,
    modelConfidence: 81,
    scamCategory: 'OTP Theft Scam',
    triggeredRules: ['R01', 'R05', 'R07', 'R09'],
    suspiciousPhrases: ['URGENT', 'BOC Alert', 'suspended wei', 'OTP eka ewanna'],
    explanation: 'Code-mixed English/Sinhala/Singlish message combining urgency, suspension threat, and OTP harvesting.',
    recommendation: 'Never disclose OTP codes or respond to urgent account verification messages.',
    daysAgo: 1,
  },
  {
    scanType: 'message',
    sourceChannel: 'email',
    messagePreview: 'Security reminder: We will never ask for your OTP, ATM PIN, or password via SMS.',
    detectedLanguage: 'en',
    riskCategory: 'Low',
    riskScore: 8,
    modelConfidence: 89,
    scamCategory: 'No Scam Category Detected',
    triggeredRules: [],
    suspiciousPhrases: [],
    explanation: 'Protective security-awareness notice warning users not to share credentials.',
    recommendation: 'No action needed; always follow this guidance.',
    daysAgo: 1,
  },
  {
    scanType: 'message',
    sourceChannel: 'whatsapp',
    messagePreview: 'Machan heta ude campus enawada? Lecture notes tika mata denna puluwanda.',
    detectedLanguage: 'singlish',
    riskCategory: 'Low',
    riskScore: 5,
    modelConfidence: 88,
    scamCategory: 'No Scam Category Detected',
    triggeredRules: [],
    suspiciousPhrases: [],
    explanation: 'Normal conversational Singlish message with no scam or phishing indicators.',
    recommendation: 'No threat indicators detected.',
    daysAgo: 0,
  },
  {
    scanType: 'message',
    sourceChannel: 'sms',
    messagePreview: 'Hi team, please find attached the Q3 project schedule. Meeting tomorrow at 10 AM.',
    detectedLanguage: 'en',
    riskCategory: 'Low',
    riskScore: 4,
    modelConfidence: 92,
    scamCategory: 'No Scam Category Detected',
    triggeredRules: [],
    suspiciousPhrases: [],
    explanation: 'Standard workplace scheduling message without suspicious links or credential requests.',
    recommendation: 'No threat indicators detected.',
    daysAgo: 0,
  },
];
