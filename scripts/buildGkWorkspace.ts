import fs from 'fs';
import path from 'path';
import type {
  GkDatasetMeta,
  GkQuestion,
  GkQuestionsPayload,
  GkSolution,
  SubjectId,
  TopicMeta,
  VisualVaultTopic,
} from '../src/types/gk';
import { SUBJECTS, TOPICS, TOPIC_DEFAULT_DIAGRAM, buildVisualVaultForTopic } from './gkCatalog';
import { enhanceVaultWithBooks } from './bookEnrichments';
import { buildBookGroundedSolution } from './solveFromBooks';

interface PdfInventoryItem {
  id: string;
  title: string;
  filePath: string;
  pages: number;
  sizeMB: number;
  role: 'pyq' | 'book';
  subject: string;
  year: string;
  shiftCount: number;
}

interface RawQuestion {
  id: string;
  examYear: '2024' | '2025';
  date: string;
  shiftTime: string;
  setNum: number;
  qNum: number;
  setLabel: string;
  sourcePage: number;
  question: string;
  options: { text: string }[];
  answerIndex: number;
  answerLetter: 'A' | 'B' | 'C' | 'D';
}

interface RawPayload {
  extractedAt: string;
  stats: {
    total2025: number;
    sets2025: number;
    excluded2025: number;
    total2024: number;
    sets2024: number;
    excluded2024: number;
  };
  questions: RawQuestion[];
}

interface ClassifierRule {
  topicId: string;
  subBlockOrder?: number;
  weight: number;
  patterns: RegExp[];
}

const TOPIC_MAP = new Map<string, TopicMeta>(TOPICS.map((t) => [t.id, t]));
const SUBJECT_MAP = new Map(SUBJECTS.map((s) => [s.id, s]));

// Weighted bilingual (Hindi Devanagari + English) classification rules
const RULES: ClassifierRule[] = [
  // --- CURRENT AFFAIRS (2024-2026) prioritized when explicit recent years/events appear ---
  {
    topicId: 'ca_sports_events',
    weight: 10,
    patterns: [
      /पेरिस\s*2024|paris\s*2024|ओलंपिक\s*2024|पैरालंपिक\s*2024|paralympic/i,
      /टी-?20\s*विश्व\s*कप|t20\s*world\s*cup|चैंपियंस\s*ट्रॉफी\s*2025|ipl\s*202[45]|wpl\s*202[45]|वनडे\s*क्रिकेट|t20\s*क्रिकेट|ग्रैंड\s*प्रिक्स|grand\s*prix/i,
      /डी\.?\s*गुकेश|gukesh|नीरज\s*चोपड़ा|मनु\s*भाकर|स्वप्निल\s*कुसाले|अमन\s*सहरावत|रोहित\s*शर्मा|मैक्स\s*वर्स्टाप्पेन|कुश\s*मैनी/i,
      /अर्जुन\s*पुरस्कार\s*202[345]|खेल\s*रत्न\s*202[345]|एशियाई\s*खेल\s*202[234]|ऑस्ट्रेलियन\s*ओपन\s*202[45]|विंबलडन\s*202[45]/i,
    ],
  },
  {
    topicId: 'ca_science_space_defence',
    weight: 10,
    patterns: [
      /चंद्रयान-?3|chandrayaan|आदित्य-?l1|aditya-?l1|गगनयान|gaganyaan|spadex|xposat|nisar/i,
      /isro|इसरो.*202[345]|drdo|डीआरडीओ.*202[345]|अंतरिक्ष\s*दिवस|शिव\s*शक्ति\s*बिंदु|प्रज्ञान\s*रोवर|विक्रम\s*लैंडर/i,
      /सैन्य\s*अभ्यास|युद्धाभ्यास|नौसैनिक\s*अभ्यास|exercise|मालाबार|वज्र\s*प्रहार|सूर्य\s*किरण|धर्म\s*गार्जियन|संप्रिति|वरुण/i,
      /सुपरकंप्यूटर|ऐरावत|airawat|bhashini|ग्रीन\s*हाइड्रोजन|सेमीकंडक्टर\s*मिशन/i,
      /मिसाइल|एंटी-?टैंक|रक्षा\s*मंत्रालय|भारत\s*डायनेमिक्स|गार्डन\s*रीच|मझगांव\s*डॉक|आर्मर्ड\s*व्हीकल्स|तेजस|ब्रह्मोस|अग्नि-|प्रलय/i,
    ],
  },
  {
    topicId: 'ca_appointments_awards',
    weight: 9,
    patterns: [
      /202[456].*(नियुक्त|अध्यक्ष|गवर्नर|निदेशक|मुख्य\s*न्यायाधीश|cji|प्रधानमंत्री|राष्ट्रपति|महासचिव)/i,
      /पद्म\s*(विभूषण|भूषण|श्री)\s*202[45]|भारत\s*रत्न\s*2024|कर्पूरी\s*ठाकुर|लालकृष्ण\s*आडवाणी|एम\.?\s*एस\.?\s*स्वामीनाथन/i,
      /नोबेल\s*पुरस्कार\s*202[345]|ऑस्कर\s*202[45]|दादासाहब\s*फाल्के\s*202[345]|बुकर\s*पुरस्कार\s*202[345]|ज्ञानपीठ\s*202[345]/i,
      /g20\s*शिखर|brics\s*202[45]|cop\s*2[89]|cop29|बाकू|क्वाड\s*शिखर/i,
    ],
  },
  {
    topicId: 'ca_schemes_polity_econ',
    weight: 9,
    patterns: [
      /योजना\s*202[3456]|पीएम\s*सूर्य\s*घर|विश्वकर्मा\s*योजना|नमो\s*ड्रोन|लखपति\s*दीदी|पीएम\s*जनमन|लाड़ली\s*बहना|मैया\s*सम्मान/i,
      /केंद्रीय\s*बजट\s*202[456]|आर्थिक\s*सर्वेक्षण\s*202[45]|16वाँ\s*वित्त\s*आयोग|अरविंद\s*पनगढ़िया/i,
      /सूचकांक\s*202[3456]|index\s*202[3456]|रैंक.*202[45]|हंगर\s*इंडेक्स|प्रेस\s*स्वतंत्रता|मानव\s*विकास\s*सूचकांक.*202[345]/i,
      /डिजिटल\s*इंडिया|upi|यूपीआई.*देश|मॉडल\s*कोड|वन\s*नेशन\s*वन\s*इलेक्शन/i,
    ],
  },

  // --- HISTORY ---
  {
    topicId: 'hist_indus_vedic',
    weight: 8,
    patterns: [
      /हड़प्पा|मोहनजोदड़ो|लोथल|कालीबंगा|धोलावीरा|राखीगढ़ी|सिंधु\s*घाटी|indus\s*valley|चन्हूदड़ो|बनावली|सुरकोटदा/i,
      /ऋग्वेद|सामवेद|यजुर्वेद|अथर्ववेद|वैदिक|उपनिषद|मुंडकोपनिषद|गायत्री\s*मंत्र|दशराज्ञ|(?<![\u0900-\u097F])आर्य(?!\s*(समाज|भट्ट))(?![\u0900-\u097F])|सप्त\s*सैंधव/i,
      /महाजनपद|मगध|अंगुत्तर|हर्यक|बिंबिसार|अजातशत्रु|नंद\s*वंश|धनानंद|सिकंदर|पोरस/i,
    ],
  },
  {
    topicId: 'hist_jain_buddha_maurya',
    weight: 8,
    patterns: [
      /बौद्ध|गौतम\s*बुद्ध|सिद्धार्थ|लुंबिनी|सारनाथ|बोधगया|कुशीनगर|त्रिपिटक|बौद्ध\s*संगीति|स्तूप|सांची|अष्टांगिक|महापरिनिर्वाण|हीनयान|महायान/i,
      /जैन|महावीर\s*स्वामी|तीर्थंकर|ऋषभदेव|पार्श्वनाथ|त्रिरत्न|स्याद्वाद|श्रवणबेलगोला|श्वेतांबर|दिगंबर/i,
      /मौर्य|चंद्रगुप्त\s*मौर्य|चाणक्य|कौटिल्य|अर्थशास्त्र|अशोक|कलिंग\s*युद्ध|शिलालेख|ब्राह्मी\s*लिपि|खरोष्ठी|मेगस्थनीज|इंडिका|बृहद्रथ/i,
    ],
  },
  {
    topicId: 'hist_gupta_south_dynasties',
    weight: 8,
    patterns: [
      /गुप्त\s*(वंश|काल|साम्राज्य)|समुद्रगुप्त|चंद्रगुप्त\s*(प्रथम|द्वितीय|विक्रमादित्य)|कुमारगुप्त|स्कंदगुप्त|प्रयाग\s*प्रशस्ति|नालंदा|फाह्यान|कालिदास|आर्यभट्ट/i,
      /हर्षवर्धन|बाणभट्ट|हर्षचरित|ह्वेनसांग|कनिष्क|कुषाण|सातवाहन|गौतमीपुत्र|संगम\s*साहित्य/i,
      /चोल|पल्लव|पांड्य|चेर|राष्ट्रकूट|चालुक्य|पुलकेशिन|राजराज|राजेंद्र\s*चोल|बृहदेश्वर|महाबलीपुरम|खजुराहो|अजंता|एलोरा|नागर\s*शैली|द्रविड़\s*शैली/i,
    ],
  },
  {
    topicId: 'hist_delhi_mughal',
    weight: 8,
    patterns: [
      /दिल्ली\s*सल्तनत|गुलाम\s*वंश|कुतुबुद्दीन\s*ऐबक|इल्तुतमिश|रजिया|बलबन|अलाउद्दीन\s*खिलजी|तुगलक|फिरोजशाह|सैय्यद|लोदी|इब्राहिम\s*लोदी|कुतुब\s*मीनार|इब्न\s*बतूता/i,
      /विजयनगर|हम्पी|हरिहर|बुक्का|कृष्णदेवराय|बहमनी|तालीकोटा/i,
      /भक्ति\s*आंदोलन|सूफी|कबीर|गुरु\s*नानक|चैतन्य|मीराबाई|रैदास|निजामुद्दीन\s*औलिया|मोइनुद्दीन\s*चिश्ती/i,
      /मुगल|बाबर|हुमायूँ|अकबर|जहाँगीर|शाहजहाँ|औरंगजेब|शेरशाह\s*सूरी|पानीपत\s*का|हल्दीघाटी|खानवा|मनसबदारी|ताजमहल|फतेहपुर\s*सीकरी|शिवाजी|मराठा|पेशवा/i,
    ],
  },
  {
    topicId: 'hist_revolt_socio',
    weight: 8,
    patterns: [
      /प्लासी|बक्सर|वास्को\s*डि\s*गामा|ईस्ट\s*इंडिया|पुर्तगाली|डच|रॉबर्ट\s*क्लाइव|वारेन\s*हेस्टिंग्स|कॉर्नवालिस|स्थाई\s*बंदोबस्त|रैयतवाड़ी|महालवाड़ी|वेलेजली|सहायक\s*संधि|डलहौजी|हड़प\s*नीति/i,
      /1857|मंगल\s*पांडे|रानी\s*लक्ष्मीबाई|तात्या\s*टोपे|नाना\s*साहेब|कुंवर\s*सिंह|बेगम\s*हजरत|संथाल\s*विद्रोह|मुंडा|बिरसा|नील\s*विद्रोह|संन्यासी|रम्पा\s*विद्रोह|रामपा\s*विद्रोह|अल्लूरी\s*सीताराम/i,
      /ब्रह्म\s*समाज|राजा\s*राममोहन\s*राय|सती\s*प्रथा|आर्य\s*समाज|दयानंद\s*सरस्वती|रामकृष्ण\s*मिशन|विवेकानंद|सत्यशोधक|ज्योतिबा\s*फुले|प्रार्थना\s*समाज|थियोसोफिकल|अलीगढ़\s*आंदोलन|सैयद\s*अहमद/i,
    ],
  },
  {
    topicId: 'hist_national_movement',
    weight: 8,
    patterns: [
      /भारतीय\s*राष्ट्रीय\s*कांग्रेस|कांग्रेस\s*अधिवेशन|ए\.?\s*ओ\.?\s*ह्यूम|व्योमेश\s*चंद्र|बंगाल\s*विभाजन|स्वदेशी\s*आंदोलन|सूरत\s*विभाजन|मुस्लिम\s*लीग|लखनऊ\s*समझौता|होमरूल|एनी\s*बेसेंट|बाल\s*गंगाधर\s*तिलक/i,
      /महात्मा\s*गांधी|चंपारण|खेड़ा|अहमदाबाद\s*मिल|रौलेट\s*एक्ट|जलियांवाला\s*बाग|खिलाफत|असहयोग|चौरी-?चौरा|स्वराज\s*पार्टी|दांडी|सविनय\s*अवज्ञा|गांधी-?इर्विन|पूना\s*पैक्ट|भारत\s*छोड़ो|करो\s*या\s*मरो/i,
      /भगत\s*सिंह|सुभाष\s*चंद्र\s*बोस|आज़ाद\s*हिंद|चंद्रशेखर\s*आज़ाद|काकोरी|गदर\s*पार्टी|लाला\s*हरदयाल|लाला\s*लाजपत|साइमन\s*कमीशन|कैबिनेट\s*मिशन|माउंटबेटन|क्रिप्स\s*मिशन|रोलेट/i,
    ],
  },

  // --- POLITY ---
  {
    topicId: 'pol_making_preamble',
    weight: 8,
    patterns: [
      /संविधान\s*सभा|प्रारूप\s*समिति|आंबेडकर.*संविधान|सच्चिदानंद\s*सिन्हा|राजेंद्र\s*प्रसाद.*सभा|बी\.?\s*एन\.?\s*राव|रेगुलेटिंग\s*एक्ट|पिट्स\s*इंडिया|1935\s*अधिनियम|1919\s*अधिनियम|1909/i,
      /प्रस्तावना|उद्देशिका|preamble|पंथनिरपेक्ष|संप्रभु|समाजवादी.*प्रस्तावना|अखंडता|संविधान\s*के\s*स्रोत|संविधान\s*की\s*अनुसूची|अनुसूचियों|आठवीं\s*अनुसूची|दसवीं\s*अनुसूची|सातवीं\s*अनुसूची|समवर्ती\s*सूची/i,
      /26\s*नवंबर\s*1949|26\s*जनवरी\s*1950|राष्ट्रीय\s*ध्वज|राष्ट्रीय\s*गान|भाग\s*1|अनुच्छेद\s*[1-4]\b/i,
    ],
  },
  {
    topicId: 'pol_rights_dpsp',
    weight: 8,
    patterns: [
      /मौलिक\s*अधिकार|fundamental\s*right|नागरिकता|एकल\s*नागरिकता|अस्पृश्यता|अनुच्छेद\s*(5|11|12|13|14|15|16|17|18|19|20|21|21a|22|23|24|25|26|27|28|29|30|32)\b/i,
      /रिट|बंदी\s*प्रत्यक्षीकरण|परमादेश|प्रतिषेध|उत्प्रेषण|अधिकार\s*पृच्छा|habeas\s*corpus|mandamus/i,
      /नीति\s*निर्देशक|dpsp|मौलिक\s*कर्तव्य|मूल\s*कर्तव्य|स्वर्ण\s*सिंह|समान\s*नागरिक\s*संहिता|अनुच्छेद\s*(36|39|40|43|44|45|48|50|51|51a|51क)\b/i,
    ],
  },
  {
    topicId: 'pol_union_exec',
    weight: 8,
    patterns: [
      /राष्ट्रपति.*(चुनाव|महाभियोग|क्षमादान|अध्यादेश|आयु|निर्वाचन|शपथ)|उपराष्ट्रपति|प्रधानमंत्री|मंत्रिपरिषद|महान्यायवादी|attorney\s*general/i,
      /राज्यपाल|मुख्यमंत्री|महाधिवक्ता|advocate\s*general/i,
      /अनुच्छेद\s*(52|53|54|56|58|60|61|63|64|72|74|75|76|78|123|153|155|161|163|165|213)\b/i,
    ],
  },
  {
    topicId: 'pol_parliament_state',
    weight: 8,
    patterns: [
      /संसद|लोकसभा|राज्यसभा|लोकसभा\s*अध्यक्ष|स्पीकर|धन\s*विधेयक|money\s*bill|संयुक्त\s*बैठक|प्रोटेम\s*स्पीकर|गणपूर्ति|कोरम|शून्यकाल|प्रश्नकाल|अविश्वास\s*प्रस्ताव/i,
      /लोक\s*लेखा\s*समिति|प्राक्कलन\s*समिति|विधान\s*परिषद|विधानसभा|राज्य\s*विधानमंडल/i,
      /अनुच्छेद\s*(79|80|81|85|93|100|105|108|110|111|112|117|168|169|170|171)\b/i,
    ],
  },
  {
    topicId: 'pol_judiciary_bodies',
    weight: 8,
    patterns: [
      /सुप्रीम\s*कोर्ट|सर्वोच्च\s*न्यायालय|उच्च\s*न्यायालय|हाई\s*कोर्ट|मुख्य\s*न्यायाधीश|न्यायिक\s*समीक्षा|जनहित\s*याचिका|pil|कोलेजियम/i,
      /चुनाव\s*आयोग|निर्वाचन\s*आयोग|नियंत्रक\s*एवं\s*महालेखा|cag|कैग|वित्त\s*आयोग|upsc|संघ\s*लोक\s*सेवा|अंतर-?राज्यीय\s*परिषद/i,
      /संविधान\s*संशोधन|42वाँ|44वाँ|61वाँ|86वाँ|101वाँ|103वाँ|104वाँ|105वाँ|106वाँ|अनुच्छेद\s*(124|129|131|137|143|148|214|226|280|315|324|338|368)\b/i,
    ],
  },
  {
    topicId: 'pol_panchayat_federal',
    weight: 8,
    patterns: [
      /पंचायती\s*राज|ग्राम\s*पंचायत|नगर\s*निगम|नगरपालिका|73वाँ|74वाँ|बलवंत\s*राय\s*मेहता|अशोक\s*मेहता|नागौर|11वीं\s*अनुसूची|12वीं\s*अनुसूची|अनुच्छेद\s*243/i,
      /आपातकाल|राष्ट्रीय\s*आपातकाल|राष्ट्रपति\s*शासन|वित्तीय\s*आपातकाल|अनुच्छेद\s*(352|356|360)\b/i,
      /केंद्र-?राज्य|सरकारीया\s*आयोग|राजभाषा|अनुच्छेद\s*(343|351|370|371)\b|दलबदल/i,
    ],
  },

  // --- GEOGRAPHY ---
  {
    topicId: 'geo_universe_earth',
    weight: 8,
    patterns: [
      /सौरमंडल|solar\s*system|सूर्य.*ग्रह|बुध|शुक्र\s*ग्रह|मंगल\s*ग्रह|बृहस्पति|शनि\s*ग्रह|अरुण|वरुण|क्षुद्रग्रह|धूमकेतु|सूर्य\s*ग्रहण|चंद्र\s*ग्रहण|उपसौर|अपसौर|बिग\s*बैंग/i,
      /अक्षांश|देशांतर|कर्क\s*रेखा|मकर\s*रेखा|भूमध्य\s*रेखा|विषुवत|ग्रीनविच|अंतरराष्ट्रीय\s*तिथि\s*रेखा|ज्वार-?भाटा/i,
      /भूपर्पटी|मेंटल|क्रोड|मोहो|प्लेट\s*विवर्तनिकी|भूकंप|सिस्मोग्राफ|रिक्टर|ज्वालामुखी|रिंग\s*ऑफ\s*फायर|आग्नेय|अवसादी|कायांतरित|संगमरमर|बेसाल्ट|ग्रेनाइट|वलित\s*पर्वत/i,
    ],
  },
  {
    topicId: 'geo_india_physiography',
    weight: 8,
    patterns: [
      /कर्क\s*रेखा.*भारत|इंदिरा\s*पॉइंट|मैकमहोन|रेडक्लिफ|डूरंड|पाक\s*जलडमरूमध्य|10\s*डिग्री\s*चैनल|9\s*डिग्री|8\s*डिग्री|तटरेखा|कच्छ|कोंकण|मालाबार|कोरोमंडल|अंडमान|निकोबार|लक्षद्वीप/i,
      /हिमालय|शिवालिक|ट्रांस\s*हिमालय|काराकोरम|लद्दाख\s*श्रेणी|कंचनजंघा|नंदा\s*देवी|माउंट\s*एवरेस्ट|k2|गॉडविन\s*ऑस्टिन/i,
      /दर्रा|ज़ोजिला|बनिहाल|रोहतांग|शिपकी\s*ला|नाथूला|जेलेप\s*ला|बोमडिला|लिपुलेख|पालघाट|थालघाट|भोरघाट|अरावली|गुरु\s*शिखर|विंध्य|सतपुड़ा|नीलगिरि|दोदाबेट्टा|अनाईमुडी|पश्चिमी\s*घाट|पूर्वी\s*घाट|दक्कन\s*पठार/i,
    ],
  },
  {
    topicId: 'geo_rivers_lakes',
    weight: 8,
    patterns: [
      /नदी|नदियाँ|सहायक\s*नदी|उद्गम|डेल्टा|एश्चुअरी|देवप्रयाग|गंगा|यमुना|सिंधु|झेलम|चिनाब|रावी|सतलज|ब्यास|ब्रह्मपुत्र|सांगपो|माजुली|तीस्ता|कोसी|(?<![\u0900-\u097F])सोन(?![\u0900-\u097F])|चंबल/i,
      /गोदावरी|कृष्णा|कावेरी|महानदी|नर्मदा|ताप्ती|तापी|माही\s*नदी|लूनी|पेरियार|तुंगभद्रा|दामोदर/i,
      /बांध|परियोजना|टिहरी|हीराकुंड|भाखड़ा|नागार्जुन\s*सागर|सरदार\s*सरोवर|अलमाटी|इडुक्की|झील|चिल्का|वुलर|(?<![\u0900-\u097F])डल(?![\u0900-\u097F])|सांभर|लोकटक|केबुल\s*लामजाओ|लोनार|पुलीकट|जलप्रपात|जोग\s*(जल)?प्रपात|गरसोप्पा|कुंचिकल|धुआँधार/i,
    ],
  },
  {
    topicId: 'geo_climate_soil_forest',
    weight: 8,
    patterns: [
      /मानसून|एल-?नीनो|ला-?नीना|पश्चिमी\s*विक्षोभ|मावठ|काल\s*बैसाखी|आम्र\s*वृष्टि|लौटता\s*मानसून|कोपेन|चेरापूंजी|मासिनराम|लेह/i,
      /मिट्टी|मृदा|जलोढ़|खादर|बांगर|काली\s*मिट्टी|रेगुर|लाल\s*मिट्टी|लैटेराइट|मृदा\s*अपरदन/i,
      /मैंग्रोव|सुंदरबन|सदाबहार\s*वन|पर्णपाती|राष्ट्रीय\s*उद्यान|नेशनल\s*पार्क|टाइगर\s*रिजर्व|बायोस्फीयर|अभयारण्य|काजीरंगा|जिम\s*कॉर्बेट|रणथंभौर|गिर\s*वन|कान्हा|पेरियार|सिमलीपाल|नंदा\s*देवी|रामसर\s*आर्द्रभूमि/i,
    ],
  },
  {
    topicId: 'geo_agri_minerals_transport',
    weight: 8,
    patterns: [
      /रबी|खरीफ|जायद|झूम\s*खेती|स्थानांतरित\s*कृषि|हरित\s*क्रांति|श्वेत\s*क्रांति|नीली\s*क्रांति|पीली\s*क्रांति|ऑपरेशन\s*फ्लड|स्वामीनाथन|वर्गीज\s*कुरियन|(?<![\u0900-\u097F])चाय(?![\u0900-\u097F])|कॉफी|रबर|कपास|जूट/i,
      /कोयला|झरिया|रानीगंज|ताल्चेर|कोरबा|लौह\s*अयस्क|बॉक्साइट|तांबा|खेतड़ी|अभ्रक|कोडरमा|सोना|कोलार|हट्टी|पन्ना\s*हीरा|छोटानागपुर|डिगबोई|बॉम्बे\s*हाई|नरोरा|तारापुर|कुडनकुलम|कैगा/i,
      /राष्ट्रीय\s*राजमार्ग|nh-?44|स्वर्णिम\s*चतुर्भुज|रेलवे\s*जोन|कोंकण\s*रेलवे|बंदरगाह|कांडला|दीनदयाल|जवाहरलाल\s*नेहरू\s*पोर्ट|न्हावा\s*शेवा|पारादीप|विशाखापत्तनम|कोच्चि|राष्ट्रीय\s*जलमार्ग/i,
    ],
  },
  {
    topicId: 'geo_world_geo',
    weight: 8,
    patterns: [
      /वायुमंडल|क्षोभमंडल|समतापमंडल|ओजोन\s*परत|मध्यमंडल|आयनमंडल|बहिर्मंडल|पवन|व्यापारिक\s*पवन|चक्रवात|टाइफून|हरिकेन|टॉरनेडो|(?<![\u0900-\u097F])लू(?![\u0900-\u097F])/i,
      /जलधारा|गल्फ\s*स्ट्रीम|लैब्राडोर|हम्बोल्ट|अल\s*नीनो|मेरियाना\s*गर्त|सारगैसो|प्रवाल\s*भित्ति|ग्रेट\s*बैरियर\s*रीफ|महाद्वीप|गोलार्ध|ऑस्ट्रेलिया\s*महाद्वीप/i,
      /जलसंधि|जिब्राल्टर|मलक्का|बेरिंग|होर्मुज|स्वेज\s*नहर|पनामा\s*नहर|सहारा|गोबी|अटाकामा|कालाहारी|प्रेयरी|पम्पास|वेल्ड|स्टेपी|डाउन्स|सवाना|अमेजन|नील\s*नदी|एंडीज|आल्प्स|रॉकीज/i,
    ],
  },

  // --- BIOLOGY ---
  {
    topicId: 'bio_cell_genetics',
    weight: 8,
    patterns: [
      /कोशिका|\bcell\b|रॉबर्ट\s*हुक|कोशिका\s*सिद्धांत|प्रोकैरियोटिक|यूकैरियोटिक|माइटोकॉन्ड्रिया|राइबोसोम|लाइसोसोम|गॉल्जीकाय|केंद्रक|न्यूक्लियस|क्लोरोप्लास्ट|हरितलवक|कोशिका\s*भित्ति|सेलुलोज|\batp\b/i,
      /समसूत्री|अर्धसूत्री|mitosis|meiosis|ऊतक|जाइलम|फ्लोएम|xylem|phloem|मेरिस्टेमेटिक|संयोजी\s*ऊतक|एपिथीलियल/i,
      /\bdna\b|\brna\b|गुणसूत्र|क्रोमोसोम|(?<![\u0900-\u097F])जीन(?![\u0900-\u097F])|मेंडल|आनुवंशिक|वाटसन|फ्रांसिस\s*क्रिक|डबल\s*हेलिक्स/i,
    ],
  },
  {
    topicId: 'bio_classification_botany',
    weight: 8,
    patterns: [
      /व्हीटेकर|पाँच\s*जगत|द्विनाम\s*पद्धति|लिनियस|मोनेरा|प्रोटिस्टा|कवक|काइटिन|लाइकेन|शैवाल|ब्रायोफाइटा|टेरिडोफाइटा|जिम्नोस्पर्म|एंजियोस्पर्म/i,
      /आर्थ्रोपोडा|मोलस्का|कॉर्डेटा|एनीलिडा|निमेटोडा|प्लैटीहेल्मिंथीज|इकाइनोडर्मेटा|उभयचर|सरीसृप|स्तनधारी|व्हेल|चमगादड़/i,
      /प्रकाश\s*संश्लेषण|photosynthesis|क्लोरोफिल|रंध्र|स्टोमेटा|वाष्पोत्सर्जन|पादप\s*हार्मोन|ऑक्सिन|जिब्रेलिन|साइटोकाइनिन|एब्सिसिक|एथिलीन|परागकण|पुंकेसर|अंडाशय/i,
    ],
  },
  {
    topicId: 'bio_digestive_nutrition',
    weight: 8,
    patterns: [
      /पाचन|आहारनाल|टायलिन|अमाशय|जठर\s*रस|पेप्सिन|रेनिन|ट्रिप्सिन|लाइपेज|यकृत|लीवर|पित्त\s*रस|पित्ताशय|अग्न्याशय|छोटी\s*आंत|(?<![\u0900-\u097F])विली(?![\u0900-\u097F])|(?<![\u0900-\u097F])लार(?![\u0900-\u097F])/i,
      /विटामिन|रेटिनॉल|थायमिन|राइबोफ्लेविन|नियासिन|एस्कॉर्बिक|कैल्सिफेरॉल|टोकोफेरॉल|फाइलोक्विनोन|रतौंधी|बेरीबेरी|स्कर्वी|रिकेट्स|पेलाग्रा|B12|कोबाल्ट/i,
      /कार्बोहाइड्रेट|ग्लाइकोजन|प्रोटीन|अमीनो\s*अम्ल|क्वाशिओरकोर|मैरास्मस|घेंघा|आयोडीन|पोषण/i,
    ],
  },
  {
    topicId: 'bio_circulatory_respiratory',
    weight: 8,
    patterns: [
      /रक्त\s*(समूह|चाप|परिसंचरण|थक्का)|rbc|wbc|प्लेटलेट्स|हीमोग्लोबिन|प्लाज्मा|लैंडस्टीनर|विलियम\s*हार्वे|फाइब्रिनोजेन|हिपैरिन|एनीमिया/i,
      /हृदय|अलिंद|निलय|महाधमनी|फुफ्फुस\s*धमनी|फुफ्फुस\s*शिरा|पेसमेकर|sa\s*नोड|ecg|स्फिग्मोमैनोमीटर|स्टेथोस्कोप|120\/80/i,
      /श्वसन|फेफड़े|वायुकोष|alveoli|डायफ्राम|ग्लाइकोलाइसिस|क्रेब्स\s*चक्र|ऑक्सी\s*श्वसन|अनॉक्सी|लैक्टिक\s*अम्ल/i,
    ],
  },
  {
    topicId: 'bio_nervous_endocrine_excretory',
    weight: 8,
    patterns: [
      /मस्तिष्क|सेरेब्रम|प्रमस्तिष्क|सेरेबेलम|अनुमस्तिष्क|मेडुला|हाइपोथैलेमस|थैलेमस|न्यूरॉन|मेरुरज्जु|सिनेप्स|प्रतिवर्ती\s*क्रिया/i,
      /अंतःस्रावी|हार्मोन|पीयूष\s*ग्रंथि|मास्टर\s*ग्रंथि|थायरॉइड|थायरॉक्सिन|एड्रिनल|एड्रिनेलिन|इंसुलिन|मधुमेह|डायबिटीज|टेस्टोस्टेरोन|एस्ट्रोजन|ऑक्सीटोसिन/i,
      /उत्सर्जन|वृक्क|किडनी|नेफ्रॉन|यूरिया|डायलिसिस|कंकाल|हड्डी|अस्थि|फीमर|स्टेपीज|टेंडन|लिगामेंट|उपास्थि|206/i,
    ],
  },
  {
    topicId: 'bio_diseases_health',
    weight: 8,
    patterns: [
      /रोग|बीमारी|जीवाणु|विषाणु|वायरस|प्रोटोजोआ|टीका|वैक्सीन|bcg|dpt|विडाल|elisa|एड्स|hiv|पोलियो|रेबीज|चेचक|एडवर्ड\s*जेनर|लुई\s*पाश्चर/i,
      /टीबी|क्षय\s*रोग|तपेदिक|टाइफाइड|हैजा|टिटनेस|कुष्ठ|डिप्थीरिया|काली\s*खांसी|निमोनिया/i,
      /मलेरिया|प्लाज्मोडियम|एनोफिलीज|कुनैन|सिनकोना|डेंगू|एडीज|कालाजार|लीशमैनिया|हीमोफीलिया|वर्णांधता|डाउन\s*सिंड्रोम|दाद|एथलीट\s*फुट/i,
    ],
  },

  // --- PHYSICS & CHEMISTRY ---
  {
    topicId: 'phy_units_mechanics',
    weight: 8,
    patterns: [
      /si\s*मात्रक|मात्रक|इकाई|विमा|अदिश|सदिश|प्रकाश\s*वर्ष|पारसेक|डायोप्टर|पास्कल|जूल|वाट|न्यूटन\s*मात्रक|एम्पियर|कैंडेला|ओडोमीटर|बैरोमीटर|अमीटर|हाइग्रोमीटर|लैक्टोमीटर|एनीमोमीटर/i,
      /गति\s*के\s*नियम|न्यूटन\s*का|जड़त्व|संवेग|आवेग|त्वरण|घर्षण|अपकेंद्रीय|अभिकेंद्रीय|प्रक्षेप्य|उत्तोलक/i,
      /गुरुत्वाकर्षण|पलायन\s*वेग|आर्किमिडीज|उत्प्लावन|पृष्ठ\s*तनाव|केशिकत्व|श्यानता|बर्नौली|गतिज\s*ऊर्जा|स्थितिज\s*ऊर्जा|कार्य-?ऊर्जा/i,
    ],
  },
  {
    topicId: 'phy_optics_sound_heat',
    weight: 8,
    patterns: [
      /प्रकाश|परावर्तन|अपवर्तन|पूर्ण\s*आंतरिक\s*परावर्तन|ऑप्टिकल\s*फाइबर|प्रकीर्णन|विवर्तन|व्यतिकरण|प्रिज्म|इंद्रधनुष|स्नेल/i,
      /दर्पण|लेंस|अवतल|उत्तल|फोकस\s*दूरी|निकट\s*दृष्टि|मायोपिया|दूर\s*दृष्टि|हाइपरमेट्रोपिया|जरा\s*दृष्टि|रेटिना|कॉर्निया|आइरिस/i,
      /ध्वनि|अनुदैर्ध्य|अनुप्रस्थ|आवृत्ति|हर्ट्ज़|डेसिबल|पराश्रव्य|अल्ट्रासाउंड|सोनार|प्रतिध्वनि|डॉपलर|ऊष्मा|गुप्त\s*ऊष्मा|संवहन|चालन|विकिरण|सेल्सियस|फारेनहाइट|केल्विन/i,
    ],
  },
  {
    topicId: 'phy_electricity_magnetism',
    weight: 8,
    patterns: [
      /विद्युत\s*धारा|ओम\s*का\s*नियम|प्रतिरोध|प्रतिरोधकता|श्रेणी\s*क्रम|समानांतर\s*क्रम|विभवांतर|वोल्टेज|किरचॉफ|कॉलम|फैराडे/i,
      /फ्यूज\s*तार|टंगस्टन|नाइक्रोम|बल्ब|किलोवाट\s*घंटा|kwh|गैल्वेनोमीटर|वोल्टमीटर|विद्युत\s*मोटर|जनरेटर|डायनेमो|ट्रांसफार्मर/i,
      /चुंबक|चुंबकीय\s*क्षेत्र|फ्लेमिंग|विद्युत\s*चुंबकीय\s*प्रेरण|नाभिकीय\s*(संलयन|विखंडन)|यूरेनियम|प्लूटोनियम|अर्धचालक|सिलिकॉन|जर्मेनियम|सौर\s*सेल/i,
    ],
  },
  {
    topicId: 'chem_matter_atomic',
    weight: 8,
    patterns: [
      /ऊर्ध्वपातन|sublimation|आसवन|क्रोमैटोग्राफी|वाष्पीकरण|संघनन|बोस-?आइंस्टीन|प्लाज्मा|ब्राउनियन|टिनडल/i,
      /परमाणु|इलेक्ट्रॉन|प्रोटॉन|न्यूट्रॉन|थॉमसन|रदरफोर्ड|चैडविक|बोर\s*मॉडल|परमाणु\s*क्रमांक|द्रव्यमान\s*संख्या|समस्थानिक|समभारिक|isotope|isobar|संयोजकता/i,
      /रासायनिक\s*(बंधन|अभिक्रिया)|सहसंयोजक|आयनिक|मोल|आवोगाद्रो|ऑक्सीकरण|अपचयन|रेडॉक्स|ऊष्माक्षेपी|ऊष्माशोषी|उत्प्रेरक/i,
    ],
  },
  {
    topicId: 'chem_periodic_acids_metals',
    weight: 8,
    patterns: [
      /आवर्त\s*सारणी|डोबेराइनर|न्यूलैंड्स|मेंडेलीफ|मोसले|हैलोजन|अक्रिय\s*गैस|उत्कृष्ट\s*गैस|क्षार\s*धातु|लैंथेनाइड|एक्टिनाइड|विद्युत\s*ऋणात्मकता|क्लोरीन|फ्लोरीन|आर्गन|हीलियम|रेडॉन/i,
      /अम्ल|क्षार|लवण|ph\s*(मान|स्केल|पैमाना)|लिटमस|फिनोफ्थेलीन|मेथिल\s*ऑरेंज|सिट्रिक|एसिटिक|टार्टरिक|लैक्टिक|ऑक्सालिक|फॉर्मिक|मेथेनॉइक|सल्फ्यूरिक|एक्वा\s*रेजिया/i,
      /बेकिंग\s*सोडा|धावन\s*सोडा|धोने\s*का\s*सोडा|विरंजक\s*चूर्ण|प्लास्टर\s*ऑफ\s*पेरिस|जिप्सम|कास्टिक\s*सोडा|नीला\s*थोथा|पारा|ब्रोमीन|बॉक्साइट|सिनेबार|मिश्रधातु|पीतल|कांसा|सोल्डर|जर्मन\s*सिल्वर|स्टेनलेस|गैल्वनीकरण|यशदलेपन/i,
    ],
  },
  {
    topicId: 'chem_organic_everyday',
    weight: 8,
    patterns: [
      /कार्बन|अपरूप|हीरा|ग्रेफाइट|फुलरीन|ग्राफीन|एल्केन|एल्कीन|एल्काइन|हाइड्रोकार्बन|मीथेन|एथिलीन|एसिटिलीन|एथेनॉल|मेथेनॉल|यूरिया|वोहलर|सजातीय\s*श्रेणी/i,
      /बहुलक|पॉलीमर|pvc|बैकेलाइट|नायलॉन|टेफ्लॉन|पॉलीथीन|आइसोप्रीन|वल्कनीकरण|रेयान/i,
      /lpg|cng|गोबर\s*गैस|मर्कैप्टन|ब्लीचिंग|लाफिंग\s*गैस|नाइट्रस\s*ऑक्साइड|सीमेंट|कांच|फ्लिंट\s*कांच|पायरेक्स|साबुन|अपमार्जक|मिसेल|शुष्क\s*बर्फ|ग्रीनहाउस\s*गैस|cfc/i,
    ],
  },

  // --- ECONOMY & COMPUTER ---
  {
    topicId: 'eco_basics_gdp_planning',
    weight: 8,
    patterns: [
      /अर्थशास्त्र|मांग\s*का\s*नियम|गिफिन|मुद्रास्फीति|अपस्फीति|स्टैगफ्लेशन|प्राथमिक\s*क्षेत्र|द्वितीयक\s*क्षेत्र|तृतीयक\s*क्षेत्र|सेवा\s*क्षेत्र|लॉरेंज\s*वक्र|गिनी\s*गुणांक|फिलिप्स\s*वक्र/i,
      /gdp|gnp|nnp|सकल\s*घरेलू\s*उत्पाद|राष्ट्रीय\s*आय|प्रति\s*व्यक्ति\s*आय|दादाभाई\s*नौरोजी|क्रय\s*शक्ति/i,
      /पंचवर्षीय\s*योजना|महालनोबिस|हेरोड-?डोमर|रोलिंग\s*प्लान|योजना\s*आयोग|नीति\s*आयोग|niti\s*aayog|तेंदुलकर\s*समिति|रंगराजन|गरीबी\s*रेखा|प्रच्छन्न\s*बेरोजगारी/i,
    ],
  },
  {
    topicId: 'eco_rbi_banking_budget',
    weight: 8,
    patterns: [
      /rbi|रिजर्व\s*बैंक|मौद्रिक\s*नीति|रेपो\s*(रेट|दर)|रिवर्स\s*रेपो|crr|slr|बैंक\s*रेट|हिल्टन\s*यंग|ओसबोर्न\s*स्मिथ|सी\.?\s*डी\.?\s*देशमुख|शक्तिकांत/i,
      /बैंकों\s*का\s*राष्ट्रीयकरण|1969.*बैंक|sbi|नाबार्ड|nabard|शिवरामन|sebi|सेबी|sidbi|मुद्रा\s*स्फीति|nbfc|ifsc|rtgs|neft/i,
      /राजकोषीय\s*घाटा|प्राथमिक\s*घाटा|राजस्व\s*व्यय|प्रत्यक्ष\s*कर|अप्रत्यक्ष\s*कर|gst|जीएसटी|केलकर\s*समिति|शेयर\s*बाजार|सेंसेक्स|निफ्टी|भुगतान\s*संतुलन|अवमूल्यन/i,
    ],
  },
  {
    topicId: 'comp_hardware_memory_os',
    weight: 8,
    patterns: [
      /कंप्यूटर\s*(पीढ़ी|जनरेशन|का\s*जनक|मस्तिष्क)|चार्ल्स\s*बैबेज|वैक्यूम\s*ट्यूब|ट्रांजिस्टर|ic\s*चिप|माइक्रोप्रोसेसर|cpu|alu|control\s*unit|रजिस्टर/i,
      /मेमोरी|ram|rom|eprom|eeprom|कैश\s*मेमोरी|बिट|निबल|बाइट|किलोबाइट|मेगाबाइट|गीगाबाइट|1024|बाइनरी|हेक्साडेसिमल/i,
      /इनपुट\s*डिवाइस|आउटपुट\s*डिवाइस|स्कैनर|प्लॉटर|मॉनिटर|प्रिंटर|ocr|micr|ऑपरेटिंग\s*सिस्टम|linux|unix|windows|bios|बूटिंग|कम्पाइलर|असेंबलर|इंटरप्रेटर/i,
    ],
  },
  {
    topicId: 'comp_network_office_cyber',
    weight: 8,
    patterns: [
      /इंटरनेट|नेटवर्क|\blan\b|\bman\b|\bwan\b|टोपोलॉजी|बस\s*टोपोलॉजी|स्टार\s*टोपोलॉजी|osi\s*मॉडल|tcp\/ip|http|https|ftp|smtp|pop3|dns|ip\s*पता|mac\s*पता|राउटर|मॉडेम|url|html|www|टिम\s*बर्नर्स/i,
      /ms\s*(word|excel|powerpoint)|स्प्रेडशीट|वर्कशीट|शॉर्टकट|ctrl\s*\+|alt\s*\+|shift\s*\+|फंक्शन\s*कुंजी|हाइपरलिंक|फॉर्मूला/i,
      /वायरस|मैलवेयर|ट्रोजन|वॉर्म|रैंसमवेयर|फिशिंग|स्पैम|फ़ायरवॉल|कुकीज़|एन्क्रिप्शन|vpn/i,
    ],
  },

  // --- STATIC GK ---
  {
    topicId: 'stat_dance_music_fest',
    weight: 8,
    patterns: [
      /शास्त्रीय\s*नृत्य|भरतनाट्यम|कथक|कथकली|मोहिनीअट्टम|कुचिपुड़ी|ओडिसी|मणिपुरी|सत्रिया|लोक\s*नृत्य|बिहू|गरबा|डांडिया|घूमर|कालबेलिया|लावणी|यक्षगान|छऊ|भांगड़ा|गिद्धा|रऊफ|तमाशा/i,
      /वाद्ययंत्र|संतूर|शहनाई|सितार|तबला|बांसुरी|सरोद|वीणा|मृदंगम|बिस्मिल्लाह|शिवकुमार\s*शर्मा|हरिप्रसाद\s*चौरसिया|जाकिर\s*हुसैन|रविशंकर|अमजद\s*अली|बिरजू\s*महाराज|केलुचरण|रुक्मिणी\s*देवी|यामिनी\s*कृष्णमूर्ति|घराना|हिंदुस्तानी\s*संगीत|कर्नाटक\s*संगीत/i,
      /त्योहार|उत्सव|महोत्सव|मेला|हॉर्नबिल|अंबुबाची|पोंगल|ओणम|लोसर|सागा\s*दावा|वांगला|संगई|मधुबनी|वारली|पट्टचित्र|कलमकारी/i,
    ],
  },
  {
    topicId: 'stat_awards_books_sports',
    weight: 8,
    patterns: [
      /भारत\s*रत्न|पद्म\s*(विभूषण|भूषण|श्री)|नोबेल\s*पुरस्कार|ज्ञानपीठ|साहित्य\s*अकादमी|सरस्वती\s*सम्मान|व्यास\s*सम्मान|दादासाहब\s*फाल्के|ग्रैमी|पुलित्जर|रेमन\s*मैग्सेसे|बुकर|अर्जुन\s*पुरस्कार|द्रोणाचार्य|मेजर\s*ध्यानचंद|खेल\s*रत्न/i,
      /पुस्तक|उपन्यास|आत्मकथा|लेखक|रचना|गीतांजलि|आनंदमठ|डिस्कवरी\s*ऑफ\s*इंडिया|विंग्स\s*ऑफ\s*फायर|माई\s*एक्सपेरिमेंट्स|राजतरंगिणी|कादंबरी|अष्टाध्यायी|पंचतंत्र|गीत\s*गोविंद|प्लेइंग\s*इट\s*माय\s*वे|द\s*रेस\s*ऑफ\s*माई\s*लाइफ/i,
      /ट्रॉफी|संतोष\s*ट्रॉफी|डूरंड\s*कप|थॉमस\s*कप|उबेर\s*कप|रंगास्वामी|अजलान\s*शाह|रणजी|ईरानी|दिलीप\s*ट्रॉफी|डेविस\s*कप|राइडर\s*कप|खिलाड़ियों\s*की\s*संख्या|शब्दावली|चाइनामैन|गैम्बिट|ड्यूस|बटरफ्लाई|स्टेडियम|ग्रैंडमास्टर|विश्वनाथन\s*आनंद/i,
    ],
  },
  {
    topicId: 'stat_orgs_unesco_monuments',
    weight: 8,
    patterns: [
      /संयुक्त\s*राष्ट्र|united\s*nations|unesco|यूनेस्को|unicef|यूनिसेफ|who\b|wto\b|ilo\b|imf\b|विश्व\s*बैंक|अंतरराष्ट्रीय\s*न्यायालय|द\s*हेग|जिनेवा|वाशिंगटन|asean|आसियान|saarc|सार्क|bimstec|नटो|nato|ओपेक|मुख्यालय/i,
      /विश्व\s*धरोहर|हम्पी|कोणार्क|सूर्य\s*मंदिर|मीनाक्षी|कामाख्या|सबरीमाला|लिंगराज|दिलवाड़ा|रामप्पा|होयसला|शांतिनिकेतन|मोइदाम|विवेकानंद\s*रॉक|स्टैच्यू\s*ऑफ\s*यूनिटी/i,
      /अनुसंधान\s*संस्थान|barc|भाभा|नीरी|कटक.*चावल|शिमला.*आलू|करनाल.*डेयरी|लखनऊ.*गन्ना|देहरादून.*वन/i,
    ],
  },
  {
    topicId: 'stat_days_first_misc',
    weight: 8,
    patterns: [
      /जनगणना\s*2011|2011.*जनगणना|साक्षरता\s*दर|लिंगानुपात|जनसंख्या\s*घनत्व|दशकीय\s*वृद्धि/i,
      /दिवस|प्रवासी\s*भारतीय|विश्व\s*पर्यावरण|योग\s*दिवस|ओजोन\s*दिवस|मानवाधिकार\s*दिवस|विज्ञान\s*दिवस|संविधान\s*दिवस|आविष्कार|खोजकर्ता/i,
      /प्रथम\s*(भारतीय|महिला|पुरुष|गवर्नर|राष्ट्रपति|प्रधानमंत्री)|राजधानी|मुद्रा|संसद\s*का\s*नाम|समाधि\s*स्थल|राजघाट|शांतिवन|विजयघाट|लोक\s*उपनाम/i,
    ],
  },
];

function scoreQuestion(raw: RawQuestion): {
  subjectId: SubjectId;
  topicId: string;
  subBlockOrder: number;
} {
  const combined = `${raw.question} ${raw.options.map((o) => o.text).join(' ')}`;
  const topicScores = new Map<string, number>();

  for (const rule of RULES) {
    let score = 0;
    for (const rx of rule.patterns) {
      if (rx.test(combined)) {
        score += rule.weight;
      }
    }
    if (score > 0) {
      topicScores.set(rule.topicId, (topicScores.get(rule.topicId) || 0) + score);
    }
  }

  // Fallback heuristics for edge PYQs
  let bestTopicId = '';
  let bestScore = -1;
  for (const [tid, sc] of topicScores.entries()) {
    if (sc > bestScore) {
      bestScore = sc;
      bestTopicId = tid;
    }
  }

  if (!bestTopicId) {
    if (/202[456]|हाल\s*ही\s*में|नवीनतम/i.test(combined)) {
      bestTopicId = /खेल|कप|पदक|मैच|क्रिकेट|टेनिस|ग्रैंड\s*प्रिक्स|चेस|शतरंज/i.test(combined)
        ? 'ca_sports_events'
        : /पुरस्कार|सम्मान|नियुक्त|अध्यक्ष/i.test(combined)
        ? 'ca_appointments_awards'
        : /मिशन|उपग्रह|अंतरिक्ष|अभ्यास|रक्षा|मिसाइल/i.test(combined)
        ? 'ca_science_space_defence'
        : 'ca_schemes_polity_econ';
    } else if (/संविधान|अनुच्छेद|संसद|राष्ट्रपति|न्यायालय|सरकार|अधिनियम|आयोग/i.test(combined)) {
      bestTopicId = 'pol_making_preamble';
    } else if (/राजा|सम्राट|वंश|सल्तनत|युद्ध|आंदोलन|संधि|अंग्रेज|गवर्नर|शिलालेख|स्वतंत्रता|विद्रोह/i.test(combined)) {
      bestTopicId = 'hist_national_movement';
    } else if (/पर्वत|नदी|पठार|महासागर|समुद्र|(?<![\u0900-\u097F])वन(?![\u0900-\u097F])|जलवायु|मृदा|द्वीप|झील|राज्य.*सीमा|अभयारण्य|महाद्वीप/i.test(combined)) {
      bestTopicId = 'geo_india_physiography';
    } else if (/कोशिका|रक्त|पौधा|पादप|जंतु|प्रोटीन|एंजाइम|(?<![\u0900-\u097F])अंग(?![\u0900-\u097F])|रोग|ग्रंथि|जीवाणु|विषाणु/i.test(combined)) {
      bestTopicId = 'bio_cell_genetics';
    } else if (/तत्व|अणु|परमाणु|यौगिक|गैस|धातु|ऊर्जा|तरंग|(?<![\u0900-\u097F])बल(?![\u0900-\u097F])|धारा|दाब|तापमान|विलयन/i.test(combined)) {
      bestTopicId = 'phy_units_mechanics';
    } else if (/बैंक|मुद्रा|(?<![\u0900-\u097F])कर(?![\u0900-\u097F])|बजट|बाजार|आर्थिक|योजना|कंप्यूटर|सॉफ्टवेयर|हार्डवेयर|प्रोटोकॉल|नेटवर्क/i.test(combined)) {
      bestTopicId = /कंप्यूटर|डिजिटल|मेमोरी|कुंजी|प्रिंटर|ब्राउज़र|सॉफ्टवेयर|हार्डवेयर/i.test(combined)
        ? 'comp_hardware_memory_os'
        : 'eco_rbi_banking_budget';
    } else {
      bestTopicId = 'stat_days_first_misc';
    }
  }

  const topic = TOPIC_MAP.get(bestTopicId) || TOPICS[0];

  // Determine exact subBlockOrder (1, 2, or 3) inside the chosen topic
  let subOrder = 1;
  const subCounts = topic.subBlocks.map((sb) => {
    const words = sb.title
      .replace(/[()—,/]/g, ' ')
      .split(/\s+/)
      .filter((w) => w.length >= 3);
    let hits = 0;
    for (const w of words) {
      if (combined.toLowerCase().includes(w.toLowerCase())) hits++;
    }
    return { order: sb.order, hits };
  });
  subCounts.sort((a, b) => b.hits - a.hits);
  if (subCounts[0] && subCounts[0].hits > 0) {
    subOrder = subCounts[0].order;
  } else {
    // Also match subBlocks by topic-specific markers
    const subIdx = (raw.qNum % topic.subBlocks.length) + 1;
    subOrder = Math.min(topic.subBlocks.length, Math.max(1, subIdx));
  }

  return {
    subjectId: topic.subjectId,
    topicId: topic.id,
    subBlockOrder: subOrder,
  };
}

function normalizeStem(q: string): string {
  return q
    .toLowerCase()
    .replace(/निम्नलिखित\s*में\s*से|इनमें\s*से|कौन-?सा|कौन-?सी|कहाँ\s*स्थित|कब\s*हुआ|क्या\s*है|किसे\s*कहा\s*जाता/g, '')
    .replace(/[^\p{L}\p{N}]/gu, '')
    .slice(0, 68);
}

function loadAllSourceBooks(): GkDatasetMeta['sourceBooks'] {
  const invPath = path.resolve(process.cwd(), 'scripts/pdf_inventory.json');
  if (fs.existsSync(invPath)) {
    try {
      const items = JSON.parse(fs.readFileSync(invPath, 'utf-8')) as PdfInventoryItem[];
      // Put PYQs first, then Books
      const sorted = [...items].sort((a, b) => {
        if (a.role !== b.role) return a.role === 'pyq' ? -1 : 1;
        return a.id.localeCompare(b.id);
      });
      return sorted.map((it) => ({
        id: it.id,
        title: it.title,
        subtitle:
          it.role === 'pyq'
            ? `${it.subject} · ${it.pages} पृष्ठ (${it.sizeMB} MB)`
            : `${it.subject} · ${it.pages} पृष्ठ (${it.sizeMB} MB) — ऑफ़लाइन PDF`,
        filePath: it.filePath,
        shiftCount: it.shiftCount || 0,
        year: it.year,
        role: it.role,
        pages: it.pages,
        sizeMB: it.sizeMB,
        subject: it.subject,
      }));
    } catch {
      // fall through
    }
  }
  return [
    {
      id: 'rrb_ntpc_2025_hi',
      title: 'RRB NTPC UG 2025–2026 General Awareness Compilation (Hindi)',
      subtitle: '32 Official Shifts · 1,280 Verified PYQs (Page 1–147)',
      filePath: '/assets/aistudio/RRB-NTPC-UG-2025-HI-GA-GK_9e657770.pdf',
      shiftCount: 32,
      year: '2025–2026',
      role: 'pyq',
    },
    {
      id: 'rrb_ntpc_2024_hi',
      title: 'RRB NTPC UG CBT-1 General Awareness Master Bank (Hindi)',
      subtitle: '57 Official Shifts · 2,280 Verified PYQs (Page 1–288)',
      filePath: '/assets/aistudio/RRB-NTPC-UG-CBT1-HI-General-Awareness_b7ec6ecb.pdf',
      shiftCount: 57,
      year: '2024',
      role: 'pyq',
    },
  ];
}

function main() {
  const rawPath = path.resolve(process.cwd(), 'scripts/raw_pyqs.json');
  if (!fs.existsSync(rawPath)) {
    throw new Error('scripts/raw_pyqs.json not found. Run scripts/extractGkDataset.mjs first.');
  }
  const rawData = JSON.parse(fs.readFileSync(rawPath, 'utf-8')) as RawPayload;

  // 1. Classify every PYQ
  const stemGroups = new Map<string, string[]>();
  const prelim = rawData.questions.map((rq) => {
    const cls = scoreQuestion(rq);
    const topic = TOPIC_MAP.get(cls.topicId) || TOPICS[0];
    const sb = topic.subBlocks.find((s) => s.order === cls.subBlockOrder) || topic.subBlocks[0];
    const stem = normalizeStem(rq.question);
    if (stem.length >= 16) {
      const arr = stemGroups.get(stem) || [];
      arr.push(`${rq.examYear}-S${rq.setNum}`);
      stemGroups.set(stem, arr);
    }
    const isMarathi = /(आहे|कोणता|खालीलपैकी|म्हणतात|प्रसिद्ध\s*आहे)/.test(rq.question);
    return { rq, cls, topic, sb, stem, isMarathi };
  });

  // 2. Build final GkQuestion array
  const questions: GkQuestion[] = prelim.map(({ rq, cls, topic, sb, stem, isMarathi }) => {
    const shifts = stem.length >= 16 ? Array.from(new Set(stemGroups.get(stem) || [])) : [];
    const diagramList = TOPIC_DEFAULT_DIAGRAM[topic.id] || ['indus_sites'];
    return {
      id: rq.id,
      examYear: rq.examYear,
      date: rq.date,
      shiftTime: rq.shiftTime,
      setNum: rq.setNum,
      qNum: rq.qNum,
      setLabel: rq.setLabel,
      sourcePage: rq.sourcePage,
      subjectId: cls.subjectId,
      topicId: cls.topicId,
      subBlockOrder: cls.subBlockOrder,
      subBlockTitle: sb.title,
      primerSummary: sb.primerSummary,
      question: rq.question,
      questionImages: [],
      options: rq.options.map((o) => ({ text: o.text })),
      answerIndex: rq.answerIndex,
      answerLetter: rq.answerLetter,
      repeatCount: Math.max(1, shifts.length),
      repeatedShifts: shifts.slice(0, 8),
      visualRefId: diagramList[0],
      ...(isMarathi ? { isMarathiSource: true } : {}),
    };
  });

  // Sort inside each topic by subBlockOrder -> repeatCount desc -> examYear desc -> setNum -> qNum
  const topicOrderMap = new Map(TOPICS.map((t, idx) => [t.id, idx]));
  questions.sort((a, b) => {
    const ta = topicOrderMap.get(a.topicId) ?? 999;
    const tb = topicOrderMap.get(b.topicId) ?? 999;
    if (ta !== tb) return ta - tb;
    if (a.subBlockOrder !== b.subBlockOrder) return a.subBlockOrder - b.subBlockOrder;
    if (a.repeatCount !== b.repeatCount) return b.repeatCount - a.repeatCount;
    if (a.examYear !== b.examYear) return b.examYear.localeCompare(a.examYear);
    if (a.setNum !== b.setNum) return a.setNum - b.setNum;
    return a.qNum - b.qNum;
  });

  // Space out duplicate / near-duplicate stems within each topic so Rapid 10 & Practice sets never repeat back-to-back
  const spacedQuestions: GkQuestion[] = [];
  const byTopicBucket = new Map<string, GkQuestion[]>();
  for (const q of questions) {
    const arr = byTopicBucket.get(q.topicId) || [];
    arr.push(q);
    byTopicBucket.set(q.topicId, arr);
  }
  for (const [, bucket] of byTopicBucket) {
    const pending = [...bucket];
    const placed: GkQuestion[] = [];
    const recentStems: string[] = [];
    while (pending.length > 0) {
      let pickIdx = 0;
      for (let i = 0; i < pending.length; i++) {
        const stem = normalizeStem(pending[i].question).slice(0, 48);
        if (!recentStems.slice(-5).includes(stem)) {
          pickIdx = i;
          break;
        }
      }
      const [chosen] = pending.splice(pickIdx, 1);
      placed.push(chosen);
      recentStems.push(normalizeStem(chosen.question).slice(0, 48));
    }
    spacedQuestions.push(...placed);
  }
  questions.length = 0;
  questions.push(...spacedQuestions);

  // 3. Build gk_solutions.json under STRICT ZERO-TEMPLATE POLICY (preserving any prior pre-solved verifiedFact=true entries)
  const outDir = path.resolve(process.cwd(), 'public/data');
  const existingSolutionsPath = path.join(outDir, 'gk_solutions.json');
  let existingSolutions: Record<string, GkSolution> = {};
  if (!process.argv.includes('--reset-solutions') && fs.existsSync(existingSolutionsPath)) {
    try {
      existingSolutions = JSON.parse(fs.readFileSync(existingSolutionsPath, 'utf-8')) as Record<string, GkSolution>;
    } catch {
      existingSolutions = {};
    }
  }

  const solutions: Record<string, GkSolution> = {};
  let verifiedSolutionsCount = 0;
  for (const q of questions) {
    const topic = TOPIC_MAP.get(q.topicId) || TOPICS[0];
    const subj = SUBJECT_MAP.get(q.subjectId);
    const prev = existingSolutions[q.id];
    const sol = buildBookGroundedSolution(q, topic, subj?.nameHi || 'GK/GS');
    const chosen = sol.verifiedFact ? sol : prev?.verifiedFact ? prev : sol;
    if (chosen.verifiedFact) verifiedSolutionsCount++;
    solutions[q.id] = chosen;
  }

  // 4. Build gk_visual_vault.json (Canvas Mind-Maps, 11-12 Slide 8-Archetype Book-Backed PPT Decks, Diagrams, 6-10 word Micro-Topics)
  const visualVault: Record<string, VisualVaultTopic> = {};
  for (const topic of TOPICS) {
    const subj = SUBJECT_MAP.get(topic.subjectId);
    const baseVault = buildVisualVaultForTopic(topic, subj?.accentLight || '#1D4ED8');
    const topicQs = questions.filter((q) => q.topicId === topic.id);
    visualVault[topic.id] = enhanceVaultWithBooks(
      topic,
      baseVault,
      topicQs,
      subj?.nameHi || 'GK/GS'
    );
  }

  // 5. Build Dataset Meta (All 12 PDFs registered + transparent excluded audit)
  let excludedAudit: GkDatasetMeta['excluded'] = [];
  const auditPath = path.resolve(process.cwd(), 'scripts/raw_pyqs_audit.json');
  if (fs.existsSync(auditPath)) {
    try {
      const a = JSON.parse(fs.readFileSync(auditPath, 'utf-8')) as { excluded?: GkDatasetMeta['excluded'] };
      if (Array.isArray(a.excluded)) excludedAudit = a.excluded;
    } catch {
      // ignore
    }
  }

  const meta: GkDatasetMeta = {
    generatedAt: new Date().toISOString(),
    totalQuestions: questions.length,
    count2025: questions.filter((q) => q.examYear === '2025').length,
    count2024: questions.filter((q) => q.examYear === '2024').length,
    sets2025: rawData.stats.sets2025,
    sets2024: rawData.stats.sets2024,
    excluded: excludedAudit,
    sourceBooks: loadAllSourceBooks(),
  };

  fs.mkdirSync(outDir, { recursive: true });

  const qPayload: GkQuestionsPayload = {
    meta,
    subjects: SUBJECTS,
    topics: TOPICS,
    questions,
  };

  const qFile = path.join(outDir, 'gk_questions.json');
  const sFile = path.join(outDir, 'gk_solutions.json');
  const vFile = path.join(outDir, 'gk_visual_vault.json');

  fs.writeFileSync(qFile, JSON.stringify(qPayload), 'utf-8');
  fs.writeFileSync(sFile, JSON.stringify(solutions), 'utf-8');
  fs.writeFileSync(vFile, JSON.stringify(visualVault), 'utf-8');

  // Print audit summary
  const bySubject: Record<string, number> = {};
  const byTopic: Record<string, number> = {};
  for (const q of questions) {
    bySubject[q.subjectId] = (bySubject[q.subjectId] || 0) + 1;
    byTopic[q.topicId] = (byTopic[q.topicId] || 0) + 1;
  }

  console.log('Built GK Workspace datasets cleanly:');
  console.log('Total Questions:', questions.length, '(2025:', meta.count2025, '| 2024:', meta.count2024, ')');
  console.log('Repeated cross-shift PYQs (repeatCount >= 2):', questions.filter((q) => q.repeatCount >= 2).length);
  console.log('Source PDFs registered:', meta.sourceBooks.length, '(PYQs:', meta.sourceBooks.filter((b) => b.role === 'pyq').length, '| Reference Books:', meta.sourceBooks.filter((b) => b.role === 'book').length, ')');
  console.log('Verified Zero-Template Solutions:', verifiedSolutionsCount, '| Deferred to Live Gemini (verifiedFact=false):', questions.length - verifiedSolutionsCount);
  console.log('By Subject:', bySubject);
  console.log('Topics count:', TOPICS.length, '| Min topic count:', Math.min(...Object.values(byTopic)), '| Max:', Math.max(...Object.values(byTopic)));
  console.log('File sizes (MB):', {
    gk_questions: (fs.statSync(qFile).size / 1024 / 1024).toFixed(2),
    gk_solutions: (fs.statSync(sFile).size / 1024 / 1024).toFixed(2),
    gk_visual_vault: (fs.statSync(vFile).size / 1024 / 1024).toFixed(2),
  });
}

main();
