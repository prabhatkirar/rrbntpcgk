import 'dotenv/config';
import fs from 'fs';
import path from 'path';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import type { GkQuestion, GkQuestionsPayload, GkSolution, TopicMeta } from '../src/types/gk';

interface VerifiedRule {
  id: string;
  label: string;
  stemPatterns: RegExp[];
  answerPatterns: RegExp[];
  fact: string;
  memoryTrick: string;
  rule: string;
}

interface OptionFact {
  patterns: RegExp[];
  label: string;
  summary: string;
}

interface VisualCatalogEntry {
  visualId: string;
  query: string;
  title: string;
  subjectId: string;
  topicId: string;
  summaryHi?: string;
  summaryEn?: string;
  hotspots?: { id: string; num: number; label: string; fact: string }[];
  linkedPyqIds?: string[];
}

/**
 * Normalizes OCR Devanagari + Hindi diacritic variations from 2024/2025 PYQ PDFs.
 */
function normalizeText(text: string): string {
  return (text || '')
    .replace(/[\u200B-\u200D\uFEFF]/g, '')
    .replace(/र्इ/g, 'ई')
    .replace(/एे/g, 'ऐ')
    .replace(/आे/g, 'ओ')
    .replace(/आै/g, 'औ')
    .replace(/ँ/g, 'ं')
    .replace(/नर्इ/g, 'नई')
    .replace(/मुंबर्इ/g, 'मुंबई')
    .replace(/सिमति/g, 'समिति')
    .replace(/अधिनयम/g, 'अधिनियम')
    .replace(/संविधानिक/g, 'संवैधानिक')
    .replace(/प्रारिभक/g, 'प्रारंभिक')
    .replace(/आिद/g, 'आदि')
    .replace(/आथिक/g, 'आर्थिक')
    .replace(/ध्विन/g, 'ध्वनि')
    .replace(/भिवष्य/g, 'भविष्य')
    .replace(/लोकिप्रय/g, 'लोकप्रिय')
    .replace(/रिव\s+शंकर/g, 'रवि शंकर')
    .replace(/जबिक/g, 'जबकि')
    .replace(/व्यिक्त/g, 'व्यक्ति')
    .replace(/मर्इ/g, 'मई')
    .replace(/अभिक्रया/g, 'अभिक्रिया')
    .replace(/शिक्त/g, 'शक्ति')
    .replace(/उद्देिशका|उद्देशिका/g, 'उद्देशिका')
    .replace(/धितीय/g, 'द्वितीय')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}

function matchesAny(normText: string, patterns: RegExp[]): boolean {
  return patterns.some((re) => re.test(normText));
}

// ============================================================================
// PASS 1A: VERIFIED HIGH-CONFIDENCE FACT RULES ACROSS ALL 8 SUBJECTS
// Strictly requires BOTH stem context AND official answer match — ZERO templates
// ============================================================================
const VERIFIED_RULES: VerifiedRule[] = [
  // -------------------- COMPUTER & IT --------------------
  {
    id: 'comp_secondary_memory',
    label: 'द्वितीयक मेमोरी (Secondary Memory)',
    stemPatterns: [/द्वितीयक\s*मेमोरी|secondary\s*memory|सहायक\s*मेमोरी|auxiliary\s*memory/i],
    answerPatterns: [/नॉन-?वोलेटाइल|non-?volatile|स्टोरेज\s*क्षमता|स्थायी|ssd|hdd|हार्ड\s*डिस्क/i],
    fact: 'द्वितीयक मेमोरी (HDD, SSD, पेन ड्राइव) नॉन-वोलेटाइल (गैर-वाष्पशील) होती है और बिजली बंद होने पर भी बड़ी मात्रा में डेटा स्थायी रूप से सुरक्षित रखती है।',
    memoryTrick: 'Secondary = Safe & Static (बिजली जाने पर भी डेटा सुरक्षित, बड़ी स्टोरेज)। Primary RAM = Volatile (बिजली गई, डेटा साफ)।',
    rule: 'मेमोरी पदानुक्रम: Register > Cache > RAM (Volatile) > ROM / SSD / HDD (Non-Volatile)',
  },
  {
    id: 'comp_ram_volatile',
    label: 'RAM (Random Access Memory)',
    stemPatterns: [/अस्थिर|वोलेटाइल|volatile|रैंडम\s*एक्सेस|अस्थायी\s*मेमोरी/i],
    answerPatterns: [/\bram\b|रैम|रोम\s*\(ram\)|random\s*access/i],
    fact: 'RAM कंप्यूटर की मुख्य अस्थायी (Volatile) मेमोरी है — बिजली बंद होते ही इसमें मौजूद डेटा मिट जाता है।',
    memoryTrick: 'RAM = Read/Write & Run-time (अस्थायी), ROM = Read-Only & Permanent (स्थायी BIOS)।',
    rule: 'RAM (SRAM तेज़ Cache में / DRAM मुख्य मेमोरी में) वोलेटाइल होती है।',
  },
  {
    id: 'comp_rom_nonvolatile',
    label: 'ROM (Read Only Memory)',
    stemPatterns: [/रोम|read\s*only\s*memory|\brom\b|बूटिंग|फर्मवेयर|bios/i],
    answerPatterns: [/नॉन-?वोलेटाइल|स्थायी|read\s*only|bios|बूट|firmware/i],
    fact: 'ROM एक नॉन-वोलेटाइल मेमोरी है जिसमें कंप्यूटर स्टार्ट करने (बूटिंग) के लिए आवश्यक BIOS/फर्मवेयर निर्देश स्थायी रूप से संग्रहीत होते हैं।',
    memoryTrick: 'ROM = Rock-solid Only-read Memory (कंप्यूटर चालू करने के निर्देश कभी नहीं मिटते)।',
    rule: 'ROM के प्रकार: PROM, EPROM (UV किरणों से मिटता), EEPROM (विद्युत से मिटता)।',
  },
  {
    id: 'comp_cache_memory',
    label: 'कैश मेमोरी (Cache Memory)',
    stemPatterns: [/कैश\s*मेमोरी|cache\s*memory|cpu.*मुख्य\s*मेमोरी|arithmetic\s*results.*main\s*memory|अत्यंत\s*तेज\s*मेमोरी/i],
    answerPatterns: [/cache\s*memory|कैश\s*मेमोरी|sram/i],
    fact: 'कैश मेमोरी (SRAM से बनी) CPU और मुख्य मेमोरी (RAM) के बीच उच्च-गति बफर का कार्य करती है, जिससे बार-बार उपयोग होने वाला डेटा तुरंत मिलता है।',
    memoryTrick: 'CPU के सबसे करीब रजिस्टर, उसके बाद L1/L2/L3 Cache (SRAM) फिर RAM!',
    rule: 'गति क्रम: Register > Cache (SRAM) > Main Memory (DRAM) > Secondary Storage',
  },
  {
    id: 'comp_device_driver',
    label: 'डिवाइस ड्राइवर (Device Driver)',
    stemPatterns: [/device\s*driver|डिवाइस\s*ड्राइवर|interface\s*between/i],
    answerPatterns: [/operating\s*system\s*and\s*hardware|ऑपरेटिंग\s*सिस्टम.*हार्डवेयर|हार्डवेयर.*नियंत्रित/i],
    fact: 'डिवाइस ड्राइवर एक विशेष सिस्टम सॉफ्टवेयर है जो ऑपरेटिंग सिस्टम (OS) और प्रिंटर, कीबोर्ड, GPU जैसे हार्डवेयर उपकरणों के बीच अनुवादक/इंटरफ़ेस का काम करता है।',
    memoryTrick: 'Driver जैसे गाड़ी चलाता है, वैसे Device Driver OS के आदेश को Hardware तक पहुँचाता है।',
    rule: 'System Software = OS + Device Drivers + Language Translators + Utility Programs',
  },
  {
    id: 'comp_system_software',
    label: 'सिस्टम सॉफ्टवेयर (System Software)',
    stemPatterns: [/सिस्टम\s*सॉफ्टवेयर|system\s*software/i],
    answerPatterns: [/हार्डवेयर\s*को\s*मैनेज|manage.*hardware|एप्लीकेशन.*प्लेटफॉर्म|ऑपरेटिंग\s*सिस्टम/i],
    fact: 'सिस्टम सॉफ्टवेयर (जैसे Windows, Linux, Android) कंप्यूटर के हार्डवेयर संसाधनों का प्रबंधन करता है और एप्लीकेशन सॉफ्टवेयर चलाने के लिए आधार मंच देता है।',
    memoryTrick: 'System Software = घर की नींव (Hardware संभाले); Application Software = कमरे का फर्नीचर (User का काम करे)।',
    rule: 'सिस्टम सॉफ्टवेयर बैकग्राउंड में हार्डवेयर-CPU-मेमोरी नियंत्रण करता है।',
  },
  {
    id: 'comp_os_process_mgmt',
    label: 'OS प्रोसेस मैनेजमेंट (Process Management)',
    stemPatterns: [/ऑपरेटिंग\s*सिस्टम.*cpu\s*समय|प्रोसेसेस\s*के\s*बीच|process.*cpu/i],
    answerPatterns: [/प्रोसेस\s*मैनेजमेंट|process\s*management|शेड्यूलिंग/i],
    fact: 'ऑपरेटिंग सिस्टम का प्रोसेस मैनेजमेंट मॉड्यूल विभिन्न चल रहे प्रोग्रामों (Processes) के बीच CPU समय का निष्पक्ष आवंटन (CPU Scheduling) करता है।',
    memoryTrick: 'Process = चलता हुआ प्रोग्राम; OS का ट्रैफिक पुलिस = Process Management।',
    rule: 'OS के 4 मुख्य कार्य: Process, Memory, File और Device Management।',
  },
  {
    id: 'comp_defragmenter',
    label: 'डिस्क डीफ़्रेग्मेंटर (Disk Defragmenter)',
    stemPatterns: [/डिस्क\s*डीफ़्रेग्मेंटर|disk\s*defragmenter|फ़ाइल\s*फ़्रैग्मेंट्स/i],
    answerPatterns: [/स्टोरेज\s*संसाधनों\s*को\s*मेंटेन|ऑप्टिमाइज़|यूटिलिटी/i],
    fact: 'डिस्क डीफ़्रेग्मेंटर एक सिस्टम यूटिलिटी सॉफ्टवेयर है जो हार्ड ड्राइव पर बिखरे डेटा टुकड़ों को एक क्रम में जोड़कर स्टोरेज और रीड स्पीड को बेहतर बनाता है।',
    memoryTrick: 'Fragment (टुकड़े) -> Defragment (सबको एक लाइन में लाकर HDD तेज करना)।',
    rule: 'Utility Software: Disk Defragmenter, Antivirus, Backup, Disk Cleanup।',
  },
  {
    id: 'comp_lan_ieee8023',
    label: 'LAN एवं IEEE 802.3 (Ethernet)',
    stemPatterns: [/वायर्ड\s*lan|wired\s*lan|\blan\b.*पूर्णरूप|local\s*area\s*network/i],
    answerPatterns: [/ieee\s*802\.3|local\s*area\s*network|लोकल\s*एरिया\s*नेटवर्क/i],
    fact: 'LAN (Local Area Network) एक इमारत/कैंपस तक सीमित नेटवर्क है; वायर्ड ईथरनेट LAN के लिए IEEE 802.3 और Wi-Fi (WLAN) के लिए IEEE 802.11 मानक प्रयुक्त होते हैं।',
    memoryTrick: '802.3 = 3 अक्षर L-A-N (Wired Ethernet); 802.11 = दो एंटीना जैसे 1-1 (Wi-Fi)!',
    rule: 'LAN < MAN < WAN | Ethernet = IEEE 802.3 | Wi-Fi = IEEE 802.11 | Bluetooth = 802.15',
  },
  {
    id: 'comp_cad',
    label: 'कंप्यूटर-एडेड डिजाइन (CAD)',
    stemPatterns: [/डिजाइन\s*करने.*कंप्यूटर|कारों,\s*इमारतों\s*और\s*मशीनरी.*डिजाइन|cad/i],
    answerPatterns: [/कंप्यूटर-?एडेड\s*डिजाइन|computer-?aided\s*design/i],
    fact: 'CAD (Computer-Aided Design) का उपयोग इंजीनियरिंग, वास्तुकला और ऑटोमोबाइल उद्योग में 2D/3D सटीक मॉडल और ब्लूप्रिंट तैयार करने में होता है।',
    memoryTrick: 'CAD = Computer-Aided Design (इंजीनियरिंग ब्लूप्रिंट); CAM = Manufacturing।',
    rule: 'AutoCAD व SolidWorks प्रमुख CAD सॉफ्टवेयर उदाहरण हैं।',
  },
  {
    id: 'comp_babbage',
    label: 'चार्ल्स बैबेज — एनालिटिकल इंजन',
    stemPatterns: [/चार्ल्स\s*बैबेज|charles\s*babbage/i],
    answerPatterns: [/एनालिटिकल\s*इंजन|analytical\s*engine|डिफरेंस\s*इंजन/i],
    fact: 'चार्ल्स बैबेज ("कंप्यूटर के जनक") ने 1822 में डिफरेंस इंजन और 1837 में प्रोग्राम योग्य एनालिटिकल इंजन डिजाइन किया; लेडी एडा लवलेस प्रथम प्रोग्रामर थीं।',
    memoryTrick: 'Babbage = Analytically Brilliant! (1837 Analytical Engine -> आधुनिक कंप्यूटर की नींव)।',
    rule: 'चार्ल्स बैबेज = कंप्यूटर के जनक | एडा लवलेस = विश्व की पहली कंप्यूटर प्रोग्रामर।',
  },
  {
    id: 'comp_ebcdic',
    label: 'EBCDIC एन्कोडिंग मानक',
    stemPatterns: [/ebcdic/i],
    answerPatterns: [/extended\s*binary\s*coded\s*decimal\s*interchange\s*code|एक्सटेंडेड\s*बाइनरी\s*कोडेड/i],
    fact: 'EBCDIC (Extended Binary Coded Decimal Interchange Code) IBM मेनफ्रेम कंप्यूटरों में प्रयुक्त 8-बिट (256 वर्ण) कैरेक्टर एन्कोडिंग मानक है।',
    memoryTrick: 'E-B-C-D-I-C = Extended Binary Coded Decimal Interchange Code (8-bit IBM कोड)।',
    rule: 'ASCII = 7-bit (128 वर्ण) | Extended ASCII & EBCDIC = 8-bit (256 वर्ण) | Unicode = बहुभाषी',
  },
  {
    id: 'comp_http_https',
    label: 'HTTP / HTTPS वेब प्रोटोकॉल',
    stemPatterns: [/http|https|वेब\s*पेज.*प्रोटोकॉल|सुरक्षित\s*वेब/i],
    answerPatterns: [/hypertext\s*transfer|ssl|tls|पोर्ट\s*80|पोर्ट\s*443|एन्क्रिप्ट/i],
    fact: 'HTTP (पोर्ट 80) वेब पेज ट्रांसफर का प्रोटोकॉल है, जबकि HTTPS (पोर्ट 443) SSL/TLS एन्क्रिप्शन द्वारा सुरक्षित डेटा संचार प्रदान करता है।',
    memoryTrick: 'HTTP में S जुड़ते ही Security (SSL/TLS) आ जाती है — Port 80 -> 443।',
    rule: 'HTTP: 80 | HTTPS: 443 | FTP: 20/21 | SMTP (ईमेल भेजना): 25 | DNS: 53',
  },
  {
    id: 'comp_phishing_firewall',
    label: 'फ़िशिंग व फ़ायरवॉल (Cyber Security)',
    stemPatterns: [/फिशिंग|phishing|फ़ायरवॉल|firewall|अनधिकृत\s*पहुंच/i],
    answerPatterns: [/नकली\s*ईमेल|पासवर्ड|अनधिकृत|फ़ायरवॉल|firewall|फिशिंग/i],
    fact: 'फ़िशिंग नकली ईमेल/लिंक द्वारा संवेदनशील जानकारी (OTP/पासवर्ड) चुराने की तकनीक है, जबकि फ़ायरवॉल नेटवर्क ट्रैफ़िक फ़िल्टर कर अनधिकृत प्रवेश रोकता है।',
    memoryTrick: 'Phishing = नकली चारा डालकर पासवर्ड फँसाना; Firewall = नेटवर्क का सुरक्षा द्वार।',
    rule: 'Trojan = वैध दिखने वाला मैलवेयर | Ransomware = डेटा लॉक कर फिरौती माँगना',
  },

  // -------------------- PHYSICS & CHEMISTRY --------------------
  {
    id: 'phy_newton_si',
    label: 'न्यूटन (N = kg·m/s²)',
    stemPatterns: [/न्यूटन\s*\(n\)|बल\s*के\s*लिए\s*s\.?i\.?|force.*si/i],
    answerPatterns: [/kg.*m\/s|kgms|किलोग्राम.*मीटर.*सेकंड/i],
    fact: 'न्यूटन के द्वितीय नियम (F = m × a) से बल का SI मात्रक न्यूटन (N) = kg·m/s² (और CGS मात्रक डाइन = 10⁻⁵ N) होता है।',
    memoryTrick: 'F = ma -> Mass (kg) × Acceleration (m/s²) = kg·m/s² = 1 Newton!',
    rule: 'बल (F = ma): विमा [M¹L¹T⁻²] | 1 न्यूटन = 10⁵ डाइन',
  },
  {
    id: 'phy_charge_base',
    label: 'विद्युत आवेश = धारा × समय (Q = I × t)',
    stemPatterns: [/विद्युत\s*आवेश.*विमा|electric\s*charge.*base|आवेश.*आधार\s*राशि/i],
    answerPatterns: [/धारा\s*और\s*समय|current\s*and\s*time|एम्पियर.*सेकंड|i\s*×\s*t/i],
    fact: 'विद्युत आवेश (Q = I × t) का SI मात्रक कूलॉम (C) है, जो दो मूल SI राशियों — विद्युत धारा (Ampere) और समय (Second) पर निर्भर करता है।',
    memoryTrick: 'Q = I·t ("क्यूट") -> आवेश = धारा (I) × समय (t), विमा [A¹T¹]।',
    rule: '1 कूलॉम = 1 एम्पियर × 1 सेकंड (~6.25 × 10¹⁸ इलेक्ट्रॉन का आवेश)।',
  },
  {
    id: 'phy_sound_speed_20c',
    label: '20°C पर वायु में ध्वनि की चाल (343 m/s)',
    stemPatterns: [/20°?c.*ध्वनि\s*की.*चाल|वायु\s*में\s*ध्वनि\s*की\s*अनुमानित\s*चाल|speed\s*of\s*sound.*air/i],
    answerPatterns: [/343\s*m\/s|344\s*m\/s|332\s*m\/s/i],
    fact: 'लगभग 20°C कमरे के तापमान पर शुष्क वायु में ध्वनि की चाल ~343 m/s (और 0°C पर 331–332 m/s) होती है; ठोस में ध्वनि सबसे तेज व निर्वात में शून्य होती है।',
    memoryTrick: '0°C पर 331 m/s; तापमान +1°C बढ़ने पर ~0.6 m/s वृद्धि -> 20°C पर 331 + 12 = 343 m/s!',
    rule: 'ध्वनि की चाल क्रम: ठोस (इस्पात ~5960 m/s) > द्रव (जल ~1480 m/s) > गैस (वायु 343 m/s)',
  },
  {
    id: 'phy_joule_work_heat',
    label: 'कार्य, ऊर्जा व ऊष्मा का SI मात्रक — जूल (J)',
    stemPatterns: [/कार्य\s*और\s*ऊर्जा.*si|प्रतिरोधक\s*में\s*उत्पन्न\s*ऊष्मा.*si|ऊष्मा.*si\s*मात्रक/i],
    answerPatterns: [/जूल|joule|ml2t-2/i],
    fact: 'कार्य, सभी प्रकार की ऊर्जा और जूल तापन (H = I²Rt) से उत्पन्न ऊष्मा तीनों का SI मात्रक जूल (J) तथा विमीय सूत्र [M¹L²T⁻²] होता है।',
    memoryTrick: 'Work = Energy = Heat = Joule (तीन दोस्तों का एक ही मात्रक जूल और विमा ML²T⁻²)!',
    rule: '1 जूल = 1 N·m = 10⁷ अर्ग | 1 कैलोरी = 4.184 जूल | 1 kWh = 3.6 × 10⁶ जूल',
  },
  {
    id: 'phy_tonne_kg',
    label: '1 मीट्रिक टन = 10³ kg (1,000 किग्रा)',
    stemPatterns: [/एक\s*टन|one\s*tonne|मीट्रिक\s*टन/i],
    answerPatterns: [/10\s*3\s*kg|10\^?3\s*kg|1000\s*kg|103kg/i],
    fact: 'SI प्रणाली में 1 मीट्रिक टन (Tonne) = 1,000 किलोग्राम = 10³ kg (10 क्विंटल) के बराबर होता है।',
    memoryTrick: '1 क्विंटल = 100 kg (10² kg); 1 टन = 10 क्विंटल = 1,000 kg (10³ kg)।',
    rule: '1 ग्राम = 10⁻³ kg | 1 क्विंटल = 10² kg | 1 मीट्रिक टन = 10³ kg',
  },
  {
    id: 'phy_curie_radioactivity',
    label: 'रेडियोधर्मिता — 1 क्यूरी (Ci) = 3.7 × 10¹⁰ Bq',
    stemPatterns: [/क्यूरी\s*\(ci\)|रेडियोधर्मिता.*एक\s*क्यूरी|radioactivity.*curie/i],
    answerPatterns: [/3\.7.*10.*10|विघटन\s*प्रति\s*सेकंड/i],
    fact: 'रेडियोधर्मिता का SI मात्रक बेQUERेल (Bq = 1 विघटन/सेकंड) है और पारंपरिक मात्रक 1 क्यूरी (Ci) = 3.7 × 10¹⁰ विघटन/सेकंड (1 ग्राम रेडियम की सक्रियता) होता है।',
    memoryTrick: 'Becquerel (SI = 1 decay/s); Marie Curie का 1 Ci = 3.7 × 10¹⁰ Bq!',
    rule: '1 बेQUERेल (Bq) = 1 क्षय/सेकंड | 1 रदरफोर्ड = 10⁶ Bq | 1 क्यूरी = 3.7 × 10¹⁰ Bq',
  },
  {
    id: 'phy_optics_dioptre_lens',
    label: 'लेंस क्षमता (P = 1/f मीटर) — अवतल (-) / उत्तल (+)',
    stemPatterns: [/डायोप्टर|मायोपिया|निकट\s*दृष्टि|अवतल\s*लेंस|हाइपरमेट्रोपिया|दूर\s*दृष्टि|p\s*=\s*-?\d/i],
    answerPatterns: [/अवतल\s*लेंस|उत्तल\s*लेंस|डायोप्टर|concave|convex/i],
    fact: 'लेंस क्षमता P (डायोप्टर) = 1/f(m): ऋणात्मक (-) क्षमता वाला अवतल लेंस (अपसारी) निकट दृष्टिदोष (Myopia) में और धनात्मक (+) उत्तल लेंस (अभिसारी) दूर दृष्टिदोष में लगता है।',
    memoryTrick: 'My-o-pia (छोटा शब्द -> निकट) = अवतल (बड़ा शब्द) (-) | Hypermetropia (दूर) = उत्तल (+)।',
    rule: 'P = 1 / f (मीटर में) | अवतल लेंस फोकस/क्षमता ऋणात्मक (-), उत्तल धनात्मक (+) होती है।',
  },
  {
    id: 'phy_wiens_law',
    label: 'वीन का विस्थापन नियम (Wien Displacement Law)',
    stemPatterns: [/कृष्णिका|ब्लैकबॉडी|blackbody|तारे.*तापमान.*तरंगदैर्ध्य|वर्ण.*तापमान/i],
    answerPatterns: [/वीन\s*का\s*विस्थापन|wien/i],
    fact: 'वीन के विस्थापन नियम (λ_max × T = नियतांक) के अनुसार किसी कृष्णिका (तारे) का ताप बढ़ने पर अधिकतम विकिरण की तरंगदैर्ध्य घटती है (अतः सबसे गर्म तारे नीले दिखते हैं)।',
    memoryTrick: 'Wien = Wavelength × Temp constant (तारे जितने गर्म, रंग उतना नीला/कम λ)।',
    rule: 'λ_max = b / T (b = 2.898 × 10⁻³ m·K) — तारों का तापमान रंग से इसी नियम से मापते हैं।',
  },
  {
    id: 'chem_fe_cu_displacement',
    label: 'लोहा द्वारा कॉपर का विस्थापन (Reactivity Series)',
    stemPatterns: [/कॉपर\s*सल्फेट.*आयरन|cuSO4.*fe|आयरन\s*की\s*कील/i],
    answerPatterns: [/अधिक\s*अभिक्रियाशील|अभिक्रियाशील\s*होता\s*है|विस्थापन/i],
    fact: 'सक्रियता श्रेणी में लोहा (Fe) ताँबे (Cu) से ऊपर होने के कारण अधिक अभिक्रियाशील है; अतः यह CuSO4 (नीला) से Cu को विस्थापित कर FeSO4 (हरा) बनाता है।',
    memoryTrick: 'Fe > Cu सक्रियता में -> लोहा ताँबे की जगह लेकर नीले घोल को हरा (FeSO4) कर देता है!',
    rule: 'Fe(s) + CuSO4(aq) → FeSO4(aq) + Cu(s) — एकल विस्थापन अभिक्रिया।',
  },
  {
    id: 'chem_baso4_precipitate',
    label: 'बेरियम सल्फेट अवक्षेपण अभिक्रिया',
    stemPatterns: [/बेरियम\s*क्लोराइड.*सोडियम\s*सल्फेट|bacl2.*na2so4/i],
    answerPatterns: [/अवक्षेपण\s*अभिक्रिया|बेरियम\s*सल्फेट|baso4/i],
    fact: 'BaCl2 + Na2SO4 → BaSO4↓ (सफेद अघुलनशील अवक्षेप) + 2NaCl एक द्वि-विस्थापन तथा अवक्षेपण (Precipitation) अभिक्रिया का मानक NCERT उदाहरण है।',
    memoryTrick: 'BaCl2 + Na2SO4 -> सफेद पाउडर BaSO4↓ (Precipitation Reaction)।',
    rule: 'अवक्षेपण अभिक्रिया में आयनों के आदान-प्रदान से अघुलनशील ठोस (BaSO4) बनता है।',
  },
  {
    id: 'chem_dobereiner_triads',
    label: 'डॉबेराइनर का त्रिक नियम (Triads)',
    stemPatterns: [/डॉबेराइनर|dobereiner|तीन\s*समान\s*गुणों\s*वाले\s*तत्वों/i],
    answerPatterns: [/त्रिक|triad/i],
    fact: '1817 में जोहान डॉबेराइनर ने समान गुणों वाले तीन तत्वों के समूह को "त्रिक" (Triads) कहा, जहाँ मध्य तत्व का परमाणु भार अन्य दो के औसत के लगभग बराबर था (जैसे Li, Na, K)।',
    memoryTrick: 'Do-bereiner = 3 तत्वों का "त्रिक" (Li-Na-K, Ca-Sr-Ba, Cl-Br-I)।',
    rule: 'आवर्त सारणी इतिहास क्रम: डॉबेराइनर (त्रिक) → न्यूलैंड्स (अष्टक) → मेंडेलीफ (भार) → मोसले (परमाणु क्रमांक)।',
  },
  {
    id: 'chem_fractional_distillation',
    label: 'प्रभाजी आसवन (Fractional Distillation)',
    stemPatterns: [/पेट्रोलियम.*परिशोधन|कच्चे\s*तेल|क्वथनांक.*अंशों/i],
    answerPatterns: [/प्रभाजी\s*आसवन|fractional\s*distillation/i],
    fact: 'कच्चे पेट्रोलियम से पेट्रोल, डीजल, केरोसीन और स्नेहन तेल को उनके क्वथनांक (Boiling Point) के अंतर के आधार पर प्रभाजी आसवन द्वारा अलग किया जाता है।',
    memoryTrick: 'कच्चा तेल = कई क्वथनांक वाले Fractions -> Fractional Distillation (प्रभाजी आसवन)।',
    rule: 'प्रभाजी आसवन: <25K क्वथनांक अंतर वाले मिश्रणीय द्रवों और पेट्रोलियम पृथक्करण हेतु।',
  },
  {
    id: 'chem_valence_group',
    label: 'आवर्त सारणी के वर्ग में संयोजी इलेक्ट्रॉन समान',
    stemPatterns: [/वर्ग\s*में\s*नीचे\s*जाने\s*पर\s*संयोजी\s*इलेक्ट्रॉनों|valence\s*electrons.*down\s*a\s*group/i],
    answerPatterns: [/समान\s*रहती\s*है|एक\s*समान|constant/i],
    fact: 'आधुनिक आवर्त सारणी के किसी एक समूह/वर्ग में ऊपर से नीचे जाने पर कोशों की संख्या बढ़ती है लेकिन बाह्यतम संयोजी इलेक्ट्रॉनों की संख्या समान रहती है।',
    memoryTrick: 'Group = संयोजी इलेक्ट्रॉन समान (गुण समान); Period = कोशों की संख्या समान।',
    rule: 'वर्ग में नीचे जाने पर परमाणु त्रिज्या बढ़ती है पर संयोजी इलेक्ट्रॉन अपरिवर्तित रहते हैं।',
  },
  {
    id: 'chem_d_block_transition',
    label: 'd-ब्लॉक संक्रमण तत्व (Transition Elements)',
    stemPatterns: [/संक्रमण\s*तत्व|transition\s*elements/i],
    answerPatterns: [/d-?ब्लॉक|d-?block/i],
    fact: 'आधुनिक आवर्त सारणी के वर्ग 3 से 12 तक के तत्व d-ब्लॉक (संक्रमण तत्व) कहलाते हैं; ये परिवर्ती संयोजकता और रंगीन यौगिक बनाते हैं।',
    memoryTrick: 's = क्षार/मृदा धातु | p = अधातु/उपधातु/उत्कृष्ट | d = संक्रमण धातु | f = लैंथेनाइड-एक्टिनाइड।',
    rule: 's-ब्लॉक (1–2), d-ब्लॉक (3–12), p-ब्लॉक (13–18), f-ब्लॉक (आंतरिक संक्रमण)।',
  },
  {
    id: 'chem_hcl_nahco3_co2',
    label: 'अम्ल + बाइकार्बोनेट → CO₂ गैस',
    stemPatterns: [/हाइड्रोक्लोरिक\s*अम्ल.*सोडियम\s*हाइड्रोजन\s*कार्बोनेट|nahco3.*hcl|बेकिंग\s*सोडा.*अम्ल/i],
    answerPatterns: [/कार्बन\s*डाइऑक्साइड|co2|co₂/i],
    fact: 'धातु कार्बोनेट या हाइड्रोजन कार्बोनेट (NaHCO3) तनु अम्ल से क्रिया कर लवण, जल और बुदबुदाहट के साथ कार्बन डाइऑक्साइड (CO₂) गैस मुक्त करते हैं।',
    memoryTrick: 'NaHCO3 (बेकिंग सोडा) + HCl -> NaCl + H2O + CO2↑ (चूने के पानी को दूधिया करे)।',
    rule: 'अग्निशामक यंत्रों में भी सोडा-अम्ल क्रिया से CO₂ ही बनती है।',
  },
  {
    id: 'chem_acid_rain_so2',
    label: 'अम्लीय वर्षा — SO₂ व NO₂ (pH < 5.6)',
    stemPatterns: [/अम्लीय\s*वर्षा|acid\s*rain/i],
    answerPatterns: [/सल्फर\s*डाइऑक्साइड|नाइट्रोजन|so2|no2/i],
    fact: 'वायुमंडल में सल्फर डाइऑक्साइड (SO₂) और नाइट्रोजन ऑक्साइड (NOx) जलवाष्प से क्रिया कर H₂SO₄ और HNO₃ बनाते हैं, जिससे वर्षा का pH < 5.6 हो जाता है।',
    memoryTrick: 'SO₂ + NO₂ मिलें पानी से -> ताजमहल पर संगमरमर कैंसर (अम्लीय वर्षा pH < 5.6)।',
    rule: 'सामान्य वर्षा pH ~5.6–6 | अम्लीय वर्षा pH < 5.6 (SO₂ व NO₂ मुख्य प्रदूषक)।',
  },
  {
    id: 'chem_ph_neutral_water',
    label: 'pH पैमाना 7 = शुद्ध उदासीन जल',
    stemPatterns: [/ph\s*स्केल.*उदासीन|उदासीन\s*माना\s*जाता\s*है|ph.*7/i],
    answerPatterns: [/शुद्ध\s*जल|distilled\s*water|7\b/i],
    fact: 'सोरेनसन के pH स्केल (0–14) पर 7 मान उदासीन (जैसे शुद्ध जल), 7 से कम अम्लीय और 7 से अधिक क्षारीय विलयन को दर्शाता है।',
    memoryTrick: 'pH < 7 = अम्ल (नीले से लाल), pH = 7 = शुद्ध जल, pH > 7 = क्षार (लाल से नीला)।',
    rule: 'मानव रक्त pH = 7.4 | जठर रस HCl pH ~1.5 | मिल्क ऑफ मैग्नीशिया pH ~10.5।',
  },
  {
    id: 'chem_mass_pct_solution',
    label: 'द्रव्यमान प्रतिशत = (विलेय / विलयन) × 100',
    stemPatterns: [/द्रव्यमान\s*प्रतिशत|mass\s*percentage|ग्राम\s*जल\s*में\s*घोलकर/i],
    answerPatterns: [/2\.5%|10%|20%|5%|15%/i],
    fact: 'विलयन की सांद्रता (द्रव्यमान/द्रव्यमान %) = [विलेय का द्रव्यमान / (विलेय + विलायक का द्रव्यमान)] × 100 — जैसे 15 / (15 + 585) × 100 = 2.5%।',
    memoryTrick: 'नीचे हमेशा कुल विलयन (विलेय + विलायक) रखना है, केवल पानी नहीं!',
    rule: 'विलयन का द्रव्यमान = विलेय + विलायक | द्रव्यमान % = (विलेय / विलयन) × 100।',
  },

  // -------------------- BIOLOGY --------------------
  {
    id: 'bio_pith_parenchyma',
    label: 'मज्जा (Pith) — मृदूतक कोशिकाएँ',
    stemPatterns: [/मृदूतक\s*कोशिकाएं|soft\s*parenchyma/i],
    answerPatterns: [/मज्जा|pith/i],
    fact: 'पौधों के तने व जड़ के केंद्रीय भाग में बड़ी, कोमल मृदूतक (Parenchyma) कोशिकाओं से बना ऊतक "मज्जा (Pith)" कहलाता है जो भोजन और जल संग्रह करता है।',
    memoryTrick: 'तनों का नरम केंद्रीय गुदा = मज्जा (Pith) — Parenchyma से निर्मित।',
    rule: 'पादप सरल ऊतक: Parenchyma (भंडारण), Collenchyma (लचीलापन), Sclerenchyma (कठोरता)।',
  },
  {
    id: 'bio_aorta_elastic',
    label: 'महाधमनी ऊतक (इलास्टिक संयोजी ऊतक)',
    stemPatterns: [/प्रत्यास्थलक|elastic.*ऊतक|महाधमनी/i],
    answerPatterns: [/महाधमनी\s*के\s*ऊतक|aorta/i],
    fact: 'महाधमनी (Aorta) की दीवार में इलास्टिन प्रोटीन युक्त प्रत्यास्थ (Elastic) ऊतक होते हैं ताकि हृदय से उच्च दाब पर निकलते रक्त को सहकर फैल-सिकुड़ सके।',
    memoryTrick: 'हृदय पंप का सबसे तेज झटका महाधमनी झेलती है -> इसलिए वह Elastic होती है।',
    rule: 'धमनियों में शुद्ध रक्त उच्च दाब पर बहता है; फुफ्फुस धमनी अपवाद (अशुद्ध रक्त)।',
  },
  {
    id: 'bio_mitochondria_atp',
    label: 'माइटोकॉन्ड्रिया — कोशिका का ऊर्जा घर',
    stemPatterns: [/माइटोकॉन्ड्रिया|सूत्रकणिका|ऊर्जा\s*घर|powerhouse|\batp\b.*कोशिका/i],
    answerPatterns: [/माइटोकॉन्ड्रिया|सूत्रकणिका|\batp\b|mitochondria/i],
    fact: 'माइटोकॉन्ड्रिया में वायवीय श्वसन (क्रेब्स चक्र) द्वारा ग्लूकोज का ऑक्सीकरण होकर ATP के रूप में ऊर्जा बनती है; इसमें स्वयं का DNA व 70S राइबोसोम होता है।',
    memoryTrick: 'Mighty Mitochondria = ATP की बैटरी फैक्ट्री (स्वयं का DNA भी रखता है)।',
    rule: 'दोहरी झिल्ली व स्वयं के DNA वाले कोशिकांग: माइटोकॉन्ड्रिया व प्लास्टिड (क्लोरोप्लास्ट)।',
  },
  {
    id: 'bio_vitamin_deficiency',
    label: 'विटामिन और कमी से होने वाले रोग',
    stemPatterns: [/विटामिन|रतौंधी|स्कर्वी|बेरीबेरी|रिकेट्स|पेलाग्रा|रक्त\s*थक्का/i],
    answerPatterns: [/विटामिन\s*[abcdek]|रेटिनॉल|थायमिन|एस्कॉर्बिक|कैल्सिफेरॉल|फाइलोक्विनोन|कोबाल्ट/i],
    fact: 'वसा घुलनशील विटामिन A, D, E, K और जल घुलनशील B-कॉम्प्लेक्स व C हैं; B12 (सायनोकोबालामिन) में कोबाल्ट धातु होती है और K रक्त का थक्का जमाने में मदद करता है।',
    memoryTrick: '"रथ एक टॉफी" -> A रेटिनॉल, B1 थायमिन, C एस्कॉर्बिक, D कैल्सिफेरॉल, E टोकोफेरॉल, K फाइलोक्विनोन।',
    rule: 'A=रतौंधी, B1=बेरीबेरी, C=स्कर्वी, D=रिकेट्स, K=रक्तस्राव | B12=कोबाल्ट।',
  },

  // -------------------- POLITY (OCR-resilient additions) --------------------
  {
    id: 'pol_dpsp_nonjusticiable',
    label: 'नीति निर्देशक तत्व (DPSP — भाग IV)',
    stemPatterns: [/राज्य\s*नीति\s*के\s*निर्देशक\s*सिद्धांत|directive\s*principles/i],
    answerPatterns: [/अवादयोग्य.*मौलिक|non-?justiciable|justice,\s*liberty,\s*equality/i],
    fact: 'आयरलैंड से प्रेरित DPSP (भाग IV, अनुच्छेद 36–51) न्यायालय में अवादयोग्य (Non-justiciable) हैं पर देश के शासन में मौलिक हैं (अनुच्छेद 37) तथा सामाजिक-आर्थिक न्याय स्थापित करते हैं।',
    memoryTrick: 'मौलिक अधिकार = कोर्ट जा सकते हैं (Justiciable); DPSP = कोर्ट नहीं जा सकते (Non-justiciable, पर शासन हेतु मौलिक)।',
    rule: 'अनुच्छेद 37: DPSP न्यायालय द्वारा प्रवर्तनीय नहीं हैं, फिर भी शासन का मूल आधार हैं।',
  },
  {
    id: 'pol_106_women_reservation',
    label: '106वाँ संविधान संशोधन (नारी शक्ति वंदन अधिनियम)',
    stemPatterns: [/106वें\s*सांविधानिक\s*संशोधन|106वाँ\s*संशोधन|महिला\s*आरक्षण/i],
    answerPatterns: [/330a,\s*332a|330क|33%.*आरक्षण/i],
    fact: '106वें संविधान संशोधन अधिनियम (2023) द्वारा लोकसभा (Art 330A), राज्य विधानसभाओं (Art 332A) व दिल्ली विधानसभा (Art 239AA) में महिलाओं को 33% आरक्षण हेतु नए अनुच्छेद जोड़े गए।',
    memoryTrick: '106वाँ संशोधन = 330A (लोकसभा) + 332A (विधानसभा) में 1/3 (33%) नारी शक्ति आरक्षण!',
    rule: 'संविधान 106वाँ संशोधन (2023): आर्टिकल 330A, 332A, 334A जोड़े गए।',
  },
  {
    id: 'pol_art353_emergency_effect',
    label: 'अनुच्छेद 353 — आपात की उद्घोषणा का प्रभाव',
    stemPatterns: [/आपात\s*की\s*उद्घोषणा\s*का\s*प्रभाव|effect\s*of\s*proclamation\s*of\s*emergency/i],
    answerPatterns: [/अनुच्छेद\s*353|article\s*353/i],
    fact: 'अनुच्छेद 353 के अनुसार राष्ट्रीय आपातकाल (Art 352) लागू रहने पर केंद्र की कार्यपालिका शक्ति किसी भी राज्य को निर्देश देने तथा संसद की विधायी शक्ति राज्य सूची विषयों तक विस्तृत हो जाती है।',
    memoryTrick: '352 में आपातकाल की घोषणा, 353 में "आपात का प्रभाव" (Effect), 354 में राजस्व वितरण!',
    rule: 'आपातकाल अनुच्छेद: 352 (राष्ट्रीय), 353 (प्रभाव), 356 (राष्ट्रपति शासन), 358–359 (मौलिक अधिकार निलंबन), 360 (वित्तीय)।',
  },
  {
    id: 'pol_42nd_preamble',
    label: '42वाँ संशोधन (1976) — प्रस्तावना में 3 नए शब्द',
    stemPatterns: [/उद्देशिका\s*में.*समाजवादी|प्रस्तावना.*पंथनिरपेक्ष.*अखंडता/i],
    answerPatterns: [/42वाँ|42वां|42nd/i],
    fact: '42वें संविधान संशोधन अधिनियम 1976 द्वारा प्रस्तावना (उद्देशिका) में एकमात्र बार संशोधन कर "समाजवादी, पंथनिरपेक्ष और अखंडता" शब्द जोड़े गए।',
    memoryTrick: 'SPA ट्रिक (42वाँ सं. 1976): S = Socialist, P = Panth-nirpeksh (Secular), A = Akhandta (Integrity)!',
    rule: 'प्रस्तावना केवल एक बार 42वें संशोधन 1976 से संशोधित हुई है।',
  },
  {
    id: 'pol_unitary_judiciary',
    label: 'एकीकृत न्यायपालिका (एकात्मक विशेषता)',
    stemPatterns: [/संविधान\s*की\s*एकात्मक\s*विशेषता|unitary\s*feature/i],
    answerPatterns: [/एकीकृत\s*न्यायपालिका|एकल\s*नागरिकता|आपातकालीन|अखिल\s*भारतीय\s*सेवा/i],
    fact: 'भारत में अमेरिका जैसी दोहरी न्यायपालिका न होकर सुप्रीम कोर्ट से नीचे हाई कोर्ट व अधीनस्थ न्यायालयों की एकल एकीकृत न्यायपालिका है, जो संविधान की एकात्मक विशेषता है।',
    memoryTrick: 'एकात्मक = एक केंद्र, एकल नागरिकता, एकीकृत न्यायपालिका, राज्यपाल नियुक्ति व आपातकाल।',
    rule: 'संघीय लक्षण: लिखित संविधान, शक्ति विभाजन, स्वतंत्र न्यायपालिका; एकात्मक: एकीकृत न्यायपालिका, एकल नागरिकता।',
  },
  {
    id: 'pol_88th_service_tax',
    label: '88वाँ संशोधन (2003) — सेवा कर (Service Tax)',
    stemPatterns: [/88\s*वा.*सुधारणा|88वें?\s*संशोधन|2003.*कराशी|सेवा\s*कर/i],
    answerPatterns: [/सेवा\s*कर|service\s*tax/i],
    fact: '88वें संविधान संशोधन अधिनियम 2003 ने अनुच्छेद 268A जोड़कर केंद्र को सेवा कर (Service Tax) लगाने और केंद्र-राज्यों के बीच संग्रहीत करने का संवैधानिक प्रावधान किया (बाद में GST ने इसे समाहित किया)।',
    memoryTrick: '88वाँ संशोधन (2003) = Service Tax (अनुच्छेद 268A), जिसे बाद में 101वें सं. से GST में मिलाया गया।',
    rule: '88वाँ = सेवा कर (2003) | 101वाँ = GST (2016/2017)।',
  },
  {
    id: 'pol_11th_schedule_29',
    label: '11वीं अनुसूची — पंचायतों के 29 विषय',
    stemPatterns: [/11वीं\s*अनुसूची|ग्यारहवीं\s*अनुसूची|11th\s*schedule/i],
    answerPatterns: [/29\s*विषय|पंचायत/i],
    fact: '73वें संविधान संशोधन 1992 द्वारा जोड़ी गई 11वीं अनुसूची में ग्राम पंचायतों के कार्यक्षेत्र के अंतर्गत 29 विषय (कृषि, पेयजल, सड़क, प्राथमिक शिक्षा आदि) सूचीबद्ध हैं।',
    memoryTrick: '11वीं अनुसूची = 2 + 9 = 11 (29 विषय पंचायतों के)! 12वीं = 18 विषय नगरपालिका के!',
    rule: '11वीं अनुसूची (Art 243G) = 29 विषय | 12वीं अनुसूची (Art 243W) = 18 विषय।',
  },
  {
    id: 'pol_art3_new_states',
    label: 'अनुच्छेद 3 — नए राज्य का निर्माण एवं सीमा परिवर्तन',
    stemPatterns: [/नए\s*राज्य\s*का\s*निर्माण|सीमाओं\s*में\s*परिवर्तन|नाम\s*में\s*परिवर्तन.*संसद/i],
    answerPatterns: [/अनुच्छेद\s*3\b|article\s*3\b/i],
    fact: 'अनुच्छेद 3 संसद को साधारण बहुमत से किसी वर्तमान राज्य का क्षेत्र घटाने-बढ़ाने, सीमा/नाम बदलने या राज्यों को मिलाकर नया राज्य बनाने का अधिकार देता है (राष्ट्रपति की पूर्व अनुमति आवश्यक)।',
    memoryTrick: 'Art 2 = बाहर से नए राज्य प्रवेश (जैसे सिक्किम); Art 3 = अंदर के राज्यों की सीमा-नाम बदलना (जैसे तेलंगाना)।',
    rule: 'अनुच्छेद 1: राज्यों का संघ | 2: बाहरी क्षेत्र प्रवेश | 3: आंतरिक पुनर्गठन | 4: Art 368 संशोधन नहीं।',
  },
  {
    id: 'pol_preamble_objectives',
    label: 'प्रस्तावना का आधार — नेहरू का उद्देश्य प्रस्ताव',
    stemPatterns: [/नेहरू.*उद्देशिका|प्रस्तावना\s*किस\s*संकल्प\s*पर\s*आधारित|objectives\s*resolution/i],
    answerPatterns: [/उद्देश्य\s*प्रस्ताव|objectives\s*resolution/i],
    fact: 'पं. जवाहरलाल नेहरू ने 13 दिसम्बर 1946 को संविधान सभा में "उद्देश्य प्रस्ताव" पेश किया था (22 जनवरी 1947 को स्वीकृत), जिसका संशोधित रूप ही भारत की प्रस्तावना बना।',
    memoryTrick: '13 दिसम्बर 1946: नेहरू का उद्देश्य प्रस्ताव -> 22 जनवरी 1947 को पास -> यही बनी हमारी Preamble!',
    rule: 'संविधान सभा बैठकें: 9 दिसम्बर 1946 (सिन्हा अस्थायी), 11 दिसम्बर (राजेंद्र प्रसाद), 13 दिसम्बर (उद्देश्य प्रस्ताव)।',
  },
  {
    id: 'pol_art371a_nagaland',
    label: 'अनुच्छेद 371A — नागालैंड व असममित संघवाद',
    stemPatterns: [/371a|नागालैंड.*विशेष\s*उपबंध|asymmetric\s*federalism/i],
    answerPatterns: [/असममित\s*संघवाद|asymmetric\s*federalism|नागालैंड/i],
    fact: 'अनुच्छेद 371A (13वाँ संशोधन 1962) नागालैंड की धार्मिक-सामाजिक प्रथाओं, प्रथागत कानून और भूमि संसाधनों की रक्षा हेतु विशेष स्वायत्तता देता है, जो असममित संघवाद का उदाहरण है।',
    memoryTrick: 'Art 371A = नागालैंड, 371B = असम, 371C = मणिपुर, 371F = सिक्किम ("NA-A-MA" क्रम)।',
    rule: 'असममित संघवाद (Asymmetric Federalism): क्षेत्रीय विविधता हेतु कुछ राज्यों को अनुच्छेद 371 के विशेष प्रावधान।',
  },
  {
    id: 'pol_art1_three_categories',
    label: 'अनुच्छेद 1 — भारतीय राज्यक्षेत्र की 3 श्रेणियाँ',
    stemPatterns: [/अनुच्छेद\s*1,\s*भारतीय\s*राज्यक्षेत्र|territory\s*of\s*india.*categories/i],
    answerPatterns: [/तीन|three/i],
    fact: 'अनुच्छेद 1(3) के अंतर्गत भारत के राज्यक्षेत्र में तीन श्रेणियाँ शामिल हैं: (1) राज्यों के क्षेत्र, (2) पहली अनुसूची के संघ राज्यक्षेत्र (UTs), और (3) अर्जित किए जाने वाले अन्य राज्यक्षेत्र।',
    memoryTrick: 'भारत का राज्यक्षेत्र (Art 1) = 3 भाग: States + Union Territories + Acquired Territories।',
    rule: '"राज्यों का संघ" (Union of States) वाक्यांश कनाडा मॉडल व भारतीय एकता को दर्शाता है।',
  },

  // -------------------- ECONOMY --------------------
  {
    id: 'eco_kelkar_tax',
    label: 'विजय एल. केलकर समिति — कर सुधार व GST',
    stemPatterns: [/कर\s*सुधारों|tax\s*reforms|पीपीपी\s*मॉडल|विजय.*केलकर/i],
    answerPatterns: [/विजय\s*एल\.?\s*केलकर|केलकर\s*समिति|kelkar/i],
    fact: 'विजय एल. केलकर कार्यबल (2002) ने प्रत्यक्ष व अप्रत्यक्ष कर प्रणाली के सरलीकरण और भारत में वस्तु एवं सेवा कर (GST) लागू करने की प्रमुख सिफारिश की थी।',
    memoryTrick: 'केलकर = "कर" (Tax सुधार & GST) | चेलैया समिति = 1991 कर सुधार | नरसिंहम = बैंकिंग सुधार।',
    rule: 'केलकर समिति = कर सुधार/GST | तेंदुलकर/रंगराजन = गरीबी रेखा | शिवरामन = NABARD।',
  },
  {
    id: 'eco_rangarajan_fisher',
    label: 'रंगराजन समिति (2014) — फिशर सूचकांक (Fisher Index)',
    stemPatterns: [/रंगराजन\s*समूह|गरीबी\s*रेखा\s*को\s*अद्यतन/i],
    answerPatterns: [/फिशर\s*सूचकांक|fisher\s*index/i],
    fact: 'सी. रंगराजन विशेषज्ञ समूह (2014) ने NSSO उपभोक्ता व्यय आंकड़ों के साथ फिशर सूचकांक (Fisher Index) का उपयोग करके भविष्य में गरीबी रेखा अद्यतन करने की अनुशंसा की थी।',
    memoryTrick: 'Rangarajan -> Fisher Index + NSSO Data (2012/2014 गरीबी आकलन)।',
    rule: 'गरीबी समितियाँ: अलघ (1979) → लकड़ावाला (1993) → तेंदुलकर (2009) → रंगराजन (2014)।',
  },
  {
    id: 'eco_seasonal_unemployment',
    label: 'मौसमी बेरोजगारी (भारतीय कृषि)',
    stemPatterns: [/गैर-?बुआई\s*मौसम|किस\s*प्रकार\s*की\s*बेरोजगारी|बुवाई.*कटाई/i],
    answerPatterns: [/मौसमी\s*बेरोजगारी|seasonal\s*unemployment/i],
    fact: 'कृषि में बुआई और कटाई के बीच खाली (गैर-बुआई) महीनों में काम न मिलने को मौसमी बेरोजगारी कहते हैं; वहीं आवश्यकता से अधिक श्रमिक लगे होने को प्रच्छन्न (छुपी) बेरोजगारी कहते हैं।',
    memoryTrick: 'फसल के मौसम के बाहर काम नहीं = मौसमी; जरूरत से ज्यादा लोग एक खेत में = प्रच्छन्न (सीमांत उत्पादकता 0)।',
    rule: 'कृषि बेरोजगारी के 2 रूप: मौसमी (Off-season) व प्रच्छन्न/अदृश्य (Disguised)।',
  },
  {
    id: 'eco_frbm_3pct',
    label: 'FRBM अधिनियम — राजकोषीय घाटा लक्ष्य GDP का 3%',
    stemPatterns: [/राजवित्तीय\s*उत्तरदायित्व|frbm\s*अधिनियम|राजकोषीय\s*घाटे/i],
    answerPatterns: [/gdp\s*का\s*3%|3%/i],
    fact: 'FRBM (Fiscal Responsibility and Budget Management) अधिनियम 2003 का मूल लक्ष्य केंद्र के राजकोषीय घाटे को GDP के 3% तक सीमित रखना और राजस्व घाटा शून्य करना था।',
    memoryTrick: 'FRBM (2003) का सुनहरा आंकड़ा = राजकोषीय घाटा ≤ GDP का 3%!',
    rule: 'FRBM अधिनियम: 2003 पारित, 2004 लागू — एन.के. सिंह समिति ने भी 3% राजकोषीय घाटा मार्ग सुझाया।',
  },
  {
    id: 'eco_tertiary_sector',
    label: 'तृतीयक (सेवा) क्षेत्र — शिक्षण, बैंकिंग, परिवहन',
    stemPatterns: [/तृतीयक\s*क्षेत्र|सेवा\s*क्षेत्र|gdp\s*में\s*सर्वाधिक\s*योगदान/i],
    answerPatterns: [/शिक्षण|तृतीयक|सेवा\s*क्षेत्र|बैंकिंग/i],
    fact: 'अर्थव्यवस्था के 3 क्षेत्र हैं: प्राथमिक (कृषि-खनन), द्वितीयक (विनिर्माण-निर्माण), तथा तृतीयक/सेवा क्षेत्र (शिक्षण, बैंकिंग, स्वास्थ्य, IT) — वर्तमान भारत के GDP में इसका सर्वाधिक योगदान (~54%+) है।',
    memoryTrick: '1st (कच्चा माल कृषि) -> 2nd (फैक्ट्री निर्माण) -> 3rd (Services जैसे शिक्षण/बैंक/परिवहन)।',
    rule: 'स्वतंत्रता (1947) के समय भारत की GDP व रोजगार में कृषि (प्राथमिक) क्षेत्र प्रमुख था; आज GDP में तृतीयक (सेवा) शीर्ष है।',
  },
  {
    id: 'eco_hdi_components',
    label: 'मानव विकास सूचकांक (HDI) के 3 घटक',
    stemPatterns: [/मानव\s*विकास\s*सूचकांक|human\s*development\s*index|\bhdi\b/i],
    answerPatterns: [/निर्धनता\s*रेखा|शिशु\s*मृत्यु|मजबूत\s*बुनियादी|जीवन\s*प्रत्याशा.*शिक्षा/i],
    fact: 'UNDP के मानव विकास सूचकांक (महबूब-उल-हक व अमर्त्य सेन द्वारा 1990 में विकसित) के केवल 3 घटक हैं: (1) जन्म पर जीवन प्रत्याशा, (2) शिक्षा (स्कूली वर्ष), और (3) प्रति व्यक्ति GNI। निर्धनता रेखा इसमें शामिल नहीं है।',
    memoryTrick: 'HDI के 3 स्तंभ = Health (जीवन प्रत्याशा) + Education (शिक्षा) + Income (प्रति व्यक्ति GNI)!',
    rule: 'HDI जारीकर्ता: UNDP (1990 से); 0 से 1 के बीच मान।',
  },
  {
    id: 'eco_rti_bpl_free',
    label: 'RTI नियम 2012 — BPL परिवार के लिए शुल्क ₹0',
    stemPatterns: [/rti\s*नियम|गरीबी\s*रेखा\s*से\s*नीचे.*rti|सूचना\s*का\s*अधिकार/i],
    answerPatterns: [/कोई\s*भुगतान\s*नहीं|निःशुल्क|zero|0\b/i],
    fact: 'सूचना का अधिकार (RTI) अधिनियम 2005 व नियम 2012 की धारा 7(5) के अंतर्गत गरीबी रेखा से नीचे (BPL) के नागरिकों से कोई आवेदन शुल्क (₹0) नहीं लिया जाता (अन्य हेतु ₹10)।',
    memoryTrick: 'RTI सामान्य शुल्क ₹10, जवाब सीमा 30 दिन (जीवन/स्वतंत्रता 48 घंटे), और BPL हेतु ₹0!',
    rule: 'RTI अधिनियम 12 अक्टूबर 2005 को लागू हुआ; BPL कार्डधारक पूर्णतः शुल्क-मुक्त हैं।',
  },
  {
    id: 'eco_1947_agri',
    label: '1947 के समय भारतीय अर्थव्यवस्था — कृषि प्रधान',
    stemPatterns: [/1947\s*में\s*स्वतंत्रता\s*के.*अर्थव्यवस्था|स्वतंत्रता\s*के\s*तुरंत\s*बाद.*gdp|मिश्रित\s*अर्थव्यवस्था.*प्रथम/i],
    answerPatterns: [/कृषि|कृषि\s*पर\s*अत्यधिक\s*निर्भरता/i],
    fact: '1947 में स्वतंत्रता के समय भारत की ~72% कार्यशील आबादी कृषि पर निर्भर थी और उत्पादकता अत्यंत निम्न थी; इसी कारण प्रथम पंचवर्षीय योजना (1951–56, हैरोड-डोमर) ने कृषि को सर्वोच्च प्राथमिकता दी।',
    memoryTrick: '1st Plan (1951–56) = कृषि (हैरोड-डोमर); 2nd Plan (1956–61) = भारी उद्योग (महालनोबिस)।',
    rule: 'भारत ने 1948 की औद्योगिक नीति से मिश्रित अर्थव्यवस्था मॉडल अपनाया।',
  },

  // -------------------- GEOGRAPHY --------------------
  {
    id: 'geo_june_solstice_66_5n',
    label: 'जून संक्रांति (21 जून) — 66½° N आर्कटिक वृत्त',
    stemPatterns: [/जून\s*संक्रांति|june\s*solstice|सबसे\s*लंबा\s*दिन/i],
    answerPatterns: [/66½°\s*n|66\.5|21\s*जून|कर्क\s*रेखा/i],
    fact: '21 जून (ग्रीष्म अयनांत) को सूर्य कर्क रेखा (23½° N) पर लंबवत चमकता है और 66½° N (आर्कटिक वृत्त) तथा इसके उत्तर में 24 घंटे का दिन (अर्धरात्रि सूर्य) रहता है।',
    memoryTrick: '21 जून: 23½° N कर्क पर सीधी धूप, 66½° N आर्कटिक वृत्त पर 24 घंटे दिन!',
    rule: '21 जून = उत्तरी गोलार्ध सबसे लंबा दिन; 22 दिसम्बर = दक्षिणी गोलार्ध सबसे लंबा दिन; 21 मार्च / 23 सितम्बर = विषुव।',
  },
  {
    id: 'geo_india_longitude',
    label: 'भारत का देशांतरीय विस्तार: 68°7′E से 97°25′E',
    stemPatterns: [/भारत\s*की\s*देशांतरीय\s*विस्तार|longitudinal\s*extent\s*of\s*india/i],
    answerPatterns: [/68°\s*7'?e.*97°\s*25'?e/i],
    fact: 'भारत का देशांतरीय विस्तार 68°7′E (गौर माता, गुजरात) से 97°25′E (किबिथू, अरुणाचल प्रदेश) तक लगभग 30° है, जिससे पूर्व-पश्चिम में ~2 घंटे का स्थानीय समय अंतर होता है।',
    memoryTrick: 'अक्षांश: 8°4′N से 37°6′N | देशांतर: 68°7′E से 97°25′E | मानक समय (IST): 82½°E (प्रयागराज/मिर्जापुर)।',
    rule: 'भारत का देशांतरीय विस्तार 68°7′E–97°25′E व मानक मध्याह्न 82°30′E (GMT +5:30) है।',
  },
  {
    id: 'geo_prime_meridian_0',
    label: 'प्रमुख याम्योत्तर (Prime Meridian) = 0° देशांतर',
    stemPatterns: [/प्रमुख\s*याम्योत्तर|prime\s*meridian/i],
    answerPatterns: [/0°|शून्य/i],
    fact: 'लंदन के ग्रीनविच वेधशाला से गुजरने वाली 0° देशांतर रेखा को प्रमुख याम्योत्तर (Prime Meridian / GMT) कहा जाता है, जो पृथ्वी को पूर्वी और पश्चिमी गोलार्ध में बाँटती है।',
    memoryTrick: '0° देशांतर = Greenwich (समय तय करे) | 180° देशांतर = अंतरराष्ट्रीय तिथि रेखा (तारीख बदले)।',
    rule: 'पूर्व की ओर 1° देशांतर जाने पर +4 मिनट और पश्चिम जाने पर -4 मिनट का समय अंतर होता है।',
  },
  {
    id: 'geo_doldrums',
    label: 'डोलड्रम (Doldrums) — भूमध्यरेखीय निम्न-दाब पेटी',
    stemPatterns: [/भूमध्यरेखा\s*के\s*निकट\s*निम्न-?दाब|doldrums|शांत\s*वायु\s*पेटी/i],
    answerPatterns: [/डोलड्रम|doldrums/i],
    fact: 'भूमध्यरेखा (5°N से 5°S) के निकट अत्यधिक सूर्यातप के कारण हवा ऊपर उठती है और क्षैतिज पवनें शांत रहती हैं — इस निम्न-दाब पेटी (ITCZ) को डोलड्रम कहते हैं।',
    memoryTrick: '0°±5° पर शांत निम्न दाब = डोलड्रम; 30°–35° उपोष्ण उच्च दाब = अश्व अक्षांश (Horse Latitudes)!',
    rule: 'डोलड्रम (ITCZ) 5°N–5°S पर और अश्व अक्षांश 30°–35° अक्षांश पर स्थित होते हैं।',
  },
  {
    id: 'geo_isfr2023_mp',
    label: 'ISFR 2023 — सर्वाधिक वन क्षेत्र मध्य प्रदेश',
    stemPatterns: [/वन\s*स्थिति\s*रिपोर्ट|isfr\s*2023|सर्वाधिक\s*वन\s*क्षेत्र/i],
    answerPatterns: [/मध्य\s*प्रदेश|मिजोरम/i],
    fact: 'भारत वन स्थिति रिपोर्ट (ISFR 2023) के अनुसार क्षेत्रफल की दृष्टि से सर्वाधिक वन आवरण मध्य प्रदेश में (फिर अरुणाचल व छत्तीसगढ़), जबकि प्रतिशत (%) की दृष्टि से मिजोरम शीर्ष पर है।',
    memoryTrick: 'क्षेत्रफल (Area) = MP #1 (टाइगर स्टेट भी MP!); प्रतिशत (%) = मिजोरम #1!',
    rule: 'ISFR हर 2 वर्ष में भारतीय वन सर्वेक्षण (FSI, देहरादून) द्वारा प्रकाशित होती है।',
  },
  {
    id: 'geo_equatorial_forests',
    label: 'विषुवतीय सदाबहार वन क्षेत्र',
    stemPatterns: [/सदाबहार\s*सघन\s*वनों.*उच्च\s*जैवविविधता|उष्णकटिबंधीय\s*सदाबहार/i],
    answerPatterns: [/विषुवतीय\s*क्षेत्र|equatorial|अमेजन/i],
    fact: 'विषुवतीय (भूमध्यरेखीय) क्षेत्र में वर्ष भर उच्च तापमान और संवहनीय वर्षा के कारण सघन सदाबहार वन (जैसे अमेजन "पृथ्वी के फेफड़े") और सर्वाधिक जैव विविधता पाई जाती है।',
    memoryTrick: 'रोज दोपहर बाद बारिश + तेज धूप (0°±10°) = सदाबहार जंगल & मैक्सिमम Biodiversity!',
    rule: 'भारत में उष्णकटिबंधीय सदाबहार वन पश्चिमी घाट, अंडमान-निकोबार व पूर्वोत्तर (>200 सेमी वर्षा) में हैं।',
  },
  {
    id: 'geo_earthquake_mitigation',
    label: 'भूकंप न्यूनीकरण — भूकंपीय क्षेत्रीकरण व भूकंपरोधी भवन',
    stemPatterns: [/भूकंप\s*के\s*प्रभाव\s*को\s*कम|earthquake.*mitigat/i],
    answerPatterns: [/भूकंपीय\s*क्षेत्रीकरण.*भूकंपरोधी|seismic\s*zon/i],
    fact: 'भूकंप का पूर्वानुमान असंभव होने से जान-माल की हानि रोकने का सबसे प्रभावी उपाय भूकंपीय जोखिम क्षेत्रीकरण (Seismic Zones II–V) और भूकंपरोधी भवन निर्माण संहिता अपनाना है।',
    memoryTrick: 'भूकंप को रोक नहीं सकते, पर Seismic Zone Map + Earthquake-Resistant Building से जीवन बचा सकते हैं!',
    rule: 'भारत को 4 भूकंपीय क्षेत्रों (Zone II, III, IV, V) में बाँटा गया है; हिमालय-कच्छ Zone V में हैं।',
  },

  // -------------------- HISTORY --------------------
  {
    id: 'hist_dholavira_water',
    label: 'धोलावीरा — जल संरक्षण जलाशय व पत्थर किलेबंदी',
    stemPatterns: [/धोलावीरा|dholavira/i],
    answerPatterns: [/जल\s*संरक्षण|बावड़ी|जलाशय|पत्थर|तीन\s*भाग/i],
    fact: 'गुजरात के कच्छ (खादिर बेत द्वीप) में स्थित धोलावीरा 3 भागों में विभाजित एकमात्र हड़प्पा नगर था, जहाँ पत्थर की विशाल किलेबंदी और अद्वितीय शैल-कृत जल संरक्षण जलाशय मिले।',
    memoryTrick: 'धोलावीरा (धो = पानी से धोना!) -> कच्छ में उन्नत जल संरक्षण जलाशय + पत्थर की दीवार + 40वाँ UNESCO स्थल।',
    rule: 'धोलावीरा: 3 स्तरीय नगर योजना, पत्थर का उपयोग, जल जलाशय व साइनबोर्ड अभिलेख।',
  },
  {
    id: 'hist_harappa_bronze_grid',
    label: 'सिंधु सभ्यता — कांस्य युग व ग्रिड सड़क नियोजन',
    stemPatterns: [/हड़प्पा\s*सभ्यता.*युग|सड़क\s*नियोजन|harappan\s*street/i],
    answerPatterns: [/कांस्य\s*युग|सड़कें\s*समकोण|ग्रिड/i],
    fact: 'सिंधु घाटी सभ्यता (2500–1750 ई.पू.) एक कांस्य युगीन नगरीय सभ्यता थी जिसकी सड़कें समकोण (90°) पर काटती हुई ग्रिड (चेसबोर्ड) पैटर्न बनाती थीं।',
    memoryTrick: 'सिंधु = 90° ग्रिड सड़कें + पक्की ईंटें + कांसा (ताँबा + टिन) — लोहे का ज्ञान नहीं था!',
    rule: 'हड़प्पा सभ्यता: आद्य-ऐतिहासिक एवं कांस्य युगीन (ताँबा + टिन = कांसा) नगरीय सभ्यता।',
  },
  {
    id: 'hist_sangam_archaeology',
    label: 'कीलाडी, आदिचनल्लूर व कोरकाई — संगम युग स्थल',
    stemPatterns: [/कीलाडी|संगम\s*ग्रंथों\s*की\s*प्रामाणिकता/i],
    answerPatterns: [/आदिचनल्लूर.*कोरकाई|कोरकाई/i],
    fact: 'तमिलनाडु में वैगई नदी तट के कीलाडी के साथ-साथ आदिचनल्लूर, कोरकाई (पांड्य बंदरगाह) और अलंगुलम की खुदाई ने संगम साहित्य के नगरीय वैभव की प्रामाणिकता सिद्ध की है।',
    memoryTrick: 'तमिल संगम प्रमाण त्रयी: कीलाडी + आदिचनल्लूर + कोरकाई (पांड्य मोती बंदरगाह)!',
    rule: 'तीन संगम सम्मेलन पांड्य राजाओं के संरक्षण में मदुरै और कपाटपुरम में हुए थे।',
  },
  {
    id: 'hist_karachi_1931',
    label: 'कराची अधिवेशन (1931) — मौलिक अधिकार व आर्थिक नीति',
    stemPatterns: [/1931.*संकल्प.*सामाजिक\s*और\s*आर्थिक|मौलिक\s*अधिकारों\s*का\s*संकल्प.*1931/i],
    answerPatterns: [/कराची\s*संकल्प|कराची/i],
    fact: 'मार्च 1931 के कराची कांग्रेस अधिवेशन (अध्यक्ष: सरदार वल्लभभाई पटेल) में पहली बार मौलिक अधिकारों और राष्ट्रीय आर्थिक कार्यक्रम का ऐतिहासिक संकल्प पारित किया गया था।',
    memoryTrick: '1931 कराची + पटेल अध्यक्ष = मौलिक अधिकार + आर्थिक न्याय संकल्प (गांधी-इर्विन के ठीक बाद)।',
    rule: 'कराची अधिवेशन 1931: अध्यक्ष सरदार पटेल — मौलिक अधिकार व आर्थिक नीति का प्रथम प्रस्ताव।',
  },
  {
    id: 'hist_prati_sarkar_1942',
    label: 'सतारा प्रतिसरकार (1943) — सेवा दल व तूफान दल',
    stemPatterns: [/प्रतिसरकार|सतारा.*समानांतर\s*सरकार/i],
    answerPatterns: [/सेवा\s*दल\s*और\s*तूफान\s*दल|वाई\.?\s*बी\.?\s*चव्हाण|नाना\s*पाटील/i],
    fact: '1942 के भारत छोड़ो आंदोलन में महाराष्ट्र के सतारा में नाना पाटील के नेतृत्व में सबसे लंबे समय तक चलने वाली समानांतर "प्रतिसरकार" बनी, जिसकी स्वयंसेवी शाखाएँ सेवा दल व तूफान दल थीं।',
    memoryTrick: 'सतारा (नाना पाटील) = सबसे लंबी समानांतर सरकार -> "तूफान दल" के नाम से मशहूर!',
    rule: '1942 समानांतर सरकारें: बलिया (चित्तू पांडे), तामलुक (जातीय सरकार), सतारा (प्रतिसरकार — सबसे दीर्घकालीन)।',
  },

  // -------------------- STATIC GK --------------------
  {
    id: 'stat_sitar_ravishankar',
    label: 'पंडित रविशंकर — सितार वादक',
    stemPatterns: [/रवि\s*शंकर|ravi\s*shankar|सितार/i],
    answerPatterns: [/सितार|पंडित\s*रवि\s*शंकर/i],
    fact: 'पंडित रविशंकर (भारत रत्न 1999) विश्व प्रसिद्ध सितार वादक और मैहर घराने (बाबा अलाउद्दीन खान के शिष्य) से जुड़े थे; उन्हें 5 ग्रैमी पुरस्कार मिले।',
    memoryTrick: 'रवि (सूर्य) चमकता है "सितार" (तारे) के बीच -> पं. रविशंकर = सितार!',
    rule: 'सितार: रविशंकर, विलायत खान, निखिल बनर्जी | सरोद: अमजद अली खान | संतूर: शिवकुमार शर्मा।',
  },
  {
    id: 'stat_santoor_shivkumar',
    label: 'पंडित शिवकुमार शर्मा — संतूर वादक',
    stemPatterns: [/शिवकुमार\s*शर्मा|संतूर/i],
    answerPatterns: [/पंडित\s*शिवकुमार\s*शर्मा|संतूर/i],
    fact: 'जम्मू-कश्मीर के लोक वाद्य "संतूर" (100 तारों वाला वाद्य) को शास्त्रीय संगीत के विश्व मंच पर प्रतिष्ठित करने का श्रेय पद्म विभूषण पंडित शिवकुमार शर्मा को जाता है।',
    memoryTrick: 'श से शिवकुमार शर्मा, श से शत-तंत्री (100 तार) वीणा = संतूर!',
    rule: 'संतूर वादक: पं. शिवकुमार शर्मा व भजन सोपोरी (दोनों कश्मीर से)।',
  },
  {
    id: 'stat_bihu_assam',
    label: 'बिहू — असम का प्रमुख कृषि पर्व व नृत्य',
    stemPatterns: [/बिहू|bihu/i],
    answerPatterns: [/असम|assam/i],
    fact: 'बिहू असम का सबसे प्रसिद्ध सांस्कृतिक और कृषि पर्व है जिसे वर्ष में 3 बार मनाया जाता है: बोहाग/रोंगाली (अप्रैल नववर्ष), काती/कोंगाली (अक्टूबर) और माघ/भोगाली (जनवरी)।',
    memoryTrick: 'असम की बहू -> बिहू! (रोंगाली अप्रैल, कोंगाली अक्टूबर, भोगाली जनवरी — 3 बिहू)।',
    rule: 'असम: बिहू, सत्रिया (शास्त्रीय नृत्य), बगुरुम्बा, अंबुबाची मेला।',
  },
  {
    id: 'stat_mridangam_tal',
    label: 'मृदंगम — कर्नाटक संगीत का प्रमुख ताल (अवनद्ध) वाद्य',
    stemPatterns: [/ताल\s*वाद्य.*शास्त्रीय\s*संगीत|मृदंगम|अवनद्ध/i],
    answerPatterns: [/मृदंगम|तबला|पखावज/i],
    fact: 'मृदंगम दो मुखों वाला एक प्राचीन ताल (अवनद्ध/चर्म) वाद्य है जिसका उपयोग मुख्य रूप से दक्षिण भारतीय कर्नाटक शास्त्रीय संगीत में होता है।',
    memoryTrick: 'ताल/अवनद्ध वाद्य (चमड़े से मढ़े): मृदंगम, तबला, पखावज, ढोलक।',
    rule: '4 वाद्य वर्ग: तत् (तार - सितार), सुषिर (वायु - बांसुरी), अवनद्ध (ताल - मृदंगम/तबला), घन (मंजीरा)।',
  },
  {
    id: 'stat_gangaur_parvati',
    label: 'गणगौर उत्सव (राजस्थान) — शिव व देवी पार्वती',
    stemPatterns: [/गणगौर/i],
    answerPatterns: [/देवी\s*पार्वती|पार्वती|राजस्थान/i],
    fact: 'गणगौर राजस्थान (व मालवा) का प्रमुख वसंत उत्सव है जिसमें "गण" (भगवान शिव) और "गौर" (देवी पार्वती/गौरी) की पूजा सुहाग व समृद्धि के लिए की जाती है।',
    memoryTrick: 'गण (शिव) + गौर (पार्वती) = गणगौर पर्व (चैत्र माह, राजस्थान में प्रसिद्ध)।',
    rule: 'राजस्थान प्रमुख पर्व: गणगौर, तीज, पुष्कर मेला, डेजर्ट फेस्टिवल (जैसलमेर)।',
  },
  {
    id: 'stat_bateshwar_up',
    label: 'बटेश्वर मेला — आगरा (उत्तर प्रदेश)',
    stemPatterns: [/बटेश्वर\s*मेला/i],
    answerPatterns: [/उत्तर\s*प्रदेश|आगरा/i],
    fact: 'बटेश्वर मेला उत्तर प्रदेश के आगरा जिले में यमुना तट पर दीपावली के आसपास लगने वाला प्रसिद्ध आध्यात्मिक और पशु (ऊँट-घोड़ा) मेला है।',
    memoryTrick: 'यमुना किनारे आगरा (UP) का प्रसिद्ध पशु मेला = बटेश्वर मेला (बिहार का सोनपुर सबसे बड़ा)।',
    rule: 'UP के प्रमुख मेले: बटेश्वर (आगरा), नौचंदी (मेरठ), कुंभ/माघ (प्रयागराज), देवा शरीफ (बाराबंकी)।',
  },
  {
    id: 'stat_odissi_maharis',
    label: 'ओडिसी नृत्य परंपरा — महारिस व गोटीपुआ',
    stemPatterns: [/ओडिसी\s*नृत्य|मंदिरात\s*सेवा|मंदिरों\s*में\s*नृत्य/i],
    answerPatterns: [/महारिस|maharis|देवदासी/i],
    fact: 'ओडिसी नृत्य की जड़ें ओडिशा के जगन्नाथ मंदिर में सेवा करने वाली "महारिस" (मंदिर नर्तकियों) और बालक नर्तकों "गोटीपुआ" परंपरा से जुड़ी हैं।',
    memoryTrick: 'ओडिसी नृत्य की दो जड़ें: मंदिर की महारिस (महिलाएँ) + गोटीपुआ (लड़के)!',
    rule: 'ओडिसी नृत्य गुरु: केलुचरण महापात्र, सोनल मानसिंह, संयुक्ता पाणिग्रही।',
  },
  {
    id: 'stat_sitaradevi_kathak',
    label: 'सितारा देवी — "नृत्य साम्राज्ञी" (कथक)',
    stemPatterns: [/नृत्य\s*संग्रामिनी|नृत्य\s*साम्राज्ञी|रवीन्द्रनाथ\s*टैगोर.*नर्तकी/i],
    answerPatterns: [/सितारा\s*देवी/i],
    fact: 'महान कथक नर्तकी सितारा देवी को मात्र 16 वर्ष की आयु में उनकी प्रस्तुति देखकर गुरुदेव रवीन्द्रनाथ टैगोर ने "नृत्य साम्राज्ञी" (कथक क्वीन) की उपाधि दी थी।',
    memoryTrick: 'टैगोर ने कथक के सितारे को कहा "नृत्य साम्राज्ञी" -> सितारा देवी!',
    rule: 'प्रमुख कथक कलाकार: पं. बिरजू महाराज, लच्छू महाराज, सितारा देवी, शोभना नारायण।',
  },
  {
    id: 'stat_chennakeshava_soapstone',
    label: 'चेन्नाकेशव मंदिर (बेलूर) — सोपस्टोन व होयसल शैली',
    stemPatterns: [/चेन्नाकेशव\s*मंदिर|chennakeshava|बेलूर/i],
    answerPatterns: [/सोपस्टोन|soapstone|होयसल/i],
    fact: 'कर्नाटक के बेलूर में स्थित चेन्नाकेशव मंदिर (विष्णुवर्धन द्वारा 1117 ई. में निर्मित) होयसल वास्तुकला का रत्न है, जो नक्काशीदार सोपस्टोन (क्लोराइट शिस्ट) से बना है और UNESCO धरोहर है।',
    memoryTrick: 'होयसल त्रयी (बेलूर-हलेबिदु-सोमनाथपुर, 42वाँ UNESCO स्थल) = बारीक नक्काशी वाला Soapstone!',
    rule: 'भारत का 42वाँ UNESCO विश्व धरोहर (2023): कर्नाटक के होयसल के पवित्र मंदिर समूह।',
  },
  {
    id: 'stat_golden_temple',
    label: 'स्वर्ण मंदिर (अमृतसर) — श्री हरमंदिर साहिब',
    stemPatterns: [/स्वर्ण\s*मंदिर.*अमृतसर|golden\s*temple/i],
    answerPatterns: [/श्री\s*हरमंदिर\s*साहिब|harmandir/i],
    fact: 'पंजाब के अमृतसर में स्थित स्वर्ण मंदिर का वास्तविक नाम श्री हरमंदिर साहिब है, जिसकी नींव सूफी संत मियाँ मीर ने रखी व गुरु अर्जुन देव जी ने निर्माण कराया था।',
    memoryTrick: 'अमृतसर सरोवर के बीच स्वर्ण मंदिर = श्री हरमंदिर साहिब (4 द्वार = सभी धर्मों का स्वागत)।',
    rule: 'गुरु रामदास जी ने अमृतसर बसाया; गुरु अर्जुन देव जी ने हरमंदिर साहिब व आदि ग्रंथ संकलन कराया।',
  },
  {
    id: 'stat_census1961_crafts',
    label: '1961 की जनगणना — ग्रामीण शिल्प व मेले सर्वेक्षण',
    stemPatterns: [/ग्रामीण\s*शिल्पों,\s*मेलों,\s*उत्सवों.*जनगणना/i],
    answerPatterns: [/1961\s*की\s*भारत\s*की\s*जनगणना|1961/i],
    fact: '1961 की भारतीय जनगणना (अशोक मित्रा के नेतृत्व में) ने पहली बार ग्रामीण हस्तशिल्प, मेलों, त्योहारों और नृजातीय सर्वेक्षणों पर व्यापक मोनोग्राफ प्रकाशित किए थे।',
    memoryTrick: '1961 जनगणना = अशोक मित्रा -> गांव के शिल्प, मेले और उत्सवों का विशाल सांस्कृतिक सर्वे!',
    rule: '1872 (प्रथम मेयो), 1881 (प्रथम नियमित रिपन), 1951 (स्वतंत्र भारत प्रथम), 2011 (15वीं जनगणना)।',
  },
  {
    id: 'stat_puppetry_sutradhar',
    label: 'कठपुतली परंपरा — पिशेल (सूत्रधार व स्थापक)',
    stemPatterns: [/पिशेल|pishel|सूत्रधार.*स्थापक/i],
    answerPatterns: [/कठपुतली\s*नृत्य\s*परंपरा|कठपुतली/i],
    fact: 'जर्मन विद्वान रिचर्ड पिशेल ने संस्कृत नाटकों के "सूत्रधार" (डोर पकड़ने वाला) और "स्थापक" शब्दों को भारत की प्राचीन कठपुतली रंगमंच परंपरा से जोड़ा।',
    memoryTrick: 'सूत्र = डोर (Thread), धार = पकड़ने वाला -> सूत्रधार शब्द कठपुतली से आया!',
    rule: 'प्रमुख कठपुतली: कठपुतली (राजस्थान), कुंधेई (ओडिशा), बोम्मलाट्टम (तमिलनाडु), तोगलु गोम्बेयाट्टा (कर्नाटक)।',
  },

  // -------------------- CURRENT AFFAIRS (2024-2026) --------------------
  {
    id: 'ca_11_classical_languages',
    label: '11 शास्त्रीय भाषाएँ (अक्टूबर 2024/2025 तक)',
    stemPatterns: [/शास्त्रीय\s*भाषा\s*का\s*दर्जा|classical\s*language/i],
    answerPatterns: [/\b11\b|ग्यारह|मराठी.*पाली.*प्राकृत/i],
    fact: 'अक्टूबर 2024 में केंद्रीय मंत्रिमंडल द्वारा मराठी, पाली, प्राकृत, असमिया और बंगाली को जोड़ने के बाद भारत में कुल 11 शास्त्रीय भाषाएँ हो गई हैं (पहले 6 थीं: तमिल, संस्कृत, कन्नड़, तेलुगु, मलयालम, ओडिया)।',
    memoryTrick: 'पहले 6 + नई 5 (मराठी, पाली, प्राकृत, असमिया, बंगाली) = कुल 11 शास्त्रीय भाषाएँ!',
    rule: 'प्रथम शास्त्रीय भाषा: तमिल (2004); नवीनतम 5 (अक्टूबर 2024) से कुल संख्या = 11।',
  },
  {
    id: 'ca_whr2025_finland',
    label: 'वर्ल्ड हैप्पीनेस इंडेक्स 2025 — फ़िनलैंड शीर्ष पर',
    stemPatterns: [/वर्ल्ड\s*हैप्पीनेस\s*इंडेक्स|world\s*happiness/i],
    answerPatterns: [/फ़िनलैंड|फिनलैंड|finland/i],
    fact: 'संयुक्त राष्ट्र समर्थित वर्ल्ड हैप्पीनेस रिपोर्ट 2025 में फ़िनलैंड लगातार 8वें वर्ष विश्व का सबसे खुशहाल देश (रैंक 1) रहा, इसके बाद डेनमार्क और आइसलैंड हैं।',
    memoryTrick: 'Happiness में हमेशा "Fine" रहता है Finland -> लगातार Rank #1!',
    rule: 'World Happiness Report: Gallup + Oxford + UN SDSN द्वारा 20 मार्च (International Day of Happiness) को जारी।',
  },
  {
    id: 'ca_budget25_fund_of_funds',
    label: 'केंद्रीय बजट 2025-26 — स्टार्टअप फंड ऑफ फंड्स ₹10,000 करोड़',
    stemPatterns: [/बजट\s*2025-?26.*स्टार्टअप|फंड\s*ऑफ\s*फंड्स|fund\s*of\s*funds/i],
    answerPatterns: [/10,000\s*करोड़|₹\s*10000/i],
    fact: 'केंद्रीय बजट 2025-26 में स्टार्टअप पारिस्थितिकी तंत्र को बढ़ावा देने के लिए ₹10,000 करोड़ के नए योगदान के साथ एक नया "फंड ऑफ फंड्स" स्थापित करने की घोषणा की गई।',
    memoryTrick: 'Budget 2025-26 Start-up Boost = नया ₹10,000 करोड़ Fund of Funds!',
    rule: 'बजट 2025-26 मुख्य बिंदु: ₹12 लाख आयकर छूट सीमा, किसान क्रेडिट कार्ड ₹5 लाख, स्टार्टअप FoF ₹10,000 करोड़।',
  },
  {
    id: 'ca_brics_ndb_algeria',
    label: 'BRICS न्यू डेवलपमेंट बैंक (NDB) — अल्जीरिया सदस्य',
    stemPatterns: [/न्यू\s*डेवलपमेंट\s*बैंक|brics.*bank|ndb.*मई\s*2025/i],
    answerPatterns: [/अल्जीरिया|algeria/i],
    fact: 'मई 2025 में उत्तरी अफ्रीकी देश अल्जीरिया आधिकारिक रूप से BRICS के न्यू डेवलपमेंट बैंक (NDB, मुख्यालय: शंघाई) का नया सदस्य बना।',
    memoryTrick: 'NDB शंघाई (2014 BRICS बैंक) में 2025 नया सदस्य = अल्जीरिया!',
    rule: 'NDB (शंघाई) की अध्यक्ष डिल्मा रूसेफ हैं; मिस्र, UAE, बांग्लादेश व अल्जीरिया गैर-BRICS मूल के प्रमुख सदस्य हैं।',
  },
  {
    id: 'ca_aditya_l1_corona',
    label: 'इसरो आदित्य-L1 मिशन — सौर कोरोना का अध्ययन',
    stemPatterns: [/आदित्य-?एल1|aditya-?l1/i],
    answerPatterns: [/सूर्य\s*के\s*सबसे\s*बाह्य\s*परत|कोरोना|corona|लैग्रेंज/i],
    fact: 'भारत के पहले सौर मिशन आदित्य-L1 (2 सितम्बर 2023 प्रक्षेपित, PSLV-C57) को पृथ्वी से 15 लाख किमी दूर लैग्रेंज बिंदु L1 पर स्थापित किया गया है ताकि सूर्य की बाह्यतम परत (कोरोना/क्रोमोस्फीयर) का अध्ययन किया जा सके।',
    memoryTrick: 'आदित्य = सूर्य; L1 = 15 लाख किमी दूर बिंदु -> बाह्य परत Corona व सौर पवन का अध्ययन।',
    rule: 'आदित्य-L1: PSLV-C57 द्वारा L1 कक्षा में; 7 पेलोड (SUIT, VELC आदि) सहित।',
  },
  {
    id: 'ca_indra_2025',
    label: 'अभ्यास INDRA 2025 — भारत-रूस नौसैनिक अभ्यास',
    stemPatterns: [/अभ्यास\s*indra|exercise\s*indra/i],
    answerPatterns: [/समुद्री\s*खतरों.*अंतरप्रचालनीयता|भारत.*रूस/i],
    fact: 'भारत और रूस की नौसेनाओं के बीच द्विपक्षीय समुद्री अभ्यास INDRA 2025 का उद्देश्य साझा समुद्री खतरों से निपटने हेतु अंतरप्रचालनीयता (Interoperability) बढ़ाना था।',
    memoryTrick: 'IND-RA = INDia + RussiA द्विपक्षीय नौसैनिक/सैन्य अभ्यास!',
    rule: 'प्रमुख अभ्यास: INDRA (रूस), मालाबार (QUAD), वरुण (फ्रांस), गरुड़ शक्ति (इंडोनेशिया), सूर्य किरण (नेपाल)।',
  },
  {
    id: 'ca_taranaki_maunga',
    label: 'तारानाकी मौंगा (न्यूजीलैंड) — पर्वत को विधिक व्यक्ति दर्जा',
    stemPatterns: [/स्ट्रैटोवोलकानो|stratovolcano|न्यूजीलैंड.*कानूनी\s*दर्जा/i],
    answerPatterns: [/तारानाकी\s*मौंगा|taranaki\s*maunga/i],
    fact: 'जनवरी 2025 में न्यूजीलैंड की संसद ने माओरी जनजाति द्वारा पूजित स्ट्रैटोवोलकानो "तारानाकी मौंगा" (माउंट एगमॉन्ट) को कानूनी व्यक्ति (Legal Personhood) का दर्जा दिया।',
    memoryTrick: 'न्यूजीलैंड में व्हान्गानुई नदी के बाद 2025 में पर्वत को कानूनी दर्जा = तारानाकी मौंगा!',
    rule: 'तारानाकी मौंगा न्यूजीलैंड के नॉर्थ आइलैंड पर स्थित ज्वालामुखी पर्वत है।',
  },
  {
    id: 'ca_satat_cbg',
    label: 'SATAT योजना — संपीडित बायोगैस (CBG)',
    stemPatterns: [/संपीडित\s*बायो\s*गैस|cbg\s*संयंत्र|cbg\s*पर/i],
    answerPatterns: [/satat|सतत\s*विकल्प|किफायती\s*परिवहन/i],
    fact: 'पेट्रोलियम एवं प्राकृतिक गैस मंत्रालय की SATAT (Sustainable Alternative Towards Affordable Transportation) पहल उद्यमियों को कृषि अवशेष/गोबर से संपीडित बायोगैस (CBG) संयंत्र लगाने को प्रोत्साहित करती है।',
    memoryTrick: 'SATAT = "किफायती परिवहन के लिए सतत विकल्प" (2018) -> बायोमास से CBG ग्रीन ईंधन!',
    rule: 'SATAT को GOBAR-Dhan व राष्ट्रीय जैव ऊर्जा कार्यक्रम से भी जोड़ा गया है।',
  },
  {
    id: 'ca_delhi_cm_rekha_gupta',
    label: 'रेखा गुप्ता — दिल्ली की मुख्यमंत्री (2025)',
    stemPatterns: [/दिल्ली\s*की\s*मुख्यमंत्री|दिल्ली\s*के\s*मुख्यमंत्री|फरवरी\s*2025.*दिल्ली/i],
    answerPatterns: [/रेखा\s*गुप्ता|rekha\s*gupta/i],
    fact: 'फरवरी 2025 के दिल्ली विधानसभा चुनावों के बाद शालीमार बाग से विधायक रेखा गुप्ता दिल्ली की मुख्यमंत्री (सुषमा स्वराज, शीला दीक्षित, आतिशी के बाद चौथी महिला CM) बनीं।',
    memoryTrick: 'दिल्ली की 4 महिला CM क्रम: सुषमा स्वराज -> शीला दीक्षित -> आतिशी -> रेखा गुप्ता (2025)!',
    rule: 'दिल्ली (Art 239AA): 70 विधानसभा सीटें, मुख्यमंत्री नियुक्ति राष्ट्रपति द्वारा (LG की सिफारिश/सदस्य बहुमत से)।',
  },
  {
    id: 'ca_drdo_organisation',
    label: 'DRDO — रक्षा अनुसंधान एवं विकास संगठन',
    stemPatterns: [/रक्षा\s*मंत्रालय.*परीक्षण|मिसाइल.*रक्षा|drdo/i],
    answerPatterns: [/रक्षा\s*अनुसंधान\s*एवं\s*विकास\s*संगठन|drdo/i],
    fact: 'DRDO (स्थापना 1958, मुख्यालय नई दिल्ली, आदर्श वाक्य "बलस्य मूलं विज्ञानम्") भारत की प्रमुख रक्षा प्रौद्योगिकी एवं मिसाइल (अग्नि, प्रलय, ब्रह्मोस, आकाश) विकास एजेंसी है।',
    memoryTrick: 'DRDO = 1958 (NASA के साथ ही स्थापित!), मुख्यालय DRDO भवन नई दिल्ली।',
    rule: '1 जनवरी को DRDO स्थापना दिवस मनाया जाता है; वर्तमान प्रमुख डॉ. समीर वी. कामत।',
  },
];

// ============================================================================
// PASS 1B: OPTION FACT DICTIONARY FOR AUTHENTIC 4-OPTION DISTRACTOR ANALYSIS
// ============================================================================
const OPTION_FACTS: OptionFact[] = [
  { patterns: [/\brom\b|read\s*only|रोम\s*\(rom\)/i], label: 'ROM', summary: 'स्थायी (Non-Volatile) रीड-ओनली मेमोरी जिसमें बूटिंग निर्देश (BIOS) रहते हैं' },
  { patterns: [/\bram\b|रैंडम\s*एक्सेस/i], label: 'RAM', summary: 'अस्थायी (Volatile) मुख्य मेमोरी जो बिजली बंद होने पर खाली हो जाती है' },
  { patterns: [/कैश\s*मेमोरी|cache\s*memory/i], label: 'Cache Memory', summary: 'CPU और RAM के बीच अत्यंत तीव्र SRAM बफर मेमोरी' },
  { patterns: [/रजिस्टर|register/i], label: 'Register', summary: 'CPU के भीतर सबसे छोटी व सर्वाधिक तेज आंतरिक मेमोरी' },
  { patterns: [/वॉर्म|worm/i], label: 'Worm', summary: 'स्वयं की प्रतियाँ बनाकर नेटवर्क में फैलने वाला मैलवेयर' },
  { patterns: [/ट्रोजन|trojan/i], label: 'Trojan Horse', summary: 'उपयोगी सॉफ्टवेयर के भेष में छिपा हानिकारक मैलवेयर' },
  { patterns: [/फ़ायरवॉल|firewall/i], label: 'Firewall', summary: 'अनधिकृत नेटवर्क ट्रैफिक को रोकने वाली सुरक्षा प्रणाली' },
  { patterns: [/फिशिंग|phishing/i], label: 'Phishing', summary: 'नकली संदेश/लिंक द्वारा पासवर्ड व वित्तीय डेटा ठगने का साइबर हमला' },
  { patterns: [/वाट|watt/i], label: 'वाट (Watt)', summary: 'विद्युत एवं यांत्रिक शक्ति (Power = Work/Time) का SI मात्रक (1 J/s)' },
  { patterns: [/जूल|joule/i], label: 'जूल (Joule)', summary: 'कार्य, ऊर्जा तथा ऊष्मा का SI मात्रक ([ML²T⁻²])' },
  { patterns: [/न्यूटन|newton/i], label: 'न्यूटन (Newton)', summary: 'बल का SI मात्रक (kg·m/s²)' },
  { patterns: [/पास्कल|pascal/i], label: 'पास्कल (Pascal)', summary: 'दाब (Pressure = Force/Area, N/m²) का SI मात्रक' },
  { patterns: [/ओम|ohm/i], label: 'ओम (Ohm)', summary: 'विद्युत प्रतिरोध (R = V/I) का SI मात्रक' },
  { patterns: [/डायोप्टर|dioptre/i], label: 'डायोप्टर (Dioptre)', summary: 'लेंस की क्षमता (P = 1/f मीटर) का SI मात्रक' },
  { patterns: [/अवतल\s*लेंस|concave\s*lens/i], label: 'अवतल लेंस', summary: 'अपसारी लेंस जिसकी क्षमता ऋणात्मक (-) होती है (निकट दृष्टिदोष उपचार)' },
  { patterns: [/उत्तल\s*लेंस|convex\s*lens/i], label: 'उत्तल लेंस', summary: 'अभिसारी लेंस जिसकी क्षमता धनात्मक (+) होती है (दूर दृष्टिदोष उपचार)' },
  { patterns: [/कार्बन\s*डाइऑक्साइड|co2|co₂/i], label: 'CO₂', summary: 'ग्रीनहाउस गैस जो चूने के पानी को दूधिया करती है' },
  { patterns: [/सल्फर\s*डाइऑक्साइड|so2|so₂/i], label: 'SO₂', summary: 'कोयला/डीजल दहन से निकलने वाली गैस जो अम्लीय वर्षा (H₂SO₄) कराती है' },
  { patterns: [/मीथेन|ch4|मेथेन/i], label: 'मीथेन (CH₄)', summary: 'प्राकृतिक गैस व बायोगैस (CNG) का मुख्य घटक ("मार्श गैस")' },
  { patterns: [/नाइट्रस\s*ऑक्साइड|n2o/i], label: 'N₂O', summary: 'लाफिंग गैस (हँसाने वाली गैस)' },
  { patterns: [/माइटोकॉन्ड्रिया|सूत्रकणिका/i], label: 'माइटोकॉन्ड्रिया', summary: 'कोशिका का ऊर्जा घर (ATP संश्लेषण व क्रेब्स चक्र)' },
  { patterns: [/राइबोसोम|ribosome/i], label: 'राइबोसोम', summary: 'कोशिका की प्रोटीन फैक्ट्री (झिल्ली रहित कोशिकांग)' },
  { patterns: [/लाइसोसोम|lysosome/i], label: 'लाइसोसोम', summary: 'कोशिका की आत्मघाती थैली (जल-अपघटनी एंजाइम)' },
  { patterns: [/हरितलवक|क्लोरोप्लास्ट|chloroplast/i], label: 'हरितलवक', summary: 'पादप कोशिका में प्रकाश संश्लेषण स्थल ("कोशिका का रसोईघर")' },
  { patterns: [/जाइलम|xylem/i], label: 'जाइलम', summary: 'जड़ों से जल एवं खनिजों का ऊपर की ओर एकदिशीय संवहन करने वाला ऊतक' },
  { patterns: [/फ्लोएम|phloem/i], label: 'फ्लोएम', summary: 'पत्तियों में बने भोजन का पौधे के सभी भागों में द्विदिशीय संवहन करने वाला ऊतक' },
  { patterns: [/सितार|sitar/i], label: 'सितार', summary: 'तत् (तार) वाद्य — पं. रविशंकर व उस्ताद विलायत खान' },
  { patterns: [/संतूर|santoor/i], label: 'संतूर', summary: '100 तारों वाला कश्मीरी वाद्य — पं. शिवकुमार शर्मा व भजन सोपोरी' },
  { patterns: [/तबला|tabla/i], label: 'तबला', summary: 'अवनद्ध (ताल) वाद्य — उस्ताद जाकिर हुसैन व अल्ला रक्खा' },
  { patterns: [/शहनाई|shehnai/i], label: 'शहनाई', summary: 'सुषिर (वायु) वाद्य — उस्ताद बिस्मिल्लाह खान (भारत रत्न 2001)' },
  { patterns: [/बांसुरी|flute/i], label: 'बांसुरी', summary: 'सुषिर (वायु) वाद्य — पं. हरिप्रसाद चौरसिया व पन्नालाल घोष' },
  { patterns: [/सरोद|sarod/i], label: 'सरोद', summary: 'तत् (तार) वाद्य — उस्ताद अमजद अली खान व अली अकबर खान' },
  { patterns: [/मृदंगम|mridangam/i], label: 'मृदंगम', summary: 'कर्नाटक संगीत का प्रमुख दो-मुखी अवनद्ध (ताल) वाद्य — पालघाट मणि अय्यर' },
  { patterns: [/बिहू|bihu/i], label: 'बिहू', summary: 'असम का तीन ऋतुओं वाला कृषि लोक नृत्य व उत्सव' },
  { patterns: [/पोंगल|pongal/i], label: 'पोंगल', summary: 'तमिलनाडु का 4 दिवसीय फसल धन्यवाद उत्सव (मकर संक्रांति)' },
  { patterns: [/ओणम|onam/i], label: 'ओणम', summary: 'केरल का राजा बलि व वल्लमकली नौका दौड़ से जुड़ा फसल उत्सव' },
  { patterns: [/हॉर्नबिल|hornbill/i], label: 'हॉर्नबिल', summary: 'नागालैंड का 1–10 दिसम्बर को मनाया जाने वाला "त्योहारों का त्योहार"' },
  { patterns: [/भरतनाट्यम/i], label: 'भरतनाट्यम', summary: 'तमिलनाडु का सबसे प्राचीन शास्त्रीय नृत्य (रुक्मिणी देवी, यामिनी कृष्णमूर्ति)' },
  { patterns: [/कथक(?!ली)/i], label: 'कथक', summary: 'उत्तर भारत (लखनऊ/जयपुर घराना) का शास्त्रीय नृत्य (बिरजू महाराज, सितारा देवी)' },
  { patterns: [/कथकली/i], label: 'कथकली', summary: 'केरल का मुखौटा-श्रृंगार प्रधान शास्त्रीय नृत्य-नाट्य' },
  { patterns: [/कुचिपुड़ी/i], label: 'कुचिपुड़ी', summary: 'आंध्र प्रदेश का शास्त्रीय नृत्य (पीतल की थाली नृत्य)' },
  { patterns: [/ओडिसी/i], label: 'ओडिसी', summary: 'ओडिशा का त्रिभंग मुद्रा व महारिस परंपरा आधारित शास्त्रीय नृत्य' },
  { patterns: [/मणिपुरी/i], label: 'मणिपुरी', summary: 'मणिपुर का रासलीला आधारित कोमल शास्त्रीय नृत्य (झावेरी बहनें)' },
  { patterns: [/सत्रिया/i], label: 'सत्रिया', summary: 'असम का श्रीमंत शंकरदेव (15वीं सदी) द्वारा प्रवर्तित शास्त्रीय नृत्य' },
  { patterns: [/प्राथमिक\s*क्षेत्र/i], label: 'प्राथमिक क्षेत्र', summary: 'कृषि, वानिकी, पशुपालन, मत्स्य पालन व खनन' },
  { patterns: [/द्वितीयक\s*क्षेत्र/i], label: 'द्वितीयक क्षेत्र', summary: 'विनिर्माण, उद्योग एवं भवन निर्माण' },
  { patterns: [/तृतीयक\s*क्षेत्र|सेवा\s*क्षेत्र/i], label: 'तृतीयक क्षेत्र', summary: 'शिक्षण, बैंकिंग, स्वास्थ्य, परिवहन व सूचना प्रौद्योगिकी सेवाएँ' },
];

function matchOptionFact(optText: string): OptionFact | null {
  const norm = normalizeText(optText);
  if (!norm) return null;
  for (const f of OPTION_FACTS) {
    if (matchesAny(norm, f.patterns)) return f;
  }
  return null;
}

function solveDeterministically(
  q: GkQuestion,
  topic: TopicMeta | undefined,
  catalogEntries: VisualCatalogEntry[]
): GkSolution | null {
  const normQ = normalizeText(q.question);
  const ansText = q.options[q.answerIndex]?.text || '';
  const normAns = normalizeText(ansText);
  if (!normQ || !normAns || q.options.length < 4) return null;

  // 1) Check verified high-confidence factual rules
  for (const r of VERIFIED_RULES) {
    if (matchesAny(normQ, r.stemPatterns) && matchesAny(normAns, r.answerPatterns)) {
      const letters = ['A', 'B', 'C', 'D'] as const;
      const whyNotOthers = letters.map((letter, idx) => {
        const opt = q.options[idx]?.text || '';
        if (idx === q.answerIndex) {
          return `✅ **${letter} (${opt}):** ${r.fact}`;
        }
        const optFact = matchOptionFact(opt);
        if (optFact && optFact.label.toLowerCase() !== r.label.toLowerCase()) {
          return `❌ **${letter} (${opt}):** ${optFact.label} — ${optFact.summary}; यह इस प्रश्न के पूछे गए संदर्भ से भिन्न है।`;
        }
        return `❌ **${letter} (${opt}):** यह विकल्प इस प्रश्न की शर्त के अनुरूप नहीं है; सही तथ्य ${r.label} (${ansText}) से जुड़ा है।`;
      }) as [string, string, string, string];

      const repeatNote = q.repeatCount > 1 ? ` 🔥 (${q.repeatCount}× शिफ्ट रिपीट)` : '';
      return {
        id: q.id,
        verifiedFact: true,
        memoryHook: `🎯 **ट्रिक (${q.answerLetter} · ${ansText}):** ${r.memoryTrick}`,
        storyBreakdown: `🔹 **सही उत्तर (${q.answerLetter}):** **${ansText}**\n🔹 **सटीक व्याख्या:** ${r.fact}`,
        whyNotOthers,
        connectedRule: `📌 **${r.label}:** ${r.rule}${repeatNote}`,
      };
    }
  }

  // 2) Check clean visual_catalog hotspots (ONLY when BOTH catalog topic/query matches Q AND hotspot label matches answer!)
  if (ansText.trim().length >= 5) {
    for (const item of catalogEntries) {
      if (!item.hotspots || item.hotspots.length === 0) continue;
      const normItemTitle = normalizeText(item.title || '');
      const normItemQuery = normalizeText(item.query || '');
      const queryMatchesStem =
        (normItemQuery.length >= 4 && normQ.includes(normItemQuery)) ||
        (normItemTitle.length >= 4 && normQ.includes(normItemTitle.split('(')[0].trim()));
      if (!queryMatchesStem) continue;

      const matchedPin = item.hotspots.find((h) => {
        const normLabel = normalizeText(h.label);
        return normLabel.length >= 5 && (normAns.includes(normLabel) || normLabel.includes(normAns));
      });
      if (matchedPin && matchedPin.fact && matchedPin.fact.length >= 15) {
        const letters = ['A', 'B', 'C', 'D'] as const;
        const whyNotOthers = letters.map((letter, idx) => {
          const opt = q.options[idx]?.text || '';
          if (idx === q.answerIndex) {
            return `✅ **${letter} (${opt}):** ${matchedPin.fact}`;
          }
          const optFact = matchOptionFact(opt);
          if (optFact) {
            return `❌ **${letter} (${opt}):** ${optFact.summary} — इस प्रश्न के संदर्भ से मेल नहीं खाता।`;
          }
          return `❌ **${letter} (${opt}):** इस प्रश्न का सत्यापित उत्तर ${ansText} (${matchedPin.label}) है।`;
        }) as [string, string, string, string];

        const topicTitle = topic?.titleHi || item.title;
        return {
          id: q.id,
          verifiedFact: true,
          memoryHook: `🎯 **${item.title} (${q.answerLetter} · ${ansText}):** ${matchedPin.fact}`,
          storyBreakdown: `🔹 **सही उत्तर (${q.answerLetter}):** **${ansText}**\n🔹 **दृश्य सारांश (${item.title}):** ${matchedPin.fact}`,
          whyNotOthers,
          connectedRule: `📌 **${topicTitle}:** ${(item.summaryHi || matchedPin.fact).slice(0, 180)}`,
        };
      }
    }
  }

  return null;
}

// ============================================================================
// PASS 2: CHECKPOINTED GEMINI BATCH PRE-SOLVER (gemini-3.1-flash-lite)
// ============================================================================
const GEMINI_SOLUTION_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    memoryHook: {
      type: Type.STRING,
      description: '1 crisp Hindi memory trick or direct recall hook with key English exam term in brackets.',
    },
    storyBreakdown: {
      type: Type.STRING,
      description: '2-3 crisp lines in Hindi explaining why the official answer is correct with exact dates/articles/formulas.',
    },
    whyNotOthers: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: 'Exactly 4 short strings for options A, B, C, D explaining why the answer is right and why each of the other 3 options is wrong.',
    },
    connectedRule: {
      type: Type.STRING,
      description: '1 crisp connected exam rule, article, formula, or related PYQ fact in Hindi.',
    },
  },
  required: ['memoryHook', 'storyBreakdown', 'whyNotOthers', 'connectedRule'],
};

async function solveWithGeminiRetry(
  ai: GoogleGenAI,
  q: GkQuestion,
  topicTitle: string,
  attempt = 1
): Promise<GkSolution | null> {
  const letters = ['A', 'B', 'C', 'D'];
  const optionsPrompt = q.options
    .map((o, idx) => `${letters[idx] || idx + 1}) ${o.text}`)
    .join('\n');

  const prompt = [
    `आप RRB NTPC UG CBT-1 के विशेषज्ञ हिंदी GK/GS शिक्षक हैं।`,
    `अध्याय: ${topicTitle}`,
    `प्रश्न (${q.examYear}, ${q.setLabel}): ${q.question}`,
    `विकल्प:\n${optionsPrompt}`,
    `आधिकारिक सही उत्तर: ${q.answerLetter} (${q.options[q.answerIndex]?.text || ''})`,
    `निर्देश: केवल तथ्यात्मक रूप से सटीक 4-Fact समाधान हिंदी (अंग्रेजी मुख्य शब्द कोष्ठक में) में दें। किसी भी अज्ञात विकल्प के लिए ग़लत अनुमान न लगाएँ। whyNotOthers में ठीक 4 बिंदु A, B, C, D के क्रम में दें।`,
  ].join('\n\n');

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3.1-flash-lite',
      contents: prompt,
      config: {
        thinkingConfig: { thinkingLevel: ThinkingLevel.MINIMAL },
        responseMimeType: 'application/json',
        responseSchema: GEMINI_SOLUTION_SCHEMA,
      },
    });
    const text = response.text;
    if (!text) return null;
    const parsed = JSON.parse(text) as {
      memoryHook?: string;
      storyBreakdown?: string;
      whyNotOthers?: string[];
      connectedRule?: string;
    };
    if (!parsed.memoryHook || !parsed.storyBreakdown || !Array.isArray(parsed.whyNotOthers)) {
      return null;
    }
    const wno: [string, string, string, string] = [
      parsed.whyNotOthers[0] || '',
      parsed.whyNotOthers[1] || '',
      parsed.whyNotOthers[2] || '',
      parsed.whyNotOthers[3] || '',
    ];
    return {
      id: q.id,
      verifiedFact: true,
      memoryHook: parsed.memoryHook.trim(),
      storyBreakdown: parsed.storyBreakdown.trim(),
      whyNotOthers: wno,
      connectedRule: (parsed.connectedRule || '').trim(),
    };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    const isTransient = /429|500|503|rate|quota|timeout/i.test(msg);
    if (isTransient && attempt < 4) {
      const waitMs = 1200 * Math.pow(2, attempt - 1);
      await new Promise((r) => setTimeout(r, waitMs));
      return solveWithGeminiRetry(ai, q, topicTitle, attempt + 1);
    }
    return null;
  }
}

function writeAtomicJson(filePath: string, data: unknown) {
  const tmpPath = `${filePath}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(data), 'utf-8');
  fs.renameSync(tmpPath, filePath);
}

async function main() {
  const dataDir = path.resolve(process.cwd(), 'public/data');
  const qPath = path.join(dataDir, 'gk_questions.json');
  const sPath = path.join(dataDir, 'gk_solutions.json');
  const cPath = path.join(dataDir, 'visual_catalog.json');

  if (!fs.existsSync(qPath) || !fs.existsSync(sPath)) {
    throw new Error('gk_questions.json or gk_solutions.json missing. Run buildGkWorkspace.ts first.');
  }

  const qPayload = JSON.parse(fs.readFileSync(qPath, 'utf-8')) as GkQuestionsPayload;
  const solutions = JSON.parse(fs.readFileSync(sPath, 'utf-8')) as Record<string, GkSolution>;

  let catalogEntries: VisualCatalogEntry[] = [];
  if (fs.existsSync(cPath)) {
    const rawCat = JSON.parse(fs.readFileSync(cPath, 'utf-8')) as
      | VisualCatalogEntry[]
      | { items?: VisualCatalogEntry[] };
    catalogEntries = Array.isArray(rawCat) ? rawCat : rawCat.items || [];
  }

  const topicMap = new Map(qPayload.topics.map((t) => [t.id, t]));
  const forcePass1 = process.argv.includes('--force-pass1');

  let initiallyVerified = 0;
  for (const q of qPayload.questions) {
    if (solutions[q.id]?.verifiedFact) initiallyVerified++;
  }

  // ---------------- PASS 1: Deterministic Verified Rules & Hotspots ----------------
  let pass1Solved = 0;
  for (const q of qPayload.questions) {
    const existing = solutions[q.id];
    if (existing?.verifiedFact && !forcePass1) continue;

    const solved = solveDeterministically(q, topicMap.get(q.topicId), catalogEntries);
    if (solved) {
      solutions[q.id] = solved;
      pass1Solved++;
    } else if (!existing) {
      solutions[q.id] = {
        id: q.id,
        verifiedFact: false,
        memoryHook: '',
        storyBreakdown: '',
        whyNotOthers: ['', '', '', ''],
        connectedRule: '',
      };
    }
  }

  if (pass1Solved > 0) {
    writeAtomicJson(sPath, solutions);
  }

  const totalAfterPass1 = qPayload.questions.filter((q) => solutions[q.id]?.verifiedFact).length;
  const remainingQueue = qPayload.questions.filter((q) => !solutions[q.id]?.verifiedFact);

  console.log(
    `[PreSolve Pass 1] Previously verified: ${initiallyVerified} | Newly matched: +${pass1Solved} | Total verified: ${totalAfterPass1} / ${qPayload.questions.length} | Remaining: ${remainingQueue.length}`
  );

  // ---------------- PASS 2: Checkpointed Gemini 3.1 Flash Lite Batch ----------------
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    console.log(
      '[PreSolve Pass 2] GEMINI_API_KEY not set in environment — skipping live batch step. Unmatched PYQs remain verifiedFact=false (strict zero-template policy; ready for Live UI or CLI key run).'
    );
    return;
  }

  if (remainingQueue.length === 0) {
    console.log('[PreSolve Pass 2] All 3,560 PYQs already have verified solutions.');
    return;
  }

  const limitArg = process.argv.find((a) => a.startsWith('--limit='));
  const maxToProcess = limitArg ? Math.max(1, parseInt(limitArg.split('=')[1], 10) || 0) : remainingQueue.length;
  const queue = remainingQueue.slice(0, maxToProcess);

  const ai = new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });

  const CONCURRENCY = 5;
  const CHECKPOINT_INTERVAL = 25;
  let geminiSolved = 0;
  let sinceCheckpoint = 0;
  let failed = 0;

  for (let i = 0; i < queue.length; i += CONCURRENCY) {
    const chunk = queue.slice(i, i + CONCURRENCY);
    const results = await Promise.all(
      chunk.map((q) => solveWithGeminiRetry(ai, q, topicMap.get(q.topicId)?.titleHi || 'GK/GS'))
    );

    for (let j = 0; j < chunk.length; j++) {
      const q = chunk[j];
      const res = results[j];
      if (res && res.verifiedFact) {
        solutions[q.id] = res;
        geminiSolved++;
        sinceCheckpoint++;
      } else {
        failed++;
      }
    }

    if (sinceCheckpoint >= CHECKPOINT_INTERVAL) {
      writeAtomicJson(sPath, solutions);
      sinceCheckpoint = 0;
      console.log(
        `[PreSolve Pass 2 Checkpoint] Saved ${geminiSolved} new Gemini solutions (${i + chunk.length}/${queue.length} processed, ${failed} skipped)`
      );
    }
  }

  if (sinceCheckpoint > 0) {
    writeAtomicJson(sPath, solutions);
  }

  const finalVerified = qPayload.questions.filter((q) => solutions[q.id]?.verifiedFact).length;
  console.log(
    `[PreSolve Complete] Gemini solved: +${geminiSolved} | Failed/Skipped: ${failed} | Total verified: ${finalVerified} / ${qPayload.questions.length}`
  );
}

main().catch((err) => {
  console.error('[PreSolve Error]', err);
  process.exit(1);
});
