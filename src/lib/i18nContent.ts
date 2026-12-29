import type { UiLanguage } from './i18n.tsx';

export interface LocalizedCategoryContent {
  name: string;
  description: string;
  warningSigns: string[];
  preventionAdvice: string[];
}

export const CATEGORY_CONTENT: Record<'si' | 'ta', Record<string, LocalizedCategoryContent>> = {
  si: {
    banking: {
      name: 'බැංකු වංචා',
      description:
        'මාර්ගගත බැංකු පිවිසුම්, කාඩ් අංක හෝ KYC තොරතුරු සොරාගැනීමට ශ්‍රී ලාංකික බැංකු ලෙස පෙනී සිටින ව්‍යාජ SMS, WhatsApp හෝ විද්‍යුත් තැපැල් පණිවිඩ.',
      warningSigns: [
        'ඔබේ ගිණුම හෝ ATM කාඩ්පත අදම අවහිර කරන බවට හදිසි තර්ජන.',
        'නිල බැංකු වෙබ් අඩවි වෙනුවට නිල නොවන ලිපින (.xyz, .top, කෙටි කළ URL) භාවිතා කිරීම.',
        'කාඩ් අංකය, කල් ඉකුත් වීමේ දිනය, CVV හෝ මාර්ගගත බැංකු මුරපද ඉල්ලා සිටීම.',
      ],
      preventionAdvice: [
        'ඔබේ බැංකුවේ නිල වෙබ් ලිපිනය බ්‍රව්සරයේ කෙළින්ම ටයිප් කර පිවිසෙන්න.',
        'බැංකු කාඩ්පතේ පිටුපස මුද්‍රණය කර ඇති පාරිභෝගික සේවා අංකයට අමතන්න.',
        'නිල ගනුදෙනු SMS/යෙදුම් දැනුම්දීම් සක්‍රීය කරගන්න.',
      ],
    },
    otp: {
      name: 'OTP වංචා',
      description:
        'ඉලක්කම් 6ක එක්-වරක් භාවිතා කරන මුරපදය (OTP) කියවීමට, යොමු කිරීමට හෝ ඇතුළත් කිරීමට පරිශීලකයින් රවටන පණිවිඩ හෝ ඇමතුම්.',
      warningSigns: [
        'බැංකුවක, WhatsApp සහාය අංශයේ හෝ කුරියර් සේවාවක සිටින බව පවසමින් ඔබට ලැබුණු කේතය ඉල්ලා සිටීම.',
        '"මුදල් ආපසු ගෙවීමක්" හෝ "ආරක්ෂක යළි පිහිටුවීමක්" සඳහා SMS සත්‍යාපන කේතය අවශ්‍ය බව පැවසීම.',
        'දුරකථනය විසන්ධි නොකරන ලෙස හෝ ප්‍රමාද නොවන ලෙස හදිසි පීඩනයක් යෙදීම.',
      ],
      preventionAdvice: [
        'බැංකු නිලධාරීන්ට පවා කිසිවිටෙකත් OTP හෝ WhatsApp සත්‍යාපන කේතයක් බෙදා නොගන්න.',
        'WhatsApp සහ බැංකු යෙදුම් තුළ Two-Step Verification සක්‍රීය කරන්න.',
        'OTP අංකයක් සැමවිටම ඔබ ආරම්භ කළ ක්‍රියාවක් අනුමත කිරීමට පමණක් බව මතක තබා ගන්න.',
      ],
    },
    prize_lottery: {
      name: 'ත්‍යාග හා ලොතරැයි වංචා',
      description:
        'ඔබ කිසිදා සහභාගී නොවූ මුදල් දිනුම් ඇදීමක්, දුරකථන සමාගම් සංවත්සර ත්‍යාගයක් හෝ ලොතරැයියක් දිනා ඇති බවට එන අනපේක්ෂිත දැනුම්දීම්.',
      warningSigns: [
        'SMS/WhatsApp හරහා රු. 500,000 හෝ ඊට වැඩි අනපේක්ෂිත ත්‍යාග දිනුම්.',
        'මුදල් නිදහස් කිරීමට පෙර "සැකසුම් ගාස්තුවක්", "බද්දක්" හෝ "eZ Cash තැන්පතුවක්" ගෙවීමට ඉල්ලීම.',
        'අධික උද්යෝගය සහ කාල සීමා දැක්වීම් සහිත පොදු සුබ පැතුම්.',
      ],
      preventionAdvice: [
        'ඔබ සහභාගී නොවූ නීත්‍යානුකූල දිනුම් ඇදීමකින් ඔබට ජයග්‍රහණය කළ නොහැක.',
        'ත්‍යාග මුදල් ලබා ගැනීමට කිසිවිටෙකත් පෙර ගාස්තු නොගෙවන්න.',
        'දුරකථන ආයතනවල ප්‍රවර්ධන නිල යෙදුම් මගින් කෙළින්ම තහවුරු කරන්න.',
      ],
    },
    fake_job: {
      name: 'ව්‍යාජ රැකියා බඳවා ගැනීම්',
      description:
        'අර්ධ-කාලීන දුරස්ථ "කාර්යයන්" (YouTube likes, නිෂ්පාදන ශ්‍රේණිගත කිරීම්) හෝ ලියාපදිංචි තැන්පතු ඉල්ලන විදේශ වීසා දීමනා.',
      warningSigns: [
        'ඉතා සරල ජංගම දුරකථන කාර්යයන් සඳහා දිනකට රු. 8,000–25,000ක් ලබාදෙන බවට පොරොන්දු.',
        'නිර්නාමික WhatsApp හෝ Telegram ගිණුම් හරහා පමණක් බඳවා ගැනීම.',
        'කුඩා ආරම්භක ගෙවීමකින් පසු විශාල පෙරගෙවුම් "VIP task" තැන්පතු ඉල්ලා සිටීම.',
      ],
      preventionAdvice: [
        'නීත්‍යානුකූල සේවා යෝජකයින් කිසිවිටෙකත් වැඩ කිරීමට පෙර තැන්පතු අය නොකරයි.',
        'ශ්‍රී ලංකා විදේශ රැකියා නියෝජිතායතන SLBFE ලේඛනය හරහා තහවුරු කරන්න.',
        'අනපේක්ෂිත Telegram ආදායම් කණ්ඩායම් නොසලකා හරින්න.',
      ],
    },
    delivery: {
      name: 'බෙදාහැරීම් හා පාර්සල් වංචා',
      description:
        'ලිපිනය යාවත්කාලීන කිරීමට හෝ ගාස්තු ගෙවීමට පාර්සලයක් රඳවා ඇති බව පවසමින් ශ්‍රී ලංකා තැපැල්, DHL, Aramex හෝ දේශීය කුරියර් ලෙස පෙනී සිටින ව්‍යාජ පණිවිඩ.',
      warningSigns: [
        'ඔබ ඇණවුම් නොකළ "රැඳවූ පාර්සලයක්" පිළිබඳ ප්‍රකාශ.',
        'කාඩ්පත් ගෙවීම් පිටුවකට යොමු කරන කුඩා නැවත බෙදාහැරීමේ හෝ රේගු ගාස්තු (උදා: රු. 200–500).',
        'කෙටි කළ හෝ වැරදි අක්ෂර වින්‍යාසය සහිත කුරියර් සබැඳි.',
      ],
      preventionAdvice: [
        'ඇණවුම් වෙළෙන්දාගේ යෙදුමෙන් හෝ නිල කුරියර් වෙබ් අඩවියෙන් පමණක් පරීක්ෂා කරන්න.',
        'කුඩා නැවත බෙදාහැරීමේ ගාස්තු සඳහා SMS සබැඳියකින් කිසිවිටෙකත් කාඩ්පත් තොරතුරු ඇතුළත් නොකරන්න.',
      ],
    },
    government: {
      name: 'රජයේ ආයතන අනුකරණය',
      description:
        'දේශීය ආදායම් දෙපාර්තමේන්තුව, ශ්‍රී ලංකා පොලිසිය/CID, රේගුව, මහ බැංකුව හෝ අස්වැසුම/සමෘද්ධි වැනි සහනාධාර ලෙස පෙනී සිටින වංචා.',
      warningSigns: [
        'SMS මගින් අත්අඩංගුවට ගැනීමේ වරෙන්තු, අධිකරණ සිතාසි හෝ ක්ෂණික දඩ ගැන තර්ජන.',
        'බැංකු පිවිසුම් හෝ NIC අංක ඉල්ලන නිල නොවන සහනාධාර සබැඳි.',
        'රජයේ වෙබ් අඩවි ලෙස පෙනී සිටින .gov.lk නොවන වසම්.',
      ],
      preventionAdvice: [
        'නිල දැනුම්දීම් .gov.lk වෙබ් අඩවිවලින් හෝ ඔබේ ප්‍රාදේශීය ලේකම් කාර්යාලයෙන් කෙළින්ම තහවුරු කරන්න.',
        'ශ්‍රී ලංකා පොලිසිය සහ අධිකරණ eZ Cash හෝ SMS සබැඳි හරහා වරෙන්තු සමථයකට පත් නොකරයි.',
      ],
    },
    online_payment: {
      name: 'මාර්ගගත ගෙවීම් වංචා',
      description:
        'මාර්ගගත වෙළඳපොළවල් සහ සමාජ මාධ්‍ය වෙළඳසැල්වල ව්‍යාජ ගෙවීම් රිසිට්පත්, QR-කේත උගුල් සහ අත්තිකාරම් ගාස්තු ඉල්ලීම්.',
      warningSigns: [
        'ගැනුම්කරු/විකුණුම්කරු ඉක්මන් මුදල් මාරු කිරීමකට බල කිරීම හෝ සංස්කරණය කළ ගෙවීම් තිරපිටපත් යැවීම.',
        'මුදල් "ලබාගැනීමට" පමණක් QR කේතයක් ස්කෑන් කිරීමට හෝ PIN අංකයක් ඇතුළත් කිරීමට ඉල්ලීම.',
        'සම්පූර්ණ අත්තිකාරම් ගෙවීමක් ඉල්ලා සිටින සාමාන්‍ය වෙළඳපොළ මිලට වඩා බොහෝ අඩු මිල ගණන්.',
      ],
      preventionAdvice: [
        'ලැබෙන මුදල් තිරපිටපත් වලින් නොව සැමවිටම ඔබේ බැංකු යෙදුම තුළ කෙළින්ම තහවුරු කරන්න.',
        'මුදල් ලබා ගැනීමට ඔබට කිසිවිටෙකත් OTP හෝ PIN අංකයක් ඇතුළත් කිරීමට අවශ්‍ය නොවේ.',
      ],
    },
    investment: {
      name: 'ආයෝජන හා මූල්‍ය වංචා',
      description:
        'ඉහළ දෛනික ප්‍රතිලාභ සහතික කරන නියාමනය නොකළ ක්‍රිප්ටෝ, ෆොරෙක්ස්, පිරමීඩ හෝ "මුදල් දෙගුණ කිරීමේ" යෝජනා ක්‍රම.',
      warningSigns: [
        'දින කිහිපයකින් සහතික කළ, 100% අවදානම් රහිත හෝ දෙගුණ වන මුදල් පිළිබඳ පොරොන්දු.',
        'මිතුරන් බඳවා ගැනීමට හෝ පුද්ගලික බැංකු ගිණුම්/USDT වෙත මුදල් යැවීමට දැඩි පීඩනය.',
        'තහවුරු කළ නොහැකි VIP වෙළඳ තිරපිටපත් සහ ව්‍යාජ සාක්ෂි.',
      ],
      preventionAdvice: [
        'අනවසර මූල්‍ය යෝජනා ක්‍රම පිළිබඳ ශ්‍රී ලංකා මහ බැංකු අනතුරු ඇඟවීම් පරීක්ෂා කරන්න.',
        'ප්‍රතිලාභ ඉතා වේගවත් හා සහතික කළ බව පෙනේ නම් එය ඉහළ වංචා අවදානමක් ලෙස සලකන්න.',
      ],
    },
  },
  ta: {
    banking: {
      name: 'வங்கி மோசடிகள்',
      description:
        'ஆன்லைன் வங்கி உள்நுழைவுகள், அட்டை எண்கள் அல்லது KYC விவரங்களைத் திருட இலங்கை வங்கிகள் போல் நடிக்கும் போலி SMS, WhatsApp அல்லது மின்னஞ்சல் எச்சரிக்கைகள்.',
      warningSigns: [
        'உங்கள் கணக்கு அல்லது ATM அட்டை இன்றே முடக்கப்படும் என்ற அவசர மிரட்டல்கள்.',
        'அதிகாரப்பூர்வ வங்கி டொமைன்களுக்குப் பதிலாக போலியான முகவரிகள் (.xyz, .top, சுருக்கப்பட்ட URLகள்).',
        'அட்டை எண், காலாவதி தேதி, CVV அல்லது ஆன்லைன் வங்கி கடவுச்சொல் கோரிக்கைகள்.',
      ],
      preventionAdvice: [
        'உங்கள் வங்கியின் அதிகாரப்பூர்வ இணைய முகவரியை உலாவியில் நேரடியாகத் தட்டச்சு செய்யவும்.',
        'உங்கள் வங்கி அட்டையின் பின்புறம் அச்சிடப்பட்டுள்ள வாடிக்கையாளர் சேவை எண்ணை அழைக்கவும்.',
        'அதிகாரப்பூர்வ பரிவர்த்தனை SMS/செயலி அறிவிப்புகளை இயக்கவும்.',
      ],
    },
    otp: {
      name: 'OTP மோசடிகள்',
      description:
        '6 இலக்க ஒருமுறை கடவுச்சொல்லை (OTP) படிக்கவோ, அனுப்பவோ அல்லது உள்ளிடவோ பயனர்களை ஏமாற்றும் சமூக பொறியியல் செய்திகள் அல்லது அழைப்புகள்.',
      warningSigns: [
        'வங்கி, WhatsApp ஆதரவு அல்லது கூரியர் ஊழியர் போல் நடித்து இப்போது வந்த குறியீட்டைக் கேட்பது.',
        '"பணம் திரும்பப் பெற" அல்லது "பாதுகாப்பு மீட்டமைப்புக்கு" SMS சரிபார்ப்புக் குறியீடு தேவை எனக் கூறுவது.',
        'அழைப்பைத் துண்டிக்க வேண்டாம் என அல்லது தாமதிக்க வேண்டாம் என அவசர அழுத்தம் கொடுப்பது.',
      ],
      preventionAdvice: [
        'OTP அல்லது WhatsApp சரிபார்ப்புக் குறியீட்டை வங்கி ஊழியர்கள் உட்பட யாருடனும் பகிர வேண்டாம்.',
        'WhatsApp மற்றும் வங்கி செயலிகளில் Two-Step Verification ஐ இயக்கவும்.',
        'OTP என்பது எப்போதும் நீங்கள் தொடங்கிய ஒரு செயலை அங்கீகரிப்பதற்கு மட்டுமே என்பதை நினைவில் கொள்ளுங்கள்.',
      ],
    },
    prize_lottery: {
      name: 'பரிசு & லாட்டரி மோசடிகள்',
      description:
        'நீங்கள் ஒருபோதும் பங்கேற்காத ரொக்கப் பரிசு, தொலைத்தொடர்பு ஆண்டுவிழா குலுக்கல் அல்லது லாட்டரியில் வெற்றி பெற்றதாக வரும் எதிர்பாராத அறிவிப்புகள்.',
      warningSigns: [
        'SMS/WhatsApp வழியாக ரூ. 500,000 அல்லது அதற்கு மேற்பட்ட எதிர்பாராத பரிசுத் தொகை.',
        'பணத்தை விடுவிப்பதற்கு முன் "செயலாக்கக் கட்டணம்", "வரி" அல்லது "eZ Cash வைப்பு" செலுத்தக் கோருவது.',
        'அதிக உற்சாகமும் காலக்கெடு அழுத்தமும் கொண்ட பொதுவான வாழ்த்துச் செய்திகள்.',
      ],
      preventionAdvice: [
        'நீங்கள் பங்கேற்காத முறையான குலுக்கலில் நீங்கள் வெற்றி பெற முடியாது.',
        'பரிசுப் பணத்தைப் பெற ஒருபோதும் முன்கூட்டியே கட்டணம் செலுத்த வேண்டாம்.',
        'தொலைத்தொடர்பு சலுகைகளை அதிகாரப்பூர்வ செயலி மூலம் நேரடியாக உறுதிப்படுத்தவும்.',
      ],
    },
    fake_job: {
      name: 'போலி வேலை ஆட்சேர்ப்பு',
      description:
        'பகுதிநேர தொலைநிலை "பணிகள்" (YouTube லைக்ஸ், தயாரிப்பு மதிப்பீடுகள்) அல்லது பதிவு வைப்புத்தொகை கோரும் வெளிநாட்டு விசா வாய்ப்புகள்.',
      warningSigns: [
        'மிக எளிய மொபைல் பணிகளுக்கு தினமும் ரூ. 8,000–25,000 சம்பளம் தருவதாக வாக்குறுதி.',
        'அடையாளம் தெரியாத WhatsApp அல்லது Telegram கணக்குகள் மூலம் மட்டுமே ஆட்சேர்ப்பு.',
        'சிறிய ஆரம்ப கொடுப்பனவுக்குப் பிறகு பெரிய முன்பண "VIP task" வைப்புத்தொகைகளைக் கோருவது.',
      ],
      preventionAdvice: [
        'முறையான முதலாளிகள் வேலை செய்வதற்கு முன் வைப்புத்தொகை வசூலிப்பதில்லை.',
        'இலங்கை வெளிநாட்டு வேலைவாய்ப்பு முகவர் நிறுவனங்களை SLBFE பதிவில் சரிபார்க்கவும்.',
        'எதிர்பாராத Telegram பணி-வருமானக் குழுக்களைப் புறக்கணிக்கவும்.',
      ],
    },
    delivery: {
      name: 'டெலிவரி & பார்சல் மோசடிகள்',
      description:
        'முகவரி புதுப்பிப்பு அல்லது கட்டணச் செலுத்தலுக்காக பார்சல் நிறுத்தப்பட்டுள்ளதாகக் கூறி இலங்கை தபால், DHL, Aramex அல்லது உள்ளூர் கூரியர் போல் நடிக்கும் போலி செய்திகள்.',
      warningSigns: [
        'நீங்கள் ஆர்டர் செய்யாத "நிலுவையில் உள்ள பார்சல்" பற்றிய கூற்றுக்கள்.',
        'அட்டை கட்டணப் பக்கத்திற்கு அழைத்துச் செல்லும் சிறிய மறு-டெலிவரி அல்லது சுங்கக் கட்டணம் (எ.கா. ரூ. 200–500).',
        'சுருக்கப்பட்ட அல்லது எழுத்துப்பிழை கொண்ட கூரியர் இணைப்புகள்.',
      ],
      preventionAdvice: [
        'ஆர்டர்களை வணிகரின் செயலி அல்லது அதிகாரப்பூர்வ கூரியர் இணையதளத்தில் மட்டுமே கண்காணிக்கவும்.',
        'சிறிய மறு-டெலிவரி கட்டணங்களுக்காக SMS இணைப்பில் ஒருபோதும் அட்டை விவரங்களை உள்ளிட வேண்டாம்.',
      ],
    },
    government: {
      name: 'அரசு ஆள்மாறாட்ட மோசடிகள்',
      description:
        'உள்நாட்டு இறைவரித் திணைக்களம், இலங்கை பொலிஸ்/CID, சுங்கம், மத்திய வங்கி அல்லது அஸ்வெசும/சமுர்த்தி போன்ற நலத்திட்டங்கள் போல் நடிக்கும் மோசடிகள்.',
      warningSigns: [
        'SMS மூலம் கைது வாரண்ட், நீதிமன்ற அழைப்பாணை அல்லது உடனடி அபராத மிரட்டல்கள்.',
        'வங்கி உள்நுழைவுகள் அல்லது NIC எண்களைக் கேட்கும் அதிகாரப்பூர்வமற்ற உதவித்தொகை இணைப்புகள்.',
        'அரசு இணையதளங்கள் போல் நடிக்கும் .gov.lk அல்லாத டொமைன்கள்.',
      ],
      preventionAdvice: [
        'அதிகாரப்பூர்வ அறிவிப்புகளை .gov.lk இணையதளங்களில் அல்லது உங்கள் பிரதேச செயலகத்தில் நேரடியாகச் சரிபார்க்கவும்.',
        'இலங்கை பொலிஸும் நீதிமன்றங்களும் eZ Cash அல்லது SMS இணைப்புகள் மூலம் வாரண்டுகளைத் தீர்ப்பதில்லை.',
      ],
    },
    online_payment: {
      name: 'ஆன்லைன் கட்டண மோசடிகள்',
      description:
        'ஆன்லைன் சந்தைகள் மற்றும் சமூக ஊடகக் கடைகளில் போலி கட்டணச் சீட்டுகள், QR-குறியீடு பொறிகள் மற்றும் முன்பணக் கோரிக்கைகள்.',
      warningSigns: [
        'வாங்குபவர்/விற்பனையாளர் அவசர பணப் பரிமாற்றத்தை வற்புறுத்துவது அல்லது திருத்தப்பட்ட கட்டணத் திரைப்பிடிப்புகளை அனுப்புவது.',
        'பணம் "பெறுவதற்கு" மட்டுமே QR குறியீட்டை ஸ்கேன் செய்ய அல்லது PIN உள்ளிடக் கோருவது.',
        'முழு முன்பணம் கோரும் சாதாரண சந்தை விலையை விட மிகக் குறைவான விலைகள்.',
      ],
      preventionAdvice: [
        'வரும் பணத்தைத் திரைப்பிடிப்புகளிலிருந்து அல்ல, எப்போதும் உங்கள் வங்கிச் செயலியில் நேரடியாகச் சரிபார்க்கவும்.',
        'பணம் பெறுவதற்கு நீங்கள் ஒருபோதும் OTP அல்லது PIN உள்ளிடத் தேவையில்லை.',
      ],
    },
    investment: {
      name: 'முதலீட்டு & நிதி மோசடிகள்',
      description:
        'உத்தரவாதமான அதிக தினசரி வருமானத்தை வாக்குறுதியளிக்கும் ஒழுங்குபடுத்தப்படாத கிரிப்டோ, ஃபோரெக்ஸ், பிரமிட் அல்லது "பணம் இரட்டிப்பு" திட்டங்கள்.',
      warningSigns: [
        'சில நாட்களுக்குள் உத்தரவாதமான, 100% ஆபத்தில்லாத அல்லது இரட்டிப்பு பணம் தருவதாக வாக்குறுதிகள்.',
        'நண்பர்களைச் சேர்க்க அல்லது தனிப்பட்ட வங்கிக் கணக்குகள்/USDT க்குப் பணம் மாற்ற கடும் அழுத்தம்.',
        'உறுதிப்படுத்த முடியாத VIP வர்த்தகத் திரைப்பிடிப்புகள் மற்றும் போலி சான்றுகள்.',
      ],
      preventionAdvice: [
        'அங்கீகாரமற்ற நிதித் திட்டங்கள் குறித்து இலங்கை மத்திய வங்கி எச்சரிக்கைகளைச் சரிபார்க்கவும்.',
        'வருமானம் மிக வேகமாகவும் உத்தரவாதமாகவும் தோன்றினால் அதிக மோசடி அபாயம் எனக் கருதவும்.',
      ],
    },
  },
};

export function localizeCategorySeverityLabel(severityLevel: string, lang: UiLanguage): string {
  const s = severityLevel.toLowerCase();
  if (lang === 'ta') {
    const level = s === 'high' ? 'அதிக' : s === 'medium' ? 'நடுத்தர' : 'குறைந்த';
    return `${level} தீவிரம் · மாதிரி வழிகாட்டி`;
  }
  if (lang === 'si') {
    const level = s === 'high' ? 'ඉහළ' : s === 'medium' ? 'මධ්‍යම' : 'අඩු';
    return `${level} බරපතලකම · නිදර්ශන මාර්ගෝපදේශය`;
  }
  return `${severityLevel} severity · Illustrative guide`;
}

export function localizeIllustrativeExample(example: string, lang: UiLanguage): string {
  if (lang === 'en') return example;
  if (example.startsWith('Illustrative: ')) {
    const quote = example.slice('Illustrative: '.length);
    return lang === 'ta' ? `மாதிரி: ${quote}` : `නිදර්ශනය: ${quote}`;
  }
  return example;
}

export function localizeReportStatus(status: string, lang: UiLanguage): string {
  if (lang === 'ta') {
    if (status === 'verified') return 'சரிபார்க்கப்பட்டது';
    if (status === 'rejected') return 'நிராகரிக்கப்பட்டது';
    return 'சரிபார்க்கப்படாதது';
  }
  if (lang === 'si') {
    if (status === 'verified') return 'තහවුරු කළා';
    if (status === 'rejected') return 'ප්‍රතික්ෂේප කළා';
    return 'තහවුරු නොකළ';
  }
  return status;
}

export const REPORT_COPY = {
  en: {
    messagePlaceholder:
      'Paste the suspicious message here. Avoid including your own real OTPs or passwords.',
    contextPlaceholder: 'e.g. Received on WhatsApp from an unknown overseas number',
    consentText:
      'I confirm this submission may be anonymized (redacting phone numbers, emails, NICs, and numeric codes) and reviewed by CyberGuard administrators for multilingual scam research.',
    consentError: 'Please confirm consent to anonymize and submit this report.',
    submitError: 'Could not submit report.',
    submitFailed: 'Submission failed.',
    submitSuccessFallback: 'Report received for administrator review.',
    governanceIntro: 'Community submissions are',
    governanceNever: 'never',
    governanceOutro:
      'automatically treated as confirmed scams or added to model training sets. Only administrator-verified, anonymized entries appear below.',
    emptyFeed:
      'No verified public reports published yet. Sign in as an administrator to review pending submissions.',
  },
  si: {
    messagePlaceholder:
      'සැකසහිත පණිවිඩය මෙහි අලවන්න. ඔබේ සැබෑ OTP හෝ මුරපද ඇතුළත් කිරීමෙන් වළකින්න.',
    contextPlaceholder: 'උදා: නොදන්නා විදේශීය අංකයකින් WhatsApp හරහා ලැබුණි',
    consentText:
      'මෙම ඉදිරිපත් කිරීම නිර්නාමික කර (දුරකථන අංක, විද්‍යුත් තැපැල්, NIC සහ සංඛ්‍යාත්මක කේත සඟවා) බහුභාෂා වංචා පර්යේෂණ සඳහා CyberGuard පරිපාලකයින් විසින් සමාලෝචනය කිරීමට මම එකඟ වෙමි.',
    consentError: 'කරුණාකර මෙම වාර්තාව නිර්නාමික කර ඉදිරිපත් කිරීමට එකඟතාවය තහවුරු කරන්න.',
    submitError: 'වාර්තාව යැවීමට නොහැකි විය.',
    submitFailed: 'ඉදිරිපත් කිරීම අසාර්ථක විය.',
    submitSuccessFallback: 'පරිපාලක සමාලෝචනය සඳහා වාර්තාව ලැබුණි.',
    governanceIntro: 'ප්‍රජා ඉදිරිපත් කිරීම්',
    governanceNever: 'කිසිවිටෙකත්',
    governanceOutro:
      'ස්වයංක්‍රීයව තහවුරු කළ වංචා ලෙස හෝ ආකෘති පුහුණු දත්ත ලෙස නොසැලකේ. පහතින් දිස්වන්නේ පරිපාලකයින් තහවුරු කළ නිර්නාමික වාර්තා පමණි.',
    emptyFeed:
      'තවම තහවුරු කළ පොදු වාර්තා ප්‍රකාශයට පත් කර නැත. පොරොත්තු වාර්තා පරීක්ෂා කිරීමට පරිපාලකයෙකු ලෙස පිවිසෙන්න.',
  },
  ta: {
    messagePlaceholder:
      'சந்தேகத்திற்குரிய செய்தியை இங்கே ஒட்டவும். உங்கள் உண்மையான OTP அல்லது கடவுச்சொற்களைச் சேர்ப்பதைத் தவிர்க்கவும்.',
    contextPlaceholder: 'எ.கா. தெரியாத வெளிநாட்டு எண்ணிலிருந்து WhatsApp இல் வந்தது',
    consentText:
      'இந்தப் புகார் பெயர் மறைக்கப்பட்டு (தொலைபேசி எண்கள், மின்னஞ்சல்கள், NIC மற்றும் எண் குறியீடுகள் நீக்கப்பட்டு) பன்மொழி மோசடி ஆராய்ச்சிக்காக CyberGuard நிர்வாகிகளால் மதிப்பாய்வு செய்யப்படலாம் என்பதை நான் உறுதிப்படுத்துகிறேன்.',
    consentError: 'இந்தப் புகாரைப் பெயர் மறைத்துச் சமர்ப்பிக்க சம்மதத்தை உறுதிப்படுத்தவும்.',
    submitError: 'புகாரைச் சமர்ப்பிக்க முடியவில்லை.',
    submitFailed: 'சமர்ப்பிப்பு தோல்வியடைந்தது.',
    submitSuccessFallback: 'நிர்வாகி மதிப்பாய்வுக்காக புகார் பெறப்பட்டது.',
    governanceIntro: 'சமூகப் புகார்கள்',
    governanceNever: 'ஒருபோதும்',
    governanceOutro:
      'தானாகவே உறுதிப்படுத்தப்பட்ட மோசடிகளாகக் கருதப்படாது அல்லது பயிற்சித் தரவில் சேர்க்கப்படாது. நிர்வாகி சரிபார்த்த, பெயர் மறைக்கப்பட்ட பதிவுகள் மட்டுமே கீழே தோன்றும்.',
    emptyFeed:
      'இன்னும் உறுதிப்படுத்தப்பட்ட பொதுப் புகார்கள் வெளியிடப்படவில்லை. நிலுவையிலுள்ள புகார்களை மதிப்பாய்வு செய்ய நிர்வாகியாக உள்நுழைக.',
  },
} as const;

export const RESEARCH_COPY = {
  en: {
    loadError: 'Could not load evaluation metrics.',
    unavailableError: 'Evaluation metrics are currently unavailable.',
    noticeTitle: 'Measured on Illustrative Research Corpus (Zero Data Leakage)',
    noticeBody: (train: number, test: number) =>
      `All numbers below are genuinely computed by running our Rule Engine and in-process TF-IDF + Logistic Regression model on the held-out ${test}-message test split (trained strictly on the separate ${train}-message train split). Because individual language slices are small, accuracy varies across languages—expand with larger labelled Sri Lankan datasets before citing production-level accuracy.`,
    comparisonTitle: (sliceLabel: string) => `Approach Comparison — ${sliceLabel}`,
    sampleCountText: (n: number) =>
      `n = ${n} held-out test samples${n < 15 ? ' · Low sample size' : ''}`,
    colApproach: 'Approach',
    colAccuracy: 'Accuracy',
    colPrecision: 'Precision',
    colRecall: 'Recall',
    colF1: 'F1-Score',
    colFpr: 'FPR',
    colFnr: 'FNR',
    approaches: {
      rule_based: 'Rule-Based (R01–R12)',
      ml_tfidf_logreg: 'ML (TF-IDF + LogReg)',
      hybrid: 'Hybrid (Rules + ML)',
    } as Record<string, string>,
    chartTitle: 'F1-Score by Language Slice',
    allHeldOut: 'All Held-Out',
    seriesRules: 'Rules',
    seriesMl: 'ML',
    seriesHybrid: 'Hybrid',
    matrixTitle: 'Hybrid Confusion Matrix',
    tp: 'True Positive',
    tpSub: 'Scam caught',
    fp: 'False Positive',
    fpSub: 'Safe flagged',
    fn: 'False Negative',
    fnSub: 'Scam missed',
    tn: 'True Negative',
    tnSub: 'Safe cleared',
    corpusSplitTitle: 'Corpus Split by Language',
    splitCounts: (train: number, test: number) => `${train} train / ${test} test`,
    archTitle: 'Runtime Architecture',
    archBody:
      'This interactive web app runs full-stack on React, TypeScript, Tailwind CSS, Express, and PostgreSQL (Supabase / Cloud SQL with Drizzle ORM), executing real in-process hybrid detection (R01–R12 context-aware rules + TF-IDF Logistic Regression).',
    archBullets: [
      '14 relational PostgreSQL tables with foreign keys, indexes, and timestamps.',
      'Modular ScamClassifier interface ready to plug in a Python FastAPI service via PYTHON_ML_API_URL.',
      'Server-side Google Safe Browsing v4 proxy layer with strict timeout and honest unavailable states.',
      'Dual auth supporting Google Sign-In (Firebase token verification) and scrypt-hashed email/password accounts.',
    ],
    pyTitle: 'Companion Python FastAPI Package',
    pyBody:
      'A ready-to-deploy companion backend lives in python_backend/ for external research hosting on Render or Railway with scikit-learn (TF-IDF + Logistic Regression / Linear SVM) and optional Hugging Face XLM-RoBERTa support.',
    pyFiles: [
      'python_backend/main.py — FastAPI REST endpoints',
      'python_backend/ml_pipeline.py — sklearn TF-IDF + LogReg & SVM',
      'python_backend/safe_browsing.py — Safe Browsing v4 client',
      'python_backend/schema.sql — Portable PostgreSQL DDL',
      'python_backend/DEPLOYMENT.md — Vercel + Render setup guide',
    ],
  },
  si: {
    loadError: 'ඇගයීම් දත්ත පූරණය කළ නොහැකි විය.',
    unavailableError: 'ඇගයීම් දත්ත දැනට ලබාගත නොහැක.',
    noticeTitle: 'නිදර්ශන පර්යේෂණ දත්ත කට්ටලය මත මනින ලදී (දත්ත කාන්දු නොවන)',
    noticeBody: (train: number, test: number) =>
      `පහත සියලුම සංඛ්‍යා අපගේ නීති එන්ජිම සහ TF-IDF + Logistic Regression ආකෘතිය වෙනම තබාගත් පණිවිඩ ${test}ක පරීක්ෂණ කොටස (පණිවිඩ ${train}ක පුහුණු කොටස මත පමණක් පුහුණු කර) ධාවනය කර සත්‍ය ලෙස ගණනය කර ඇත. එක් එක් භාෂා කොටස් කුඩා බැවින් නිරවද්‍යතාවය වෙනස් විය හැක.`,
    comparisonTitle: (sliceLabel: string) => `ක්‍රමවේද සංසන්දනය — ${sliceLabel}`,
    sampleCountText: (n: number) =>
      `n = ${n} වෙන් කළ පරීක්ෂණ නියැදි${n < 15 ? ' · කුඩා නියැදි ප්‍රමාණය' : ''}`,
    colApproach: 'ක්‍රමවේදය',
    colAccuracy: 'නිරවද්‍යතාවය',
    colPrecision: 'නිශ්චිතතාව',
    colRecall: 'සිහිකැඳවීම',
    colF1: 'F1-ලකුණු',
    colFpr: 'FPR',
    colFnr: 'FNR',
    approaches: {
      rule_based: 'නීති-පාදක (R01–R12)',
      ml_tfidf_logreg: 'ML (TF-IDF + LogReg)',
      hybrid: 'දෙමුහුන් (නීති + ML)',
    } as Record<string, string>,
    chartTitle: 'භාෂාව අනුව F1-ලකුණු',
    allHeldOut: 'සියල්ල',
    seriesRules: 'නීති',
    seriesMl: 'ML',
    seriesHybrid: 'දෙමුහුන්',
    matrixTitle: 'දෙමුහුන් ව්‍යාකූලතා න්‍යාසය',
    tp: 'සත්‍ය ධන',
    tpSub: 'වංචා හඳුනාගත්',
    fp: 'ව්‍යාජ ධන',
    fpSub: 'ආරක්ෂිත සලකුණු කළ',
    fn: 'ව්‍යාජ සෘණ',
    fnSub: 'මගහැරුණු වංචා',
    tn: 'සත්‍ය සෘණ',
    tnSub: 'ආරක්ෂිත තහවුරු කළ',
    corpusSplitTitle: 'භාෂාව අනුව දත්ත බෙදීම',
    splitCounts: (train: number, test: number) => `${train} පුහුණු / ${test} පරීක්ෂණ`,
    archTitle: 'ධාවන ව්‍යුහය',
    archBody:
      'මෙම අන්තර්ක්‍රියාකාරී වෙබ් යෙදුම React, TypeScript, Tailwind CSS, Express සහ PostgreSQL (Supabase / Cloud SQL + Drizzle ORM) මත සම්පූර්ණයෙන් ක්‍රියාත්මක වන අතර R01–R12 නීති + TF-IDF Logistic Regression දෙමුහුන් හඳුනාගැනීම සිදුකරයි.',
    archBullets: [
      'විදේශ යතුරු, දර්ශක සහ කාල මුද්‍රා සහිත PostgreSQL වගු 14ක්.',
      'PYTHON_ML_API_URL හරහා Python FastAPI සේවාවක් සම්බන්ධ කිරීමට හැකි ScamClassifier අතුරුමුහුණත.',
      'දැඩි කාල සීමාවන් සහිත සේවාදායක පැත්තේ Google Safe Browsing v4 සේවාව.',
      'Google Sign-In (Firebase ටෝකන් සත්‍යාපනය) සහ scrypt මුරපද ගිණුම් සඳහා ද්විත්ව පිවිසුම් සහාය.',
    ],
    pyTitle: 'සහකාර Python FastAPI පැකේජය',
    pyBody:
      'scikit-learn (TF-IDF + Logistic Regression / Linear SVM) සහ විකල්ප Hugging Face XLM-RoBERTa සහාය සමඟ Render හෝ Railway මත යෙදවීම සඳහා python_backend/ තුළ සූදානම් පසුබිම් පද්ධතියක් ඇත.',
    pyFiles: [
      'python_backend/main.py — FastAPI REST අන්ත ලක්ෂ්‍ය',
      'python_backend/ml_pipeline.py — sklearn TF-IDF + LogReg සහ SVM',
      'python_backend/safe_browsing.py — Safe Browsing v4 සේවාදායකය',
      'python_backend/schema.sql — අතේ ගෙන යා හැකි PostgreSQL DDL',
      'python_backend/DEPLOYMENT.md — Vercel + Render සැකසුම් මාර්ගෝපදේශය',
    ],
  },
  ta: {
    loadError: 'மதிப்பீட்டு அளவுகளை ஏற்ற முடியவில்லை.',
    unavailableError: 'மதிப்பீட்டு அளவுகள் தற்போது கிடைக்கவில்லை.',
    noticeTitle: 'மாதிரி ஆராய்ச்சித் தரவுத்தொகுப்பில் அளவிடப்பட்டது (தரவுக் கசிவு இல்லை)',
    noticeBody: (train: number, test: number) =>
      `கீழே உள்ள அனைத்து எண்களும் எங்கள் விதி இயந்திரம் மற்றும் TF-IDF + Logistic Regression மாதிரியைத் தனித்து வைக்கப்பட்ட ${test}-செய்தி சோதனைப் பிரிவில் (${train}-செய்தி பயிற்சிப் பிரிவில் மட்டும் பயிற்சியளிக்கப்பட்டு) இயக்கி உண்மையாகக் கணக்கிடப்பட்டவை. தனிப்பட்ட மொழிப் பிரிவுகள் சிறியதாக இருப்பதால் துல்லியம் மொழிக்கு மொழி மாறுபடும்.`,
    comparisonTitle: (sliceLabel: string) => `முறைகள் ஒப்பீடு — ${sliceLabel}`,
    sampleCountText: (n: number) =>
      `n = ${n} தனித்து வைக்கப்பட்ட சோதனை மாதிரிகள்${n < 15 ? ' · குறைந்த மாதிரி அளவு' : ''}`,
    colApproach: 'முறை',
    colAccuracy: 'துல்லியம்',
    colPrecision: 'துல்லியத்தன்மை',
    colRecall: 'மீட்டெடுப்பு',
    colF1: 'F1-மதிப்பெண்',
    colFpr: 'FPR',
    colFnr: 'FNR',
    approaches: {
      rule_based: 'விதி-அடிப்படையிலான (R01–R12)',
      ml_tfidf_logreg: 'ML (TF-IDF + LogReg)',
      hybrid: 'கலப்பின (விதிகள் + ML)',
    } as Record<string, string>,
    chartTitle: 'மொழிப் பிரிவின்படி F1-மதிப்பெண்',
    allHeldOut: 'அனைத்தும்',
    seriesRules: 'விதிகள்',
    seriesMl: 'ML',
    seriesHybrid: 'கலப்பின',
    matrixTitle: 'கலப்பின குழப்ப அணி',
    tp: 'உண்மை நேர்மறை',
    tpSub: 'பிடிக்கப்பட்ட மோசடி',
    fp: 'தவறான நேர்மறை',
    fpSub: 'கொடியிடப்பட்ட பாதுகாப்பு',
    fn: 'தவறான எதிர்மறை',
    fnSub: 'தவறிய மோசடி',
    tn: 'உண்மை எதிர்மறை',
    tnSub: 'உறுதிப்படுத்தப்பட்ட பாதுகாப்பு',
    corpusSplitTitle: 'மொழி வாரியான தரவுப் பிரிவு',
    splitCounts: (train: number, test: number) => `${train} பயிற்சி / ${test} சோதனை`,
    archTitle: 'இயக்கக் கட்டமைப்பு',
    archBody:
      'இந்த ஊடாடும் வலைச் செயலி React, TypeScript, Tailwind CSS, Express மற்றும் PostgreSQL (Supabase / Cloud SQL + Drizzle ORM) ஆகியவற்றில் இயங்குகிறது; R01–R12 சூழல்-விதிகள் + TF-IDF Logistic Regression கலப்பின கண்டறிதலை நேரடியாகச் செயல்படுத்துகிறது.',
    archBullets: [
      'வெளிப்புற விசைகள், குறியீடுகள் மற்றும் நேர முத்திரைகள் கொண்ட 14 PostgreSQL அட்டவணைகள்.',
      'PYTHON_ML_API_URL மூலம் Python FastAPI சேவையை இணைக்கக்கூடிய ScamClassifier இடைமுகம்.',
      'கடுமையான நேர வரம்புடன் கூடிய சர்வர் பக்க Google Safe Browsing v4 சேவை.',
      'Google Sign-In (Firebase டோக்கன் சரிபார்ப்பு) மற்றும் scrypt மின்னஞ்சல்/கடவுச்சொல் கணக்குகளுக்கான இரட்டை அங்கீகாரம்.',
    ],
    pyTitle: 'துணை Python FastAPI தொகுப்பு',
    pyBody:
      'scikit-learn (TF-IDF + Logistic Regression / Linear SVM) மற்றும் விருப்ப Hugging Face XLM-RoBERTa ஆதரவுடன் Render அல்லது Railway இல் வெளியிட python_backend/ இல் தயார்நிலை சேவை உள்ளது.',
    pyFiles: [
      'python_backend/main.py — FastAPI REST முனைப்புள்ளிகள்',
      'python_backend/ml_pipeline.py — sklearn TF-IDF + LogReg & SVM',
      'python_backend/safe_browsing.py — Safe Browsing v4 சேவையகம்',
      'python_backend/schema.sql — பெயர்வுத்திறன் PostgreSQL DDL',
      'python_backend/DEPLOYMENT.md — Vercel + Render அமைப்பு வழிகாட்டி',
    ],
  },
} as const;

export const ADMIN_COPY = {
  en: {
    signInRequiredTitle: 'Administrator Sign-In Required',
    signInRequiredBody:
      'All administrative functions—rule management, report verification, dataset curation, and user role control—are protected by server-side role verification.',
    signInBtn: 'Sign In',
    restrictedTitle: 'Administrator Access Restricted',
    restrictedBody: (email: string) =>
      `You are signed in as ${email} (Normal User). Only accounts with the Administrator role can access this console.`,
    title: 'Administrator Console',
    subtitle:
      'Manage detection rules, review community scam reports, curate datasets, and inspect audit logs.',
    rerunBtn: 'Re-run Model Evaluation',
    rerunStart: 'Running zero-leakage evaluation...',
    rerunDone: 'Held-out evaluation metrics updated in PostgreSQL.',
    rerunError: 'Could not re-run evaluation.',
    tabs: {
      rules: 'Detection Rules',
      reports: 'Scam Reports',
      users: 'Users',
      datasets: 'Datasets',
      logs: 'Audit & Threat Logs',
    },
    colRule: 'Rule',
    colLanguages: 'Languages',
    colWeight: 'Weight',
    colStatus: 'Status',
    active: 'Active',
    disabled: 'Disabled',
    exportBtn: 'Export Verified JSON',
    reportLabel: (id: number) => `Report #${id}`,
    verifyBtn: 'Verify',
    rejectBtn: 'Reject',
    colEmail: 'Email',
    colProvider: 'Provider',
    colRole: 'Role',
    colAction: 'Action',
    switchToUser: 'Switch to user',
    switchToAdmin: 'Switch to admin',
    addSampleTitle: (name: string) => `Add Labelled Sample (${name})`,
    labelScam: 'Scam',
    labelLegit: 'Legitimate',
    splitTrain: 'Train split',
    splitTest: 'Held-out Test split',
    samplePlaceholder: 'Anonymized sample message...',
    addSampleBtn: 'Add Sample',
    auditLogsTitle: 'Audit Logs',
    threatLogsTitle: 'Threat Intelligence Logs',
    roleAdmin: 'admin',
    roleUser: 'user',
    updatedRule: (id: string) => `Updated rule ${id}.`,
    updatedReport: (id: number, status: string) => `Report #${id} marked as ${status}.`,
    updatedUserRole: (id: number, role: string) => `Updated user #${id} role to ${role}.`,
    addedSample: 'Added anonymized sample to dataset.',
    genericError: 'Request failed.',
    accessDenied: 'Access denied.',
    loadError: 'Unable to load admin console.',
  },
  si: {
    signInRequiredTitle: 'පරිපාලක පිවිසුම අවශ්‍යයි',
    signInRequiredBody:
      'සියලුම පරිපාලන කාර්යයන් — නීති කළමනාකරණය, වාර්තා තහවුරු කිරීම, දත්ත කට්ටල නඩත්තුව සහ පරිශීලක භූමිකා පාලනය — සේවාදායක පැත්තේ භූමිකා සත්‍යාපනය මගින් ආරක්ෂා කර ඇත.',
    signInBtn: 'පිවිසෙන්න',
    restrictedTitle: 'පරිපාලක ප්‍රවේශය සීමා කර ඇත',
    restrictedBody: (email: string) =>
      `ඔබ පිවිස සිටින්නේ ${email} (සාමාන්‍ය පරිශීලක) ලෙසයි. පරිපාලක භූමිකාව ඇති ගිණුම්වලට පමණක් මෙම පුවරුවට ප්‍රවේශ විය හැක.`,
    title: 'පරිපාලක පුවරුව',
    subtitle:
      'හඳුනාගැනීමේ නීති කළමනාකරණය කරන්න, ප්‍රජා වාර්තා සමාලෝචනය කරන්න, දත්ත කට්ටල යාවත්කාලීන කරන්න සහ ලොග් පරීක්ෂා කරන්න.',
    rerunBtn: 'ආකෘති ඇගයීම නැවත ධාවනය කරන්න',
    rerunStart: 'ඇගයීම ක්‍රියාත්මක වෙමින්...',
    rerunDone: 'ඇගයීම් දත්ත PostgreSQL හි යාවත්කාලීන කරන ලදී.',
    rerunError: 'ඇගයීම නැවත ධාවනය කළ නොහැකි විය.',
    tabs: {
      rules: 'හඳුනාගැනීමේ නීති',
      reports: 'වංචා වාර්තා',
      users: 'පරිශීලකයින්',
      datasets: 'දත්ත කට්ටල',
      logs: 'විගණන & තර්ජන ලොග්',
    },
    colRule: 'නීතිය',
    colLanguages: 'භාෂා',
    colWeight: 'බර',
    colStatus: 'තත්ත්වය',
    active: 'සක්‍රීයයි',
    disabled: 'අක්‍රීයයි',
    exportBtn: 'තහවුරු කළ JSON නිර්යාත කරන්න',
    reportLabel: (id: number) => `වාර්තාව #${id}`,
    verifyBtn: 'තහවුරු කරන්න',
    rejectBtn: 'ප්‍රතික්ෂේප කරන්න',
    colEmail: 'විද්‍යුත් තැපෑල',
    colProvider: 'සපයන්නා',
    colRole: 'භූමිකාව',
    colAction: 'ක්‍රියාව',
    switchToUser: 'පරිශීලකයාට මාරු කරන්න',
    switchToAdmin: 'පරිපාලකට මාරු කරන්න',
    addSampleTitle: (name: string) => `ලේබල් කළ නියැදියක් එක් කරන්න (${name})`,
    labelScam: 'වංචාව',
    labelLegit: 'නීත්‍යානුකූල',
    splitTrain: 'පුහුණු කොටස',
    splitTest: 'පරීක්ෂණ කොටස',
    samplePlaceholder: 'නිර්නාමික නියැදි පණිවිඩය...',
    addSampleBtn: 'නියැදිය එක් කරන්න',
    auditLogsTitle: 'විගණන ලොග්',
    threatLogsTitle: 'තර්ජන බුද්ධි ලොග්',
    roleAdmin: 'පරිපාලක',
    roleUser: 'පරිශීලක',
    updatedRule: (id: string) => `${id} නීතිය යාවත්කාලීන කරන ලදී.`,
    updatedReport: (id: number, status: string) => `වාර්තාව #${id} — ${status}.`,
    updatedUserRole: (id: number, role: string) => `පරිශීලක #${id} භූමිකාව ${role} ලෙස යාවත්කාලීන කරන ලදී.`,
    addedSample: 'නිර්නාමික නියැදිය දත්ත කට්ටලයට එක් කරන ලදී.',
    genericError: 'ඉල්ලීම අසාර්ථක විය.',
    accessDenied: 'ප්‍රවේශය ප්‍රතික්ෂේප විය.',
    loadError: 'පරිපාලක පුවරුව පූරණය කළ නොහැකි විය.',
  },
  ta: {
    signInRequiredTitle: 'நிர்வாகி உள்நுழைவு தேவை',
    signInRequiredBody:
      'அனைத்து நிர்வாகச் செயல்பாடுகளும் — விதி மேலாண்மை, புகார் சரிபார்ப்பு, தரவுத்தொகுப்பு பராமரிப்பு மற்றும் பயனர் பங்கு கட்டுப்பாடு — சர்வர் பக்க பங்கு சரிபார்ப்பால் பாதுகாக்கப்பட்டுள்ளன.',
    signInBtn: 'உள்நுழைக',
    restrictedTitle: 'நிர்வாகி அணுகல் கட்டுப்படுத்தப்பட்டுள்ளது',
    restrictedBody: (email: string) =>
      `நீங்கள் ${email} (சாதாரண பயனர்) ஆக உள்நுழைந்துள்ளீர்கள். நிர்வாகி பங்கு கொண்ட கணக்குகள் மட்டுமே இந்தப் பலகையை அணுக முடியும்.`,
    title: 'நிர்வாகப் பலகை',
    subtitle:
      'கண்டறிதல் விதிகளை நிர்வகிக்கவும், சமூக மோசடி புகார்களை மதிப்பாய்வு செய்யவும், தரவுத்தொகுப்புகளைப் பராமரிக்கவும் மற்றும் பதிவுகளைப் பார்க்கவும்.',
    rerunBtn: 'மாதிரி மதிப்பீட்டை மீண்டும் இயக்கு',
    rerunStart: 'மதிப்பீடு இயக்கப்படுகிறது...',
    rerunDone: 'மதிப்பீட்டு அளவுகள் PostgreSQL இல் புதுப்பிக்கப்பட்டன.',
    rerunError: 'மதிப்பீட்டை மீண்டும் இயக்க முடியவில்லை.',
    tabs: {
      rules: 'கண்டறிதல் விதிகள்',
      reports: 'மோசடி புகார்கள்',
      users: 'பயனர்கள்',
      datasets: 'தரவுத்தொகுப்புகள்',
      logs: 'தணிக்கை & அச்சுறுத்தல் பதிவுகள்',
    },
    colRule: 'விதி',
    colLanguages: 'மொழிகள்',
    colWeight: 'எடை',
    colStatus: 'நிலை',
    active: 'செயலில்',
    disabled: 'முடக்கப்பட்டது',
    exportBtn: 'சரிபார்க்கப்பட்ட JSON ஏற்றுமதி',
    reportLabel: (id: number) => `புகார் #${id}`,
    verifyBtn: 'சரிபார்',
    rejectBtn: 'நிராகரி',
    colEmail: 'மின்னஞ்சல்',
    colProvider: 'வழங்குநர்',
    colRole: 'பங்கு',
    colAction: 'செயல்',
    switchToUser: 'பயனராக மாற்று',
    switchToAdmin: 'நிர்வாகியாக மாற்று',
    addSampleTitle: (name: string) => `வகைப்படுத்தப்பட்ட மாதிரியைச் சேர் (${name})`,
    labelScam: 'மோசடி',
    labelLegit: 'முறையானது',
    splitTrain: 'பயிற்சிப் பிரிவு',
    splitTest: 'சோதனைப் பிரிவு',
    samplePlaceholder: 'பெயர் மறைக்கப்பட்ட மாதிரிச் செய்தி...',
    addSampleBtn: 'மாதிரி சேர்',
    auditLogsTitle: 'தணிக்கைப் பதிவுகள்',
    threatLogsTitle: 'அச்சுறுத்தல் நுண்ணறிவுப் பதிவுகள்',
    roleAdmin: 'நிர்வாகி',
    roleUser: 'பயனர்',
    updatedRule: (id: string) => `${id} விதி புதுப்பிக்கப்பட்டது.`,
    updatedReport: (id: number, status: string) => `புகார் #${id} — ${status}.`,
    updatedUserRole: (id: number, role: string) => `பயனர் #${id} பங்கு ${role} ஆக மாற்றப்பட்டது.`,
    addedSample: 'பெயர் மறைக்கப்பட்ட மாதிரி தரவுத்தொகுப்பில் சேர்க்கப்பட்டது.',
    genericError: 'கோரிக்கை தோல்வியடைந்தது.',
    accessDenied: 'அணுகல் மறுக்கப்பட்டது.',
    loadError: 'நிர்வாகப் பலகையை ஏற்ற முடியவில்லை.',
  },
} as const;

export const AUTH_COPY = {
  en: {
    loginTitle: 'Sign in to CyberGuard',
    registerTitle: 'Create an account',
    forgotTitle: 'Reset your password',
    loginSub: 'Access saved scans, personal preferences, and role-based tools.',
    registerSub: 'Register a standard user account with secure password hashing.',
    forgotSub: 'Enter your email address to request a reset token.',
    tabLogin: 'Sign In',
    tabRegister: 'Register',
    tabForgot: 'Forgot',
    googleBtn: 'Continue with Google',
    orEmail: 'or use email',
    fullName: 'Full name',
    namePlaceholder: 'Kamal Perera',
    email: 'Email address',
    password: 'Password',
    pwRegisterPlaceholder: 'Minimum 8 characters',
    pwLoginPlaceholder: 'Enter password',
    prefLang: 'Preferred guidance language',
    waiting: 'Please wait...',
    submitLogin: 'Sign In',
    submitRegister: 'Create Account',
    submitForgot: 'Request Reset',
    closeAria: 'Close sign-in dialog',
  },
  si: {
    loginTitle: 'CyberGuard වෙත පිවිසෙන්න',
    registerTitle: 'ගිණුමක් සාදන්න',
    forgotTitle: 'මුරපදය යළි පිහිටුවන්න',
    loginSub: 'සුරැකි පරීක්ෂණ, පුද්ගලික සැකසුම් සහ මෙවලම් වෙත ප්‍රවේශ වන්න.',
    registerSub: 'ආරක්ෂිත මුරපද කේතනය සහිත සාමාන්‍ය පරිශීලක ගිණුමක් සාදන්න.',
    forgotSub: 'යළි පිහිටුවීමේ ටෝකනයක් ඉල්ලීමට ඔබේ විද්‍යුත් තැපෑල ඇතුළත් කරන්න.',
    tabLogin: 'පිවිසෙන්න',
    tabRegister: 'ලියාපදිංචි',
    tabForgot: 'අමතක වුණා',
    googleBtn: 'Google සමඟ ඉදිරියට යන්න',
    orEmail: 'හෝ විද්‍යුත් තැපෑල භාවිතා කරන්න',
    fullName: 'සම්පූර්ණ නම',
    namePlaceholder: 'කමල් පෙරේරා',
    email: 'විද්‍යුත් තැපැල් ලිපිනය',
    password: 'මුරපදය',
    pwRegisterPlaceholder: 'අවම අක්ෂර 8ක්',
    pwLoginPlaceholder: 'මුරපදය ඇතුළත් කරන්න',
    prefLang: 'කැමති මගපෙන්වීම් භාෂාව',
    waiting: 'කරුණාකර රැඳී සිටින්න...',
    submitLogin: 'පිවිසෙන්න',
    submitRegister: 'ගිණුම සාදන්න',
    submitForgot: 'යළි පිහිටුවීම ඉල්ලන්න',
    closeAria: 'පිවිසුම් කවුළුව වසන්න',
  },
  ta: {
    loginTitle: 'CyberGuard இல் உள்நுழைக',
    registerTitle: 'கணக்கை உருவாக்கவும்',
    forgotTitle: 'கடவுச்சொல்லை மீட்டமைக்கவும்',
    loginSub: 'சேமிக்கப்பட்ட ஸ்கேன்கள், விருப்பங்கள் மற்றும் கருவிகளை அணுகவும்.',
    registerSub: 'பாதுகாப்பான கடவுச்சொல் குறியாக்கத்துடன் சாதாரண பயனர் கணக்கைத் தொடங்கவும்.',
    forgotSub: 'மீட்டமைப்பு டோக்கனைக் கோர உங்கள் மின்னஞ்சல் முகவரியை உள்ளிடவும்.',
    tabLogin: 'உள்நுழைக',
    tabRegister: 'பதிவு',
    tabForgot: 'மறந்தது',
    googleBtn: 'Google மூலம் தொடரவும்',
    orEmail: 'அல்லது மின்னஞ்சலைப் பயன்படுத்தவும்',
    fullName: 'முழுப் பெயர்',
    namePlaceholder: 'கமல் பெரேரா',
    email: 'மின்னஞ்சல் முகவரி',
    password: 'கடவுச்சொல்',
    pwRegisterPlaceholder: 'குறைந்தபட்சம் 8 எழுத்துகள்',
    pwLoginPlaceholder: 'கடவுச்சொல்லை உள்ளிடவும்',
    prefLang: 'விருப்ப வழிகாட்டல் மொழி',
    waiting: 'தயவுசெய்து காத்திருக்கவும்...',
    submitLogin: 'உள்நுழைக',
    submitRegister: 'கணக்கை உருவாக்கு',
    submitForgot: 'மீட்டமைப்பைக் கோரு',
    closeAria: 'உள்நுழைவு சாளரத்தை மூடு',
  },
} as const;

export const AUTH_PANEL_COPY = {
  en: {
    backToHome: 'Back to home',
    backToDashboard: 'Back to dashboard',
    panelHeading: 'Explainable protection built for Sri Lanka',
    panelBody:
      'Sign in to keep your scan history organized, track suspicious links, and contribute anonymized scam reports across English, Sinhala, and Tamil.',
    panelPoints: [
      {
        title: 'Hybrid rule and ML inspection',
        detail: 'Transparent R01–R12 risk triggers combined with multilingual TF-IDF classification.',
      },
      {
        title: 'Privacy-conscious handling',
        detail: 'Submitted reports can be anonymized before review and never expose your credentials.',
      },
      {
        title: 'Role-verified administration',
        detail: 'Server-side Firebase token checks protect rule management and verified dataset curation.',
      },
    ],
    footerNote: 'No account is required to scan messages or check suspicious URLs.',
    switchToRegister: 'New to CyberGuard?',
    switchToRegisterLink: 'Create an account',
    switchToLogin: 'Already have an account?',
    switchToLoginLink: 'Sign in',
    showPassword: 'Show password',
    hidePassword: 'Hide password',
  },
  si: {
    backToHome: 'මුල් පිටුවට',
    backToDashboard: 'උපකරණ පුවරුවට',
    panelHeading: 'ශ්‍රී ලංකාව වෙනුවෙන් නිර්මාණය කළ විනිවිදභාවයෙන් යුත් ආරක්ෂාව',
    panelBody:
      'ඔබේ ස්කෑන් ඉතිහාසය සුරැකීමට, සැක සහිත සබැඳි පරීක්ෂා කිරීමට සහ සිංහල, දෙමළ හා ඉංග්‍රීසි භාෂාවලින් නිර්නාමික වංචා වාර්තා එවීමට පිවිසෙන්න.',
    panelPoints: [
      {
        title: 'නීති සහ ML දෙමුහුන් පරීක්ෂාව',
        detail: 'විනිවිදභාවයෙන් යුත් R01–R12 නීති සහ බහුභාෂා TF-IDF වර්ගීකරණය එක්ව ක්‍රියා කරයි.',
      },
      {
        title: 'පෞද්ගලිකත්වය සුරකින ක්‍රියාවලිය',
        detail: 'වාර්තා සමාලෝචනයට පෙර නිර්නාමික කළ හැකි අතර ඔබේ මුරපද කිසිවිටෙක හෙළි නොවේ.',
      },
      {
        title: 'සේවාදායකයෙන් තහවුරු කළ පරිපාලනය',
        detail: 'නීති කළමනාකරණය සහ දත්ත නඩත්තුව සේවාදායක ටෝකන් සත්‍යාපනයෙන් ආරක්ෂා වේ.',
      },
    ],
    footerNote: 'පණිවිඩ හෝ URL පරීක්ෂා කිරීමට ගිණුමක් අවශ්‍ය නොවේ.',
    switchToRegister: 'CyberGuard වෙත අලුත්ද?',
    switchToRegisterLink: 'ගිණුමක් සාදන්න',
    switchToLogin: 'දැනටමත් ගිණුමක් තිබේද?',
    switchToLoginLink: 'පිවිසෙන්න',
    showPassword: 'මුරපදය පෙන්වන්න',
    hidePassword: 'මුරපදය සඟවන්න',
  },
  ta: {
    backToHome: 'முகப்புப் பக்கத்திற்கு',
    backToDashboard: 'டாஷ்போர்டுக்கு',
    panelHeading: 'இலங்கைக்கான விளக்கக்கூடிய இணையப் பாதுகாப்பு',
    panelBody:
      'உங்கள் ஸ்கேன் வரலாற்றைச் சேமிக்கவும், சந்தேகத்திற்குரிய இணைப்புகளைப் பின்தொடரவும், தமிழ், சிங்களம் மற்றும் ஆங்கிலத்தில் மோசடிப் புகார்களை அனுப்பவும் உள்நுழையவும்.',
    panelPoints: [
      {
        title: 'விதி மற்றும் ML கலப்பின ஆய்வு',
        detail: 'வெளிப்படையான R01–R12 அபாய விதிகளுடன் பன்மொழி TF-IDF வகைப்பாடு இணைந்து செயல்படும்.',
      },
      {
        title: 'தனியுரிமையைப் பாதுகாக்கும் அமைப்பு',
        detail: 'சமர்ப்பிக்கும் புகார்களைப் பெயர் மறைத்து அனுப்பலாம்; கடவுச்சொற்கள் பாதுகாப்பாகக் குறியாக்கப்படும்.',
      },
      {
        title: 'சர்வர் பக்க நிர்வாகப் பாதுகாப்பு',
        detail: 'விதி மேலாண்மை மற்றும் தரவுத் தொகுப்புப் பராமரிப்பு Firebase டோக்கன் சரிபார்ப்பால் பாதுகாக்கப்படும்.',
      },
    ],
    footerNote: 'செய்திகள் அல்லது இணைப்புகளை ஸ்கேன் செய்ய கணக்கு தேவையில்லை.',
    switchToRegister: 'CyberGuard இல் புதியவரா?',
    switchToRegisterLink: 'கணக்கை உருவாக்கு',
    switchToLogin: 'ஏற்கனவே கணக்கு உள்ளதா?',
    switchToLoginLink: 'உள்நுழைக',
    showPassword: 'கடவுச்சொல்லைக் காட்டு',
    hidePassword: 'கடவுச்சொல்லை மறை',
  },
} as const;

export const LANDING_COPY = {
  en: {
    nav: {
      capabilities: 'Capabilities',
      languages: 'Languages',
      howItWorks: 'How it works',
      research: 'Research',
      signIn: 'Sign in',
      openDashboard: 'Open dashboard',
    },
    hero: {
      meta: 'Sri Lanka · Multilingual Explainable AI',
      title: 'Intelligent Scam Defense Across Every Language',
      subtitle:
        'CyberGuard inspects suspicious SMS, WhatsApp messages, and phishing links across English, Sinhala, Tamil, Singlish, Tanglish, and code-mixed text—showing exactly why a message looks risky and what to do next.',
      primaryCta: 'Open dashboard',
      secondaryCta: 'Scan a message now',
      tertiaryCta: 'Create free account',
      languageLine: 'English · සිංහල · தமிழ் · Singlish · Tanglish · Code-Mixed',
      slideLabel: 'Scene',
      slides: [
        'Global threat network analysis',
        'Layered glass shield protection',
        'Real-time URL arc inspection',
        'Explainable multilingual defense',
      ],
    },
    capabilities: {
      eyebrow: 'Core protection',
      title: 'Built to explain every verdict, not just score it',
      subtitle:
        'Every tool connects directly to the CyberGuard hybrid engine, PostgreSQL storage, and trilingual safety guidance.',
      cards: {
        message: {
          title: 'Multilingual Message Scanner',
          body: 'Combine transparent R01–R12 context rules with a trained TF-IDF classifier to detect OTP traps, bank impersonation, fake jobs, parcel fees, and prize scams.',
          meta: 'Script detection · Highlighted triggers · Actionable advice',
          cta: 'Launch scanner',
        },
        url: {
          title: 'Static URL & Link Checker',
          body: 'Spot lookalike domains, IP-literal links, risky TLDs, credential paths, and Google Safe Browsing matches before visiting an unfamiliar site.',
          meta: 'Heuristic analysis · Safe Browsing v4',
          cta: 'Check a link',
        },
        report: {
          title: 'Community Scam Reporting',
          body: 'Share suspicious messages anonymously to strengthen local awareness. Administrators review, verify, and curate reports with audit logging.',
          meta: 'Anonymized submission · Admin review queue',
          cta: 'Report a scam',
        },
        learn: {
          title: 'Categories & Safety Learning',
          body: 'Explore eight common Sri Lankan fraud patterns and practical step-by-step guidance available in English, Sinhala, and Tamil.',
          meta: '8 scam categories · Plain-language guides',
          cta: 'Explore guides',
        },
      },
    },
    languagesSection: {
      eyebrow: 'Language-aware detection',
      title: 'Six Sri Lankan ways people actually text',
      subtitle:
        'Instead of relying only on external translation, CyberGuard detects script proportions and analyzes native and transliterated phrasing directly.',
      items: [
        { name: 'English', native: 'EN', note: 'Banking, courier, telecom, and OTP phishing lures.' },
        { name: 'Sinhala', native: 'සිංහල', note: 'Unicode script detection with localized rule cues.' },
        { name: 'Tamil', native: 'தமிழ்', note: 'Unicode script detection with Tamil guidance.' },
        { name: 'Singlish', native: 'Romanized SI', note: 'Sinhala written in Latin characters over SMS.' },
        { name: 'Tanglish', native: 'Romanized TA', note: 'Tamil written in Latin characters on WhatsApp.' },
        { name: 'Code-Mixed', native: 'EN + SI / TA', note: 'Real-world mixed messages combining scripts.' },
      ],
    },
    workflow: {
      eyebrow: 'How it works',
      title: 'From suspicious message to clear decision in three steps',
      steps: [
        {
          step: '01',
          title: 'Paste text or a URL',
          body: 'Drop in an SMS, chat message, or link without exposing your account details.',
        },
        {
          step: '02',
          title: 'Hybrid engine explains the risk',
          body: 'Script detection, R01–R12 rules, and TF-IDF similarity score the content and surface the exact phrases that fired.',
        },
        {
          step: '03',
          title: 'Act safely in your language',
          body: 'Read tailored safety advice in English, Sinhala, or Tamil, inspect any embedded URL, or submit an anonymized report.',
        },
      ],
      researchLink: 'Inspect zero-leakage evaluation metrics',
      proofNote:
        'Evaluation metrics are measured on a held-out test split with no data leakage—inspect the confusion matrix and per-language F1 scores directly inside Research & Eval.',
    },
    cta: {
      title: 'Stay ahead of everyday online scams',
      subtitle:
        'Open the full CyberGuard dashboard immediately with no login required, or sign in to keep your personal scan history.',
      primary: 'Open dashboard',
      secondary: 'Sign in or register',
    },
    footer: {
      tagline: 'Explainable multilingual scam detection research platform for Sri Lanka.',
      links: {
        dashboard: 'Dashboard',
        scanner: 'Message Scanner',
        urlChecker: 'URL Checker',
        research: 'Research & Eval',
        signIn: 'Sign In',
      },
      rights: '© 2026 CyberGuard · BICT (Hons) Research Project',
    },
  },
  si: {
    nav: {
      capabilities: 'හැකියාවන්',
      languages: 'භාෂා',
      howItWorks: 'ක්‍රියා කරන ආකාරය',
      research: 'පර්යේෂණ',
      signIn: 'පිවිසෙන්න',
      openDashboard: 'පුවරුව අරින්න',
    },
    hero: {
      meta: 'ශ්‍රී ලංකාව · බහුභාෂා පැහැදිලි කළ හැකි AI',
      title: 'සෑම භාෂාවකින්ම බුද්ධිමත් වංචා ආරක්ෂාව',
      subtitle:
        'CyberGuard මගින් සිංහල, දෙමළ, ඉංග්‍රීසි, Singlish, Tanglish සහ මිශ්‍ර භාෂා පණිවිඩ හා සැක සහිත සබැඳි පරීක්ෂා කර අවදානමට හේතුව සහ ඊළඟට කළ යුතු දේ පැහැදිලිව පෙන්වයි.',
      primaryCta: 'පුවරුව අරින්න',
      secondaryCta: 'පණිවිඩයක් ස්කෑන් කරන්න',
      tertiaryCta: 'නොමිලේ ගිණුමක් සාදන්න',
      languageLine: 'English · සිංහල · தமிழ் · Singlish · Tanglish · මිශ්‍ර භාෂා',
      slideLabel: 'දර්ශනය',
      slides: [
        'ගෝලීය තර්ජන ජාල විශ්ලේෂණය',
        'ස්ථර ගත වීදුරු ආරක්ෂණ පලිහ',
        'ක්ෂණික URL සබැඳි පරීක්ෂාව',
        'පැහැදිලි කළ හැකි බහුභාෂා ආරක්ෂාව',
      ],
    },
    capabilities: {
      eyebrow: 'ප්‍රධාන ආරක්ෂාව',
      title: 'ලකුණක් පමණක් නොව, සෑම තීරණයක්ම පැහැදිලි කරන පද්ධතියක්',
      subtitle:
        'සෑම මෙවලමක්ම CyberGuard දෙමුහුන් එන්ජිම, PostgreSQL දත්ත ගබඩාව සහ ත්‍රිභාෂා මගපෙන්වීම් සමඟ සෘජුව සම්බන්ධ වේ.',
      cards: {
        message: {
          title: 'බහුභාෂා පණිවිඩ ස්කෑනරය',
          body: 'OTP උගුල්, බැංකු වංචා, ව්‍යාජ රැකියා, පාර්සල් ගාස්තු සහ තෑගි වංචා හඳුනා ගැනීමට R01–R12 නීති සහ TF-IDF ආකෘතිය එක්ව ක්‍රියා කරයි.',
          meta: 'අක්ෂර හඳුනාගැනීම · ප්‍රධාන සලකුණු · ආරක්ෂක උපදෙස්',
          cta: 'ස්කෑනරය අරින්න',
        },
        url: {
          title: 'URL සහ සබැඳි පරීක්ෂකය',
          body: 'නොදන්නා වෙබ් අඩවියකට යාමට පෙර ව්‍යාජ ඩොමේන්, IP සබැඳි, අවදානම් TLD සහ Google Safe Browsing ගැලපීම් පරීක්ෂා කරන්න.',
          meta: 'Heuristic විශ්ලේෂණය · Safe Browsing v4',
          cta: 'සබැඳියක් පරීක්ෂා කරන්න',
        },
        report: {
          title: 'ප්‍රජා වංචා වාර්තාකරණය',
          body: 'සැක සහිත පණිවිඩ නිර්නාමිකව බෙදාගන්න. පරිපාලකවරුන් වාර්තා සමාලෝචනය කර තහවුරු කරයි.',
          meta: 'නිර්නාමික වාර්තා · පරිපාලක සමාලෝචනය',
          cta: 'වංචාවක් වාර්තා කරන්න',
        },
        learn: {
          title: 'වර්ගීකරණය සහ ආරක්ෂක අධ්‍යාපනය',
          body: 'ශ්‍රී ලංකාවේ බහුලව දැකිය හැකි වංචා වර්ග අටක් සහ සරල ආරක්ෂක පියවර සිංහල, දෙමළ සහ ඉංග්‍රීසි භාෂාවලින් ඉගෙන ගන්න.',
          meta: 'වංචා වර්ග 8 · සරල මගපෙන්වීම්',
          cta: 'මාර්ගෝපදේශ බලන්න',
        },
      },
    },
    languagesSection: {
      eyebrow: 'භාෂා-සංවේදී හඳුනාගැනීම',
      title: 'ශ්‍රී ලාංකිකයින් පණිවිඩ ලියන ආකාර හයකටම සහාය',
      subtitle:
        'පරිවර්තනය මත පමණක් යැපෙන්නේ නැතිව, CyberGuard අක්ෂර ප්‍රමාණයන් හඳුනාගෙන ස්වදේශීය හා Singlish/Tanglish වචන සෘජුව විශ්ලේෂණය කරයි.',
      items: [
        { name: 'English', native: 'EN', note: 'බැංකු, කුරියර්, ටෙලිකොම් සහ OTP වංචා.' },
        { name: 'සිංහල', native: 'Unicode SI', note: 'සිංහල අක්ෂර හඳුනාගැනීම සහ දේශීය නීති.' },
        { name: 'தமிழ்', native: 'Unicode TA', note: 'දෙමළ අක්ෂර හඳුනාගැනීම සහ දෙමළ උපදෙස්.' },
        { name: 'Singlish', native: 'රෝමනීකෘත SI', note: 'ඉංග්‍රීසි අකුරින් ලියූ සිංහල SMS පණිවිඩ.' },
        { name: 'Tanglish', native: 'රෝමනීකෘත TA', note: 'ඉංග්‍රීසි අකුරින් ලියූ දෙමළ WhatsApp පණිවිඩ.' },
        { name: 'මිශ්‍ර භාෂා', native: 'EN + SI / TA', note: 'භාෂා කිහිපයක් මිශ්‍ර කර ලියූ පණිවිඩ.' },
      ],
    },
    workflow: {
      eyebrow: 'ක්‍රියා කරන ආකාරය',
      title: 'පියවර තුනකින් පැහැදිලි ආරක්ෂක තීරණයක්',
      steps: [
        {
          step: '01',
          title: 'පණිවිඩය හෝ URL එක අලවන්න',
          body: 'ඔබේ පුද්ගලික ගිණුම් තොරතුරු ලබා නොදී SMS, චැට් පණිවිඩයක් හෝ සබැඳියක් ඇතුළත් කරන්න.',
        },
        {
          step: '02',
          title: 'දෙමුහුන් එන්ජිම හේතුව පෙන්වයි',
          body: 'අක්ෂර හඳුනාගැනීම, R01–R12 නීති සහ TF-IDF ආකෘතිය මගින් අවදානම් වචන පැහැදිලිව ඉස්මතු කරයි.',
        },
        {
          step: '03',
          title: 'ඔබේ භාෂාවෙන් ආරක්ෂිත පියවර ගන්න',
          body: 'සිංහල, දෙමළ හෝ ඉංග්‍රීසි උපදෙස් කියවන්න, සබැඳි පරීක්ෂා කරන්න හෝ නිර්නාමිකව වාර්තා කරන්න.',
        },
      ],
      researchLink: 'ඇගයීම් දත්ත පරීක්ෂා කරන්න',
      proofNote:
        'දත්ත කාන්දුවකින් තොර පරීක්ෂණ කොටසක් මත ඇගයීම් ලකුණු ගණනය කර ඇත — ව්‍යාකූලතා න්‍යාසය සහ භාෂා අනුව F1 ලකුණු පර්යේෂණ පිටුවේ බලන්න.',
    },
    cta: {
      title: 'දෛනික අන්තර්ජාල වංචාවලින් ආරක්ෂා වන්න',
      subtitle:
        'පිවිසීමකින් තොරව CyberGuard පුවරුව දැන්ම භාවිතා කරන්න, නැතහොත් ඔබේ ස්කෑන් ඉතිහාසය සුරැකීමට ගිණුමක් සාදන්න.',
      primary: 'පුවරුව අරින්න',
      secondary: 'පිවිසෙන්න හෝ ලියාපදිංචි වන්න',
    },
    footer: {
      tagline: 'ශ්‍රී ලංකාව සඳහා පැහැදිලි කළ හැකි බහුභාෂා වංචා හඳුනාගැනීමේ පර්යේෂණ වේදිකාව.',
      links: {
        dashboard: 'උපකරණ පුවරුව',
        scanner: 'පණිවිඩ ස්කෑනරය',
        urlChecker: 'URL පරීක්ෂකය',
        research: 'පර්යේෂණ',
        signIn: 'පිවිසෙන්න',
      },
      rights: '© 2026 CyberGuard · BICT (Hons) පර්යේෂණ ව්‍යාපෘතිය',
    },
  },
  ta: {
    nav: {
      capabilities: 'சிறப்பம்சங்கள்',
      languages: 'மொழிகள்',
      howItWorks: 'செயல்முறை',
      research: 'ஆராய்ச்சி',
      signIn: 'உள்நுழைக',
      openDashboard: 'டாஷ்போர்டை திற',
    },
    hero: {
      meta: 'இலங்கை · பன்மொழி விளக்கக்கூடிய AI',
      title: 'அனைத்து மொழிகளிலும் நுண்ணறிவு மோசடிப் பாதுகாப்பு',
      subtitle:
        'CyberGuard தமிழ், சிங்களம், ஆங்கிலம், Singlish, Tanglish மற்றும் கலப்பு மொழிச் செய்திகளையும் சந்தேக இணைப்புகளையும் ஆய்வு செய்து, ஏன் ஆபத்தானது என்பதையும் அடுத்து என்ன செய்ய வேண்டும் என்பதையும் தெளிவாகக் காட்டுகிறது.',
      primaryCta: 'டாஷ்போர்டை திற',
      secondaryCta: 'செய்தியை ஸ்கேன் செய்',
      tertiaryCta: 'இலவசக் கணக்கை உருவாக்கு',
      languageLine: 'English · සිංහල · தமிழ் · Singlish · Tanglish · கலப்பு மொழி',
      slideLabel: 'காட்சி',
      slides: [
        'உலகளாவிய அச்சுறுத்தல் வலையமைப்பு ஆய்வு',
        'கண்ணாடிக் கவசப் பாதுகாப்பு அடுக்கு',
        'நேரடி URL இணைப்பு ஆய்வு',
        'விளக்கக்கூடிய பன்மொழிப் பாதுகாப்பு',
      ],
    },
    capabilities: {
      eyebrow: 'முக்கிய பாதுகாப்பு',
      title: 'மதிப்பெண் மட்டும் அல்லாமல் காரணத்தையும் விளக்கும் அமைப்பு',
      subtitle:
        'ஒவ்வொரு கருவியும் CyberGuard கலப்பின இயந்திரம், PostgreSQL தரவுத்தளம் மற்றும் மும்மொழி வழிகாட்டுதல்களுடன் நேரடியாக இணைந்துள்ளது.',
      cards: {
        message: {
          title: 'பன்மொழிச் செய்தி ஸ்கேனர்',
          body: 'OTP ஏமாற்றங்கள், வங்கிப் போலிச் செய்திகள், போலி வேலைகள், பார்சல் கட்டணம் மற்றும் பரிசு மோசடிகளைக் கண்டறிய R01–R12 விதிகளுடன் TF-IDF மாதிரியை இணைக்கிறது.',
          meta: 'எழுத்து முறை கண்டறிதல் · சந்தேகச் சொற்கள் · பாதுகாப்பு அறிவுரை',
          cta: 'ஸ்கேனரைத் திற',
        },
        url: {
          title: 'URL மற்றும் இணைப்பு சரிபார்ப்பு',
          body: 'தெரியாத இணையதளத்தைத் திறக்கும் முன்பே போலி டொமைன்கள், IP இணைப்புகள், ஆபத்தான TLD கள் மற்றும் Google Safe Browsing முடிவுகளைச் சரிபார்க்கவும்.',
          meta: 'Heuristic பகுப்பாய்வு · Safe Browsing v4',
          cta: 'இணைப்பைச் சரிபார்',
        },
        report: {
          title: 'சமூக மோசடிப் புகார்கள்',
          body: 'சந்தேகத்திற்குரிய செய்திகளைப் பெயர் மறைத்துப் பகிரவும். நிர்வாகிகள் புகார்களைச் சரிபார்த்துப் பாதுகாப்பாகப் பராமரிக்கிறார்கள்.',
          meta: 'பெயர் மறைத்த புகார் · நிர்வாகி மதிப்பாய்வு',
          cta: 'மோசடியை புகாரளி',
        },
        learn: {
          title: 'மோசடி வகைகள் மற்றும் கல்வி',
          body: 'இலங்கையில் பொதுவான எட்டு மோசடி முறைகளையும் எளிய பாதுகாப்பு வழிகாட்டிகளையும் தமிழ், சிங்களம் மற்றும் ஆங்கிலத்தில் அறிந்து கொள்ளுங்கள்.',
          meta: '8 மோசடி வகைகள் · எளிய வழிகாட்டிகள்',
          cta: 'வழிகாட்டிகளைப் பார்',
        },
      },
    },
    languagesSection: {
      eyebrow: 'மொழி-உணர்வு கண்டறிதல்',
      title: 'இலங்கையில் மக்கள் செய்தி அனுப்பும் ஆறு முறைகளுக்கும் ஆதரவு',
      subtitle:
        'வெளிப்புற மொழிபெயர்ப்பை மட்டுமே நம்பாமல், CyberGuard எழுத்து விகிதங்களைக் கண்டறிந்து நேரடியாக ஆய்வு செய்கிறது.',
      items: [
        { name: 'English', native: 'EN', note: 'வங்கி, கூரியர், தொலைத்தொடர்பு மற்றும் OTP மோசடிகள்.' },
        { name: 'සිංහල', native: 'Unicode SI', note: 'சிங்கள எழுத்து கண்டறிதலும் உள்ளூர் விதிகளும்.' },
        { name: 'தமிழ்', native: 'Unicode TA', note: 'தமிழ் எழுத்து கண்டறிதலும் தமிழ் வழிகாட்டுதலும்.' },
        { name: 'Singlish', native: 'ஆங்கில எழுத்து SI', note: 'ஆங்கில எழுத்துகளில் எழுதப்பட்ட சிங்கள SMS.' },
        { name: 'Tanglish', native: 'ஆங்கில எழுத்து TA', note: 'ஆங்கில எழுத்துகளில் எழுதப்பட்ட தமிழ் WhatsApp.' },
        { name: 'கலப்பு மொழி', native: 'EN + SI / TA', note: 'பல மொழிகள் கலந்த அன்றாடச் செய்திகள்.' },
      ],
    },
    workflow: {
      eyebrow: 'செயல்முறை',
      title: 'மூன்று படிகளில் தெளிவான பாதுகாப்பு முடிவு',
      steps: [
        {
          step: '01',
          title: 'செய்தி அல்லது இணைப்பை ஒட்டுக',
          body: 'உங்கள் கணக்குத் தகவலைப் பகிராமல் SMS, உரையாடல் செய்தி அல்லது URL ஐ உள்ளிடவும்.',
        },
        {
          step: '02',
          title: 'கலப்பின இயந்திரம் காரணத்தை விளக்கும்',
          body: 'எழுத்து ஆய்வு, R01–R12 விதிகள் மற்றும் TF-IDF ஒப்புமை ஆகியவை அபாயச் சொற்களைத் தெளிவாகக் காட்டும்.',
        },
        {
          step: '03',
          title: 'உங்கள் மொழியில் பாதுகாப்பாகச் செயல்படுக',
          body: 'தமிழ், சிங்களம் அல்லது ஆங்கில அறிவுரையைப் படித்து, இணைப்பைச் சரிபார்த்து அல்லது புகாரளிக்கவும்.',
        },
      ],
      researchLink: 'மதிப்பீட்டு அளவுகளைப் பார்',
      proofNote:
        'தரவுக் கசிவு இல்லாத தனித்து வைக்கப்பட்ட சோதனைப் பிரிவில் அனைத்து மதிப்பீடுகளும் அளவிடப்படுகின்றன — ஆராய்ச்சிப் பக்கத்தில் குழப்ப அணியையும் F1 மதிப்பெண்களையும் பார்க்கலாம்.',
    },
    cta: {
      title: 'அன்றாட இணைய மோசடிகளிலிருந்து பாதுகாப்பாக இருங்கள்',
      subtitle:
        'உள்நுழையாமலே CyberGuard டாஷ்போர்டை உடனடியாகப் பயன்படுத்தலாம்; அல்லது உங்கள் ஸ்கேன் வரலாற்றைச் சேமிக்கக் கணக்கை உருவாக்கலாம்.',
      primary: 'டாஷ்போர்டை திற',
      secondary: 'உள்நுழைக அல்லது பதிவு செய்',
    },
    footer: {
      tagline: 'இலங்கைக்கான விளக்கக்கூடிய பன்மொழி மோசடி கண்டறிதல் ஆராய்ச்சித் தளம்.',
      links: {
        dashboard: 'டாஷ்போர்டு',
        scanner: 'செய்தி ஸ்கேனர்',
        urlChecker: 'URL சரிபார்ப்பு',
        research: 'ஆராய்ச்சி',
        signIn: 'உள்நுழைக',
      },
      rights: '© 2026 CyberGuard · BICT (Hons) ஆராய்ச்சித் திட்டம்',
    },
  },
} as const;

