import type { DetectionRuleConfig } from './types.ts';

export const SCAM_CATEGORY_LABELS: Record<string, string> = {
  banking: 'Banking Scam',
  otp: 'OTP Theft Scam',
  prize_lottery: 'Prize & Lottery Scam',
  fake_job: 'Fake Job Recruitment',
  delivery: 'Delivery & Parcel Scam',
  government: 'Government Impersonation',
  online_payment: 'Online Payment Scam',
  investment: 'Investment & Financial Scam',
  legitimate: 'No Scam Category Detected',
};

export const DEFAULT_RULES: DetectionRuleConfig[] = [
  {
    ruleId: 'R01',
    name: 'Urgency Detection',
    description:
      'Detects high-pressure countdowns and urgent action phrasing used to prevent victims from verifying the message.',
    supportedLanguages: ['en', 'si', 'ta', 'singlish', 'tanglish'],
    patterns: {
      en: [
        'urgent', 'immediately', 'act now', 'within 24 hours', 'within 1 hour',
        'final warning', 'last chance', 'expires today', 'right now', 'do not delay',
        'action required', 'respond immediately', 'limited time',
      ],
      si: [
        'වහාම', 'ඉක්මනින්', 'දැන්ම', 'අවසාන අවස්ථාව', 'පැය 24', 'අවසන් නිවේදනය', 'ප්‍රමාද නොවන්න',
      ],
      ta: [
        'உடனடியாக', 'உடனே', 'இப்போதே', 'கடைசி வாய்ப்பு', '24 மணி நேர', 'அவசரம்', 'தாமதிக்க வேண்டாம்',
      ],
      singlish: [
        'ikmanata', 'ikmanin', 'danma', 'adama', 'wahama', 'paya 24', 'awasan awasthawa',
        'awasan niwedanaya', 'pramada wenna epa', 'me danma',
      ],
      tanglish: [
        'udane', 'udanadi', 'ippove', 'avasaram', 'kadasai vaippu', '24 mani',
        'thamadikka vendam', 'indru iravu',
      ],
    },
    riskWeight: 14,
    categorySlug: 'banking',
    example: 'URGENT: Respond within 24 hours or lose access immediately.',
    explanation: 'Creates artificial time pressure so the recipient acts before verifying the sender.',
    isActive: true,
  },
  {
    ruleId: 'R02',
    name: 'Prize and Lottery Scams',
    description:
      'Identifies unsolicited claims of winning cash prizes, mobile raffles, Dialog/Mobitel draws, or lotteries.',
    supportedLanguages: ['en', 'si', 'ta', 'singlish', 'tanglish'],
    patterns: {
      en: [
        'congratulations', 'you have won', 'you won', 'lottery', 'lucky winner',
        'cash prize', 'claim your prize', 'mega draw', 'jackpot', 'selected winner',
        'free voucher', 'gift card', 'million rupees', 'lakhs won',
      ],
      si: [
        'සුභ පැතුම්', 'සුබ පැතුම්', 'දිනාගෙන ඇත', 'දිනා ඇත', 'ලොතරැයි', 'ත්‍යාගය',
        'වාසනාවන්ත', 'ලක්ෂ', 'දිනුම්', 'ලැබී ඇත',
      ],
      ta: [
        'வாழ்த்துக்கள்', 'வெற்றி பெற்றுள்ளீர்கள்', 'பரிசு', 'லாட்டரி', 'லட்சம்', 'ரொக்கப் பரிசு',
        'அதிர்ஷ்டசாலி', 'குலுக்கல்',
      ],
      singlish: [
        'suba pathum', 'subha pathum', 'oba dinagena', 'dinagena atha', 'dina atha',
        'dinna', 'dinum', 'thaagi', 'thagi', 'lotarai', 'laksha', 'wasanawantha',
        'cash prize', 'prize eka', 'dinapu',
      ],
      tanglish: [
        'vazhthukkal', 'valthukkal', 'parisu', 'vetri', 'kidaithulladhu', 'kidaichiduchu',
        'lottery', 'laksham', 'athirshta', 'parisu panam', 'jeichitinga',
      ],
    },
    riskWeight: 22,
    categorySlug: 'prize_lottery',
    example: 'Suba pathum! Oba Rs. 500,000 thagi dinagena atha. Claim karanna link eka click karanna.',
    explanation: 'Promises an unexpected prize or lottery payout to lure victims into paying fees or disclosing bank details.',
    isActive: true,
  },
  {
    ruleId: 'R03',
    name: 'Financial Requests',
    description:
      'Flags requests for money transfers, registration fees, advance deposits, eZ Cash, or bank transfers to strangers.',
    supportedLanguages: ['en', 'si', 'ta', 'singlish', 'tanglish'],
    patterns: {
      en: [
        'send money', 'transfer money', 'transfer fee', 'processing fee', 'registration fee',
        'advance payment', 'deposit rs', 'pay rs', 'ez cash', 'mcash', 'wire transfer',
        'refundable deposit', 'release fee', 'clearance fee', 'customs fee', 'send lkr',
      ],
      si: [
        'මුදල් එවන්න', 'මුදල් තැන්පත්', 'ගාස්තුව ගෙවන්න', 'ලියාපදිංචි ගාස්තු', 'සල්ලි එවන්න',
        'සල්ලි දාන්න', 'ගෙවීමක් කරන්න', 'ඉතිරි මුදල',
      ],
      ta: [
        'பணம் அனுப்புங்கள்', 'பணம் செலுத்த', 'கட்டணம் செலுத்து', 'முன்பணம்', 'பதிவு கட்டணம்',
        'வங்கிக்கு அனுப்ப', 'காசு அனுப்பு',
      ],
      singlish: [
        'salli ewanna', 'salli danna', 'mudal ewanna', 'mudal danna', 'gasthuwa gewanna',
        'registration fee', 'deposit karanna', 'transfer karanna', 'ez cash karanna',
        'lkr danna', 'advance eka', 'gewanna one',
      ],
      tanglish: [
        'panam anuppu', 'panam anuppunga', 'kaasu anuppu', 'munpanam', 'kattanam selutha',
        'deposit pannunga', 'transfer pannunga', 'account ku anuppunga',
      ],
    },
    riskWeight: 20,
    categorySlug: 'online_payment',
    example: 'Processing fee Rs. 2,500 eZ Cash karanna. Passay Rs. 250,000 transfer wenawa.',
    explanation: 'Requests an upfront payment, fee, or direct transfer that scammers typically cannot be traced back from.',
    isActive: true,
  },
  {
    ruleId: 'R04',
    name: 'Password Requests',
    description:
      'Detects attempts to harvest login passwords, online banking PINs, ATM PINs, or CVV security numbers.',
    supportedLanguages: ['en', 'si', 'ta', 'singlish', 'tanglish'],
    patterns: {
      en: [
        'password', 'passcode', 'enter your pin', 'share your pin', 'atm pin',
        'cvv', 'security code', 'login credentials', 'username and password',
        'card number', 'reset password here',
      ],
      si: [
        'මුරපදය', 'රහස් අංකය', 'පින් අංකය', 'කාඩ් අංකය', 'cvv අංකය', 'මුරපදය එවන්න',
      ],
      ta: [
        'கடவுச்சொல்', 'ரகசிய எண்', 'பின் எண்', 'அட்டை எண்', 'கடவுச்சொல்லை அனுப்பவும்',
      ],
      singlish: [
        'password eka', 'murapadaya', 'pin number', 'pin ankaya', 'atm pin',
        'rahas ankaya', 'card number', 'cvv eka', 'password ewanna', 'login details',
      ],
      tanglish: [
        'password anuppunga', 'password sollunga', 'ragasiya en', 'pin number', 'card number',
        'cvv number', 'atm pin', 'kadavu sol',
      ],
    },
    riskWeight: 28,
    categorySlug: 'banking',
    example: 'Please verify your account by replying with your ATM PIN and online banking password.',
    explanation: 'Legitimate Sri Lankan banks and services never ask for your password, PIN, or CVV via SMS or chat.',
    isActive: true,
  },
  {
    ruleId: 'R05',
    name: 'OTP Requests',
    description:
      'Identifies explicit requests to share, forward, confirm, or enter a One-Time Password (OTP) or 6-digit verification code.',
    supportedLanguages: ['en', 'si', 'ta', 'singlish', 'tanglish'],
    patterns: {
      en: [
        'otp', 'one time password', 'one-time password', 'verification code',
        '6-digit code', '6 digit code', '4-digit code', 'send the code', 'share otp',
        'forward the code', 'tell us the otp', 'read back the code', 'whatsapp code',
        'sms code',
      ],
      si: [
        'otp අංකය', 'එක්වරක් භාවිත', 'තහවුරු කිරීමේ කේතය', 'අංක 6', 'කේතය එවන්න',
        'otp එක එවන්න', 'කේතය කියන්න',
      ],
      ta: [
        'otp எண்', 'ஒரு முறை கடவுச்சொல்', 'சரிபார்ப்பு குறியீடு', 'குறியீட்டை அனுப்பு',
        '6 இலக்க', 'otp சொல்லுங்க', 'otp அனுப்பவும்',
      ],
      singlish: [
        'otp eka', 'otp ankaya', 'otp ewanna', 'otp kiyanna', 'code eka ewanna',
        'code eka danna', 'verify code', '6 digit code', 'sms code', 'ekawarak',
      ],
      tanglish: [
        'otp sollunga', 'otp anuppunga', 'otp kudu', 'code sollunga', 'code anuppu',
        'verification code', 'sms code', '6 ilakka',
      ],
    },
    riskWeight: 32,
    categorySlug: 'otp',
    example: 'Oyage phone ekata apu 6-digit OTP eka ikmanata apita ewanna account eka active karanna.',
    explanation: 'Scammers request your OTP to hijack banking apps, authorize card payments, or take over WhatsApp accounts.',
    isActive: true,
  },
  {
    ruleId: 'R06',
    name: 'Suspicious URL Patterns',
    description:
      'Flags shortened links, raw IP URLs, suspicious top-level domains, and deceptive verification subdomains inside messages.',
    supportedLanguages: ['en', 'si', 'ta', 'singlish', 'tanglish'],
    patterns: {
      en: [
        'bit.ly/', 'tinyurl.com/', 't.co/', 'rb.gy/', 'is.gd/', 'cutt.ly/', 'shorturl.at/',
        '.xyz', '.top', '.click', '.tk', '.ml', '.cf', '.zip', 'verify-login',
        'secure-update', 'account-verify', 'click the link', 'tap link', 'open this link',
      ],
      si: ['ලින්ක් එක ක්ලික්', 'මෙම සබැඳිය', 'සබැඳියට පිවිසෙන්න', 'ලින්ක් එකෙන්'],
      ta: ['இணைப்பை கிளிக்', 'லிங்கை கிளிக்', 'இந்த இணைப்பில்', 'இணைப்பை திறக்க'],
      singlish: ['link eka click', 'link eken yanna', 'me link eka', 'link ekata gihin', 'tap karanna'],
      tanglish: ['link click pannunga', 'indha link', 'link la ponga', 'link open pannunga'],
    },
    riskWeight: 20,
    categorySlug: 'banking',
    example: 'Verify here immediately: http://boc-security-check.xyz/login',
    explanation: 'Messages containing unverified, shortened, or lookalike URLs frequently redirect to phishing login pages.',
    isActive: true,
  },
  {
    ruleId: 'R07',
    name: 'Bank Impersonation',
    description:
      'Detects references to major Sri Lankan banks and mobile wallets combined with verification or account action triggers.',
    supportedLanguages: ['en', 'si', 'ta', 'singlish', 'tanglish'],
    patterns: {
      en: [
        'bank of ceylon', 'boc', 'commercial bank', 'combank', 'sampath bank', 'sampath vishwa',
        'hnb', 'hatton national', 'peoples bank', "people's bank", 'nsb', 'seylan',
        'dfcc', 'ndb bank', 'ntb', 'frimi', 'genie', 'kyc update', 'card team', 'bank alert',
      ],
      si: [
        'ලංකා බැංකුව', 'මහජන බැංකුව', 'කොමර්ෂල් බැංකුව', 'සම්පත් බැංකුව', 'බැංකු ගිණුම',
        'බැංකුවෙන්', 'ගිණුම යාවත්කාලීන', 'kyc යාවත්කාලීන',
      ],
      ta: [
        'இலங்கை வங்கி', 'மக்கள் வங்கி', 'வங்கி கணக்கு', 'வங்கி சார்பாக', 'கமர்ஷியல் வங்கி',
        'சம்பத் வங்கி', 'கேஒய்சி', 'kyc புதுப்பிக்க',
      ],
      singlish: [
        'lanka bankuwa', 'mahajana bankuwa', 'banku ginuma', 'ginuma update', 'boc alert',
        'sampath vishwa', 'combank alert', 'hnb digital', 'frimi account', 'kyc update karanna',
      ],
      tanglish: [
        'vanki kanakku', 'bank account', 'ungal bank', 'ilankai vanki', 'kyc update pannunga',
        'account update', 'vangi alert',
      ],
    },
    riskWeight: 14,
    categorySlug: 'banking',
    example: 'BOC Alert: Your Bank of Ceylon account KYC is expired. Update via link.',
    explanation: 'Attackers routinely impersonate trusted Sri Lankan banks to appear authoritative and gain compliance.',
    isActive: true,
  },
  {
    ruleId: 'R08',
    name: 'Government Impersonation',
    description:
      'Flags impersonation of Sri Lankan government agencies, tax departments, police, customs, or welfare programs.',
    supportedLanguages: ['en', 'si', 'ta', 'singlish', 'tanglish'],
    patterns: {
      en: [
        'inland revenue', 'ird', 'sri lanka police', 'cid', 'central bank', 'cbsl',
        'customs', 'immigration', 'aswesuma', 'samurdhi', 'government grant', 'subsidy',
        'legal notice', 'court summons', 'tax refund', 'slcert', 'national identity',
      ],
      si: [
        'අස්වැසුම', 'සමෘද්ධි', 'ශ්‍රී ලංකා පොලිසිය', 'දේශීය ආදායම්', 'රජයේ දීමනාව',
        'මහ බැංකුව', 'රේගුව', 'නීතිමය පියවර', 'වරෙන්තු',
      ],
      ta: [
        'அஸ்வெசும', 'சமுர்த்தி', 'இலங்கை பொலிஸ்', 'அரசு உதவித்தொகை', 'சுங்கத்துறை',
        'வரி திருப்பி', 'சட்ட நடவடிக்கை', 'மத்திய வங்கி',
      ],
      singlish: [
        'aswesuma', 'samurdhi', 'rajaye dimanawa', 'polisiya', 'neethimaya', 'reguwa',
        'tax refund', 'maha bankuwa', 'government sahana',
      ],
      tanglish: [
        'aswesuma', 'samurdhi', 'arasu udhavi', 'police', 'sattapadi', 'tax refund',
        'sungathurai',
      ],
    },
    riskWeight: 18,
    categorySlug: 'government',
    example: 'Aswesuma subsidy approved! Enter your bank account and NIC to claim Rs. 15,000.',
    explanation: 'Impersonating government agencies or welfare schemes exploits fear of legal trouble or hope of financial relief.',
    isActive: true,
  },
  {
    ruleId: 'R09',
    name: 'Account Suspension Threats',
    description:
      'Detects threats that a bank account, ATM card, SIM, WhatsApp, or online profile will be blocked, frozen, or closed.',
    supportedLanguages: ['en', 'si', 'ta', 'singlish', 'tanglish'],
    patterns: {
      en: [
        'account suspended', 'will be suspended', 'will be blocked', 'account blocked',
        'account frozen', 'deactivated', 'will be closed', 'card blocked', 'sim blocked',
        'temporarily locked', 'restricted access', 'unusual login', 'unauthorized access',
        'avoid suspension', 'stop deactivation',
      ],
      si: [
        'අත්හිටුවනු', 'අවහිර කරනු', 'වසා දමනු', 'අක්‍රිය', 'බ්ලොක් වෙයි', 'බ්ලොක් කර',
        'ගිණුම නවතා', 'සීමා කර ඇත',
      ],
      ta: [
        'முடக்கப்படும்', 'நிறுத்தப்படும்', 'தடை செய்யப்படும்', 'கணக்கு முடக்கம்',
        'மூடப்படும்', 'செயலிழக்க', 'பிளாக் செய்யப்படும்',
      ],
      singlish: [
        'block wei', 'block karanawa', 'block wela', 'ahiri wei', 'wasa damanu',
        'akriya wei', 'suspend wei', 'ginuma lock', 'nawathanawa', 'card eka block',
      ],
      tanglish: [
        'mudakkapadum', 'block aagum', 'block aayidum', 'niruthapadum', 'thadai seiyapadum',
        'close aagum', 'lock aayidum', 'kanakku mudakkam',
      ],
    },
    riskWeight: 22,
    categorySlug: 'banking',
    example: 'Oyage banku ginuma adama block wei. Avoid karanna danma verify karanna.',
    explanation: 'Threats of sudden account closure aim to trigger panic so victims skip normal safety checks.',
    isActive: true,
  },
  {
    ruleId: 'R10',
    name: 'Fake Job Offers',
    description:
      'Identifies unrealistic remote/part-time job offers, WhatsApp task scams, or overseas work offers requiring upfront fees.',
    supportedLanguages: ['en', 'si', 'ta', 'singlish', 'tanglish'],
    patterns: {
      en: [
        'work from home', 'part time job', 'part-time job', 'earn daily', 'per day',
        'no experience needed', 'simple tasks', 'like and subscribe', 'youtube task',
        'telegram job', 'whatsapp recruiter', 'data entry job', 'guaranteed salary',
        'daily income', 'foreign job visa', 'earn rs',
      ],
      si: [
        'නිවසේ සිට', 'අමතර ආදායමක්', 'දිනකට රු', 'පහසු රැකියාවක්', 'අත්දැකීම් අවශ්‍ය නැත',
        'පාට් ටයිම්', 'ටෙලිග්‍රෑම් රැකියා', 'මාසික වැටුප්',
      ],
      ta: [
        'வீட்டிலிருந்து வேலை', 'பகுதி நேர வேலை', 'தினமும் சம்பாதிக்க', 'அனுபவம் தேவையில்லை',
        'எளிய வேலை', 'டெலிகிராம் வேலை', 'மாத சம்பளம்',
      ],
      singlish: [
        'gedara idan', 'niwase sita', 'dina patha', 'dinakata rs', 'part time job',
        'easy job', 'rakiyawak', 'athdakim awashya na', 'amathara adayamak', 'telegram task',
      ],
      tanglish: [
        'veetla irundhu', 'veetla velai', 'part time velai', 'dinamum sambadhika',
        'daily income', 'anubavam thevai illai', 'easy velai', 'telegram velai',
      ],
    },
    riskWeight: 20,
    categorySlug: 'fake_job',
    example: 'Work from home! Simple YouTube tasks. Earn Rs. 12,000 daily. Message our Telegram HR.',
    explanation: 'Task-based and remote recruitment scams lure victims with inflated daily pay before demanding prepaid task deposits.',
    isActive: true,
  },
  {
    ruleId: 'R11',
    name: 'Delivery Payment Scams',
    description:
      'Flags fake courier notifications about held parcels, incomplete addresses, or small customs/redelivery payments.',
    supportedLanguages: ['en', 'si', 'ta', 'singlish', 'tanglish'],
    patterns: {
      en: [
        'parcel held', 'package held', 'delivery failed', 'incomplete address',
        'wrong address', 'redelivery fee', 'courier', 'sri lanka post', 'sl post',
        'dhl', 'aramex', 'koombiyo', 'domex', 'customs clearance', 'update address',
        'pending package', 'claim your parcel',
      ],
      si: [
        'පාර්සලය', 'බෙදාහැරීම අසාර්ථකයි', 'ලිපිනය වැරදියි', 'ශ්‍රී ලංකා තැපැල්',
        'කුරියර්', 'රේගු ගාස්තු', 'ලිපිනය යාවත්කාලීන',
      ],
      ta: [
        'பார்சல்', 'விநியோகம் தோல்வி', 'தவறான முகவரி', 'இலங்கை தபால்', 'கூரியர்',
        'சுங்கக் கட்டணம்', 'முகவரியை புதுப்பிக்க',
      ],
      singlish: [
        'parsalaya', 'paarsalaya', 'parcel eka', 'address eka waradi', 'delivery failed',
        'courier fee', 'sl post', 'regu gasthuwa', 'parsalaya nawatha',
      ],
      tanglish: [
        'parcel vandhurukku', 'parcel thadai', 'mugavari thavaru', 'address update',
        'delivery kattanam', 'courier charge',
      ],
    },
    riskWeight: 20,
    categorySlug: 'delivery',
    example: 'SL Post: Your parcel could not be delivered due to incomplete address. Pay Rs. 250 redelivery fee.',
    explanation: 'Small redelivery fee lures are commonly used to steal credit/debit card details on spoofed courier sites.',
    isActive: true,
  },
  {
    ruleId: 'R12',
    name: 'Suspicious Investment Promises',
    description:
      'Identifies guaranteed-return crypto, forex, pyramid, or "double your money" investment pitches.',
    supportedLanguages: ['en', 'si', 'ta', 'singlish', 'tanglish'],
    patterns: {
      en: [
        'guaranteed profit', 'guaranteed return', 'double your money', 'triple your money',
        'risk free', 'risk-free', 'crypto signal', 'forex signal', 'usdt', 'binance vip',
        'passive income', '100% profit', 'daily profit', 'vip investment', 'ponzi',
        'high return', 'invest rs',
      ],
      si: [
        'නිශ්චිත ලාභ', 'අවදානමක් නැති', 'මුදල් දෙගුණ', 'ක්‍රිප්ටෝ', 'දෛනික ලාභ',
        'ආයෝජනය කරන්න', '100% ලාභ',
      ],
      ta: [
        'உத்தரவாத லாபம்', 'இரட்டிப்பு', 'ஆபத்து இல்லாத', 'தினசரி லாபம்', 'முதலீடு செய்யுங்கள்',
        '100% லாபம்', 'கிரிப்டோ',
      ],
      singlish: [
        'salli deguna', 'mudal deguna', 'sure labha', '100% profit', 'risk na',
        'daily profit', 'crypto signal', 'ayojana karanna', 'double wenawa',
      ],
      tanglish: [
        'panam irattippu', 'sure laabam', 'risk illai', 'daily profit', 'invest pannunga',
        'crypto group', 'double aagum',
      ],
    },
    riskWeight: 22,
    categorySlug: 'investment',
    example: 'Guaranteed 100% risk-free daily profit! Invest Rs. 10,000 in our VIP crypto group to double in 3 days.',
    explanation: 'No legitimate financial product guarantees fast, risk-free doubled returns.',
    isActive: true,
  },
];

/**
 * Benign safety-warning phrases that reduce false positives when a legitimate
 * bank/awareness SMS warns users NOT to share their OTP or click suspicious links.
 */
export const BENIGN_AWARENESS_PATTERNS: string[] = [
  'never share your otp',
  'do not share your otp',
  'do not share otp',
  'never share your password',
  'do not share your pin',
  'we will never ask for your password',
  'we will never ask for your otp',
  'will never ask for otp',
  'do not click suspicious links',
  'beware of scam',
  'if this was not you please contact your branch',
  'otp කිසිවෙකුට ලබා නොදෙන්න',
  'මුරපදය බෙදා නොගන්න',
  'otp kisiwekuta denna epa',
  'kisiwekuta ewanna epa',
  'otp யாருக்கும் பகிர வேண்டாம்',
  'yaarukkum sollathinga',
  'yaarukkum anuppavendam',
  'reminder:',
  'meeting at',
  'see you at',
  'attached is the',
];
