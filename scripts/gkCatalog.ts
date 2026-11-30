import type {
  SubjectMeta,
  TopicMeta,
  VisualDiagramSpec,
  VisualVaultTopic,
  PptSlide,
  MindMapBranch,
  MicroTopicCard,
  TimelineFactItem,
} from '../src/types/gk';

export const SUBJECTS: SubjectMeta[] = [
  {
    id: 'history',
    nameHi: 'इतिहास एवं कला-संस्कृति',
    nameEn: 'History & Heritage',
    tagline: 'सिंधु घाटी से 1947 तक — घटनाओं की कालानुक्रमिक यात्रा',
    accentLight: '#B91C1C',
    accentDark: '#F87171',
    bgTintLight: 'rgba(185, 28, 28, 0.08)',
    bgTintDark: 'rgba(248, 113, 113, 0.12)',
    borderLight: 'rgba(185, 28, 28, 0.24)',
    borderDark: 'rgba(248, 113, 113, 0.32)',
    roiRank: 1,
  },
  {
    id: 'polity',
    nameHi: 'भारतीय राजव्यवस्था',
    nameEn: 'Indian Polity & Constitution',
    tagline: 'प्रस्तावना से पंचायत तक — अनुच्छेद, संशोधन व संवैधानिक शक्तियाँ',
    accentLight: '#1D4ED8',
    accentDark: '#60A5FA',
    bgTintLight: 'rgba(29, 78, 216, 0.08)',
    bgTintDark: 'rgba(96, 165, 250, 0.12)',
    borderLight: 'rgba(29, 78, 216, 0.24)',
    borderDark: 'rgba(96, 165, 250, 0.32)',
    roiRank: 2,
  },
  {
    id: 'geography',
    nameHi: 'भारत एवं विश्व भूगोल',
    nameEn: 'Geography & Ecology',
    tagline: 'नक्शे, दर्रे, नदियाँ, मानसून, मिट्टी व सौरमंडल की दृश्य समझ',
    accentLight: '#047857',
    accentDark: '#34D399',
    bgTintLight: 'rgba(4, 120, 87, 0.08)',
    bgTintDark: 'rgba(52, 211, 153, 0.12)',
    borderLight: 'rgba(4, 120, 87, 0.24)',
    borderDark: 'rgba(52, 211, 153, 0.32)',
    roiRank: 3,
  },
  {
    id: 'biology',
    nameHi: 'जीव विज्ञान (Biology)',
    nameEn: 'Life Sciences & Health',
    tagline: 'कोशिका से मानव तंत्र, विटामिन व रोग-प्रतिरक्षा तक स्पष्ट चित्रण',
    accentLight: '#15803D',
    accentDark: '#4ADE80',
    bgTintLight: 'rgba(21, 128, 61, 0.08)',
    bgTintDark: 'rgba(74, 222, 128, 0.12)',
    borderLight: 'rgba(21, 128, 61, 0.24)',
    borderDark: 'rgba(74, 222, 128, 0.32)',
    roiRank: 4,
  },
  {
    id: 'physics_chem',
    nameHi: 'भौतिक एवं रसायन विज्ञान',
    nameEn: 'Physics & Chemistry',
    tagline: 'SI मात्रक, लेंस-दर्पण, विद्युत, आवर्त सारणी व अम्ल-क्षार नियम',
    accentLight: '#6D28D9',
    accentDark: '#A78BFA',
    bgTintLight: 'rgba(109, 40, 217, 0.08)',
    bgTintDark: 'rgba(167, 139, 250, 0.12)',
    borderLight: 'rgba(109, 40, 217, 0.24)',
    borderDark: 'rgba(167, 139, 250, 0.32)',
    roiRank: 5,
  },
  {
    id: 'economy_comp',
    nameHi: 'अर्थशास्त्र एवं कंप्यूटर',
    nameEn: 'Economy & Computer',
    tagline: 'RBI, बजट, GDP, पंचवर्षीय योजना व मेमोरी-नेटवर्किंग-शॉर्टकट',
    accentLight: '#0E7490',
    accentDark: '#22D3EE',
    bgTintLight: 'rgba(14, 116, 144, 0.08)',
    bgTintDark: 'rgba(34, 211, 238, 0.12)',
    borderLight: 'rgba(14, 116, 144, 0.24)',
    borderDark: 'rgba(34, 211, 238, 0.32)',
    roiRank: 6,
  },
  {
    id: 'static_gk',
    nameHi: 'स्टेटिक जीके व संस्कृति',
    nameEn: 'Static GK & Heritage',
    tagline: 'शास्त्रीय नृत्य, वाद्ययंत्र, UNESCO, पुरस्कार, पुस्तकें व संगठन',
    accentLight: '#B45309',
    accentDark: '#FBBF24',
    bgTintLight: 'rgba(180, 83, 9, 0.08)',
    bgTintDark: 'rgba(251, 191, 36, 0.12)',
    borderLight: 'rgba(180, 83, 9, 0.24)',
    borderDark: 'rgba(251, 191, 36, 0.32)',
    roiRank: 7,
  },
  {
    id: 'current_affairs',
    nameHi: 'समसामयिकी 2024–2026',
    nameEn: 'Current Affairs & Schemes',
    tagline: 'ISRO मिशन, योजनाएं, नियुक्तियाँ, सूचकांक, रक्षा अभ्यास व खेल',
    accentLight: '#BE185D',
    accentDark: '#F472B6',
    bgTintLight: 'rgba(190, 24, 93, 0.08)',
    bgTintDark: 'rgba(244, 114, 182, 0.12)',
    borderLight: 'rgba(190, 24, 93, 0.24)',
    borderDark: 'rgba(244, 114, 182, 0.32)',
    roiRank: 8,
  },
];

export const TOPICS: TopicMeta[] = [
  // ================= HISTORY =================
  {
    id: 'hist_indus_vedic',
    subjectId: 'history',
    order: 1,
    roiPriority: 3,
    titleHi: 'सिंधु घाटी, वैदिक काल व महाजनपद',
    titleEn: 'Indus Valley, Vedic Age & Mahajanapadas',
    storyArc: 'नगरीय हड़प्पा से ग्रामीण वैदिक समाज और 16 महाजनपदों के उदय तक',
    subBlocks: [
      { order: 1, title: 'हड़प्पा व मोहनजोदड़ो के प्रमुख स्थल व खोजें', primerSummary: 'सिंधु सभ्यता (2500–1750 ईसा पूर्व) भारत की पहली नगरीय व कांस्य युगीन सभ्यता थी — पक्की ईंटें, ग्रिड नगर और मातृदेवी पूजा मुख्य पहचान हैं।' },
      { order: 2, title: 'वैदिक काल, वेद, उपनिषद व यज्ञ परंपरा', primerSummary: 'ऋग्वेद सबसे प्राचीन वेद है (10 मंडल, 1028 सूक्त)। उत्तर वैदिक काल में लोहे (श्याम अयस) व वर्ण व्यवस्था का विस्तार हुआ।' },
      { order: 3, title: '16 महाजनपद, मगध का उत्कर्ष व विदेशी आक्रमण', primerSummary: 'अंगुत्तर निकाय में 16 महाजनपदों का उल्लेख है; मगध (हर्यक, शिशुनाग, नंद वंश) सबसे शक्तिशाली साम्राज्य बना।' },
    ],
    wikiQueries: ['Indus Valley Civilisation', 'Mohenjo-daro', 'Lothal', 'Rigveda'],
  },
  {
    id: 'hist_jain_buddha_maurya',
    subjectId: 'history',
    order: 2,
    roiPriority: 2,
    titleHi: 'जैन, बौद्ध धर्म व मौर्य साम्राज्य',
    titleEn: 'Jainism, Buddhism & Mauryan Empire',
    storyArc: 'छठी शताब्दी ई.पू. के धार्मिक आंदोलन से अशोक के धम्म और मौर्य प्रशासन तक',
    subBlocks: [
      { order: 1, title: 'बौद्ध धर्म — बुद्ध के जीवन, संगीतियाँ व त्रिपिटक', primerSummary: 'गौतम बुद्ध (लुंबिनी जन्म, बोधगया ज्ञान, सारनाथ प्रथम उपदेश, कुशीनगर महापरिनिर्वाण) ने अष्टांगिक मार्ग व मध्यमा प्रतिपदा का उपदेश दिया।' },
      { order: 2, title: 'जैन धर्म — तीर्थंकर, त्रिरत्न व संगीतियाँ', primerSummary: 'ऋषभदेव प्रथम व महावीर स्वामी 24वें तीर्थंकर थे; स्याद्वाद, अनेकान्तवाद और पंच महाव्रत जैन दर्शन के स्तंभ हैं।' },
      { order: 3, title: 'मौर्य वंश — चंद्रगुप्त, चाणक्य, अशोक व शिलालेख', primerSummary: '322 ई.पू. में चंद्रगुप्त मौर्य ने चाणक्य की मदद से मौर्य वंश बसाया; अशोक के 14 शिलालेख प्राकृत व ब्राह्मी/खरोष्ठी लिपि में हैं।' },
    ],
    wikiQueries: ['Sanchi Stupa', 'Ashoka Pillar', 'Gautama Buddha', 'Mahavira'],
  },
  {
    id: 'hist_gupta_south_dynasties',
    subjectId: 'history',
    order: 3,
    roiPriority: 4,
    titleHi: 'गुप्त काल, दक्षिण भारत व प्राचीन स्थापत्य',
    titleEn: 'Gupta Empire, South Dynasties & Architecture',
    storyArc: 'कुषाण-गुप्त स्वर्ण युग से संगम साहित्य, चोल, चालुक्य, पल्लव व मंदिर शैलियों तक',
    subBlocks: [
      { order: 1, title: 'गुप्त काल व हर्षवर्धन — साहित्य, विज्ञान व यात्री', primerSummary: 'गुप्त काल भारतीय इतिहास का स्वर्ण युग था — समुद्रगुप्त (भारत का नेपोलियन), कालिदास, आर्यभट्ट और चीनी यात्री फाह्यान/ह्वेनसांग।' },
      { order: 2, title: 'संगम काल, चोल, पल्लव, राष्ट्रकूट व चालुक्य', primerSummary: 'चोल साम्राज्य स्थानीय स्वशासन व नौसेना के लिए प्रसिद्ध था; राजराज प्रथम ने तंजावुर का बृहदेश्वर मंदिर बनवाया।' },
      { order: 3, title: 'प्राचीन मंदिर शैलियाँ (नागर, द्रविड़, बेसर) व गुफाएँ', primerSummary: 'उत्तर में नागर (खजुराहो, कोणार्क), दक्षिण में द्रविड़ (गोपुरम युक्त) और दक्कन में दोनों के मिश्रण से बेसर शैली विकसित हुई।' },
    ],
    wikiQueries: ['Brihadisvara Temple', 'Ajanta Caves', 'Nalanda mahavihara', 'Konark Sun Temple'],
  },
  {
    id: 'hist_delhi_mughal',
    subjectId: 'history',
    order: 4,
    roiPriority: 2,
    titleHi: 'दिल्ली सल्तनत, विजयनगर व मुगल साम्राज्य',
    titleEn: 'Delhi Sultanate, Vijayanagara & Mughals',
    storyArc: '1206 के गुलाम वंश से भक्ति-सूफी, विजयनगर और औरंगजेब-मराठा युग तक',
    subBlocks: [
      { order: 1, title: 'दिल्ली सल्तनत (गुलाम, खिलजी, तुगलक, सैय्यद, लोदी)', primerSummary: '1206–1526 तक 5 वंशों ने शासन किया: कुतुबुद्दीन ऐबक, इल्तुतमिश, रजिया सुल्तान, अलाउद्दीन खिलजी (बाजार नियंत्रण) व एमबीटी।' },
      { order: 2, title: 'विजयनगर, बहमनी, भक्ति व सूफी आंदोलन', primerSummary: '1336 में हरिहर व बुक्का ने विजयनगर बसाया (कृष्णदेवराय सर्वोच्च शासक); कबीर, नानक, मीराबाई व चिश्ती सिलसिला समकालीन रहे।' },
      { order: 3, title: 'मुगल साम्राज्य, शेरशाह सूरी व मराठा शक्ति', primerSummary: '1526 पानीपत-1 में बाबर ने मुगल नींव रखी; अकबर की मनसबदारी-सुलह-ए-कुल, शाहजहाँ का स्थापत्य व शिवाजी का अष्टप्रधान प्रमुख हैं।' },
    ],
    wikiQueries: ['Qutub Minar', 'Hampi', 'Taj Mahal', 'Fatehpur Sikri'],
  },
  {
    id: 'hist_revolt_socio',
    subjectId: 'history',
    order: 5,
    roiPriority: 2,
    titleHi: 'अंग्रेजी शासन, 1857 क्रांति व समाज सुधार',
    titleEn: 'British Expansion, 1857 Revolt & Social Reforms',
    storyArc: 'प्लासी-बक्सर से 1857 के प्रथम स्वतंत्रता संग्राम और भारतीय पुनर्जागरण तक',
    subBlocks: [
      { order: 1, title: 'यूरोपीय आगमन, प्लासी-बक्सर व गवर्नर-जनरल नीतियाँ', primerSummary: '1757 प्लासी और 1764 बक्सर ने ब्रिटिश सत्ता पक्की की; स्थाई बंदोबस्त (कॉर्नवालिस), सहायक संधि (वेलेजली) व हड़प नीति (डलहौजी) याद रखें।' },
      { order: 2, title: '1857 की क्रांति, आदिवासी व किसान विद्रोह', primerSummary: '10 मई 1857 मेरठ से शुरू होकर दिल्ली, कानपुर (नाना साहेब), लखनऊ (बेगम हजरत महल) व झांसी (रानी लक्ष्मीबाई) तक फैला।' },
      { order: 3, title: 'ब्रह्म समाज, आर्य समाज व सामाजिक-धार्मिक सुधार', primerSummary: 'राजा राममोहन राय (ब्रह्म समाज 1828, सती प्रथा अंत 1829), दयानंद सरस्वती (आर्य समाज 1875), ज्योतिबा फुले (सत्यशोधक समाज 1873)।' },
    ],
    wikiQueries: ['Indian Rebellion of 1857', 'Raja Ram Mohan Roy', 'Swami Vivekananda', 'Jyotirao Phule'],
  },
  {
    id: 'hist_national_movement',
    subjectId: 'history',
    order: 6,
    roiPriority: 1,
    titleHi: 'भारतीय राष्ट्रीय आंदोलन (1885–1947)',
    titleEn: 'Indian National Movement & Congress',
    storyArc: 'कांग्रेस स्थापना व बंगाल विभाजन से गांधीवादी युग, क्रांतिकारियों और आज़ादी तक',
    subBlocks: [
      { order: 1, title: 'कांग्रेस अधिवेशन, नरम-गरम दल व स्वदेशी (1885–1916)', primerSummary: '1885 मुंबई (W.C. बनर्जी) में स्थापना; 1905 बंगाल विभाजन (कर्जन), 1907 सूरत फूट, 1916 लखनऊ समझौता व होमरूल लीग।' },
      { order: 2, title: 'गांधीजी का युग — चंपारण, असहयोग, दांडी व भारत छोड़ो', primerSummary: '1917 चंपारण से शुरुआत; 1919 रौलेट-जलियांवाला बाग, 1920 असहयोग, 1930 दांडी मार्च व 1942 भारत छोड़ो (करो या मरो)।' },
      { order: 3, title: 'क्रांतिकारी आंदोलन, सुभाष चंद्र बोस व स्वतंत्रता अधिनियम', primerSummary: 'भगत सिंह-चंद्रशेखर आज़ाद (HSRA), सुभाष चंद्र बोस (आज़ाद हिंद फौज 1943), कैबिनेट मिशन 1946 व माउंटबेटन योजना 1947।' },
    ],
    wikiQueries: ['Mahatma Gandhi', 'Salt March', 'Subhas Chandra Bose', 'Jallianwala Bagh'],
  },

  // ================= POLITY =================
  {
    id: 'pol_making_preamble',
    subjectId: 'polity',
    order: 1,
    roiPriority: 1,
    titleHi: 'संविधान निर्माण, स्रोत, प्रस्तावना व अनुसूचियाँ',
    titleEn: 'Constitution Making, Sources, Preamble & Schedules',
    storyArc: 'रेगुलेटिंग एक्ट से संविधान सभा, उधार लिए गए स्रोत, 22 भाग व 12 अनुसूचियों तक',
    subBlocks: [
      { order: 1, title: 'संवैधानिक विकास व संविधान सभा (1946–1950)', primerSummary: 'कैबिनेट मिशन 1946 के तहत बनी सभा की पहली बैठक 9 दिसंबर 1946 को हुई; डॉ. राजेंद्र प्रसाद अध्यक्ष और डॉ. आंबेडकर प्रारूप समिति अध्यक्ष थे।' },
      { order: 2, title: 'प्रस्तावना, विदेशी स्रोत व संविधान के प्रमुख भाग', primerSummary: '42वें संशोधन (1976) से प्रस्तावना में समाजवादी, पंथनिरपेक्ष व अखंडता शब्द जुड़े। संसदीय प्रणाली ब्रिटेन से और मौलिक अधिकार अमेरिका से लिए गए।' },
      { order: 3, title: '12 अनुसूचियाँ व संघ-राज्य क्षेत्र (अनुच्छेद 1–4)', primerSummary: 'मूल संविधान में 8 अनुसूचियाँ थीं जो अब 12 हैं — 7वीं (सूचियाँ), 8वीं (22 भाषाएँ), 10वीं (दलबदल), 11वीं (पंचायत), 12वीं (नगरपालिका)।' },
    ],
    wikiQueries: ['Constitution of India', 'B. R. Ambedkar', 'Preamble to the Constitution of India'],
  },
  {
    id: 'pol_rights_dpsp',
    subjectId: 'polity',
    order: 2,
    roiPriority: 1,
    titleHi: 'नागरिकता, मौलिक अधिकार, DPSP व मूल कर्तव्य',
    titleEn: 'Citizenship, Fundamental Rights, DPSP & Duties',
    storyArc: 'भाग-2 नागरिकता, भाग-3 के 6 मौलिक अधिकार, भाग-4 नीति निर्देशक तत्व व भाग-4A तक',
    subBlocks: [
      { order: 1, title: 'नागरिकता (Art 5–11) व समानता-स्वतंत्रता अधिकार (Art 14–22)', primerSummary: 'भारत में एकल नागरिकता (ब्रिटेन से) है। Art 14 विधि समक्ष समता, Art 17 अस्पृश्यता अंत, Art 19 वाक् स्वतंत्रता व Art 21 प्राण एवं दैहिक स्वतंत्रता।' },
      { order: 2, title: 'शोषण विरुद्ध, धर्म, संस्कृति व 5 संवैधानिक रिटें (Art 23–32)', primerSummary: 'Art 32 को डॉ. आंबेडकर ने संविधान की आत्मा कहा — सुप्रीम कोर्ट बंदी प्रत्यक्षीकरण, परमादेश, प्रतिषेध, उत्प्रेषण व अधिकार पृच्छा रिट जारी करता है।' },
      { order: 3, title: 'नीति निर्देशक तत्व (Art 36–51) व मौलिक कर्तव्य (Art 51A)', primerSummary: 'DPSP आयरलैंड से लिए गए (न्यायिक नहीं), जबकि 11 मौलिक कर्तव्य स्वर्ण सिंह समिति की सिफारिश पर रूस (USSR) से 42वें संशोधन द्वारा जोड़े गए।' },
    ],
    wikiQueries: ['Fundamental rights in India', 'Directive Principles in India'],
  },
  {
    id: 'pol_union_exec',
    subjectId: 'polity',
    order: 3,
    roiPriority: 2,
    titleHi: 'राष्ट्रपति, उपराष्ट्रपति, प्रधानमंत्री व मंत्रिपरिषद',
    titleEn: 'President, Vice President, PM & Union Executive',
    storyArc: 'भाग-5 (अनुच्छेद 52–78): कार्यपालिका की शक्तियाँ, चुनाव, महाभियोग व क्षमादान',
    subBlocks: [
      { order: 1, title: 'राष्ट्रपति — निर्वाचन, महाभियोग (Art 61) व अध्यादेश (Art 123)', primerSummary: 'Art 52 भारत के राष्ट्रपति, Art 54 निर्वाचक मंडल, Art 61 महाभियोग, Art 72 क्षमादान और Art 123 अध्यादेश जारी करने की शक्ति देता है।' },
      { order: 2, title: 'उपराष्ट्रपति, प्रधानमंत्री व केंद्रीय मंत्रिपरिषद (Art 63–78)', primerSummary: 'उपराष्ट्रपति राज्यसभा का पदेन सभापति होता है (Art 64)। मंत्रिपरिषद सामूहिक रूप से लोकसभा के प्रति उत्तरदायी होती है (Art 75-3)।' },
      { order: 3, title: 'महान्यायवादी (Art 76) व राज्यपाल-मुख्यमंत्री (Art 153–167)', primerSummary: 'महान्यायवादी (Attorney General) भारत सरकार का सर्वोच्च विधि अधिकारी है; राज्य स्तर पर राज्यपाल (Art 153) और अध्यादेश (Art 213) होते हैं।' },
    ],
    wikiQueries: ['Rashtrapati Bhavan', 'President of India', 'Prime Minister of India'],
  },
  {
    id: 'pol_parliament_state',
    subjectId: 'polity',
    order: 4,
    roiPriority: 1,
    titleHi: 'संसद, लोकसभा-राज्यसभा व विधायी प्रक्रिया',
    titleEn: 'Parliament, Lok Sabha, Rajya Sabha & Bills',
    storyArc: 'अनुच्छेद 79–122: संसद के तीन अंग, धन विधेयक, संयुक्त बैठक और संसदीय समितियाँ',
    subBlocks: [
      { order: 1, title: 'संसद (Art 79), राज्यसभा (Art 80) व लोकसभा (Art 81)', primerSummary: 'राज्यसभा स्थायी सदन है (1/3 सदस्य हर 2 वर्ष में सेवानिवृत्त, आयु 30+); लोकसभा अस्थायी सदन (अधिकतम 550, कार्यकाल 5 वर्ष, आयु 25+) है।' },
      { order: 2, title: 'धन विधेयक (Art 110), संयुक्त बैठक (Art 108) व बजट (Art 112)', primerSummary: 'धन विधेयक केवल लोकसभा में पेश होता है (लोकसभा अध्यक्ष प्रमाणित करते हैं); संयुक्त बैठक राष्ट्रपति बुलाते हैं व अध्यक्षता लोकसभा अध्यक्ष करते हैं।' },
      { order: 3, title: 'संसदीय समितियाँ, प्रश्नकाल, शून्यकाल व राज्य विधानमंडल', primerSummary: 'लोक लेखा समिति (22 सदस्य: 15 LS + 7 RS) विपक्ष के नेता द्वारा संचालित होती है; प्राक्कलन समिति (30 सदस्य) केवल लोकसभा से होती है।' },
    ],
    wikiQueries: ['Parliament of India', 'Lok Sabha', 'Rajya Sabha'],
  },
  {
    id: 'pol_judiciary_bodies',
    subjectId: 'polity',
    order: 5,
    roiPriority: 2,
    titleHi: 'न्यायपालिका, संवैधानिक निकाय व प्रमुख संशोधन',
    titleEn: 'Judiciary, Constitutional Bodies & Amendments',
    storyArc: 'सुप्रीम कोर्ट-हाई कोर्ट, ECI-CAG-UPSC व संविधान के गेमचेंजर संशोधन',
    subBlocks: [
      { order: 1, title: 'सुप्रीम कोर्ट (Art 124), हाई कोर्ट (Art 214) व न्यायिक समीक्षा', primerSummary: 'SC अभिलेख न्यायालय (Art 129) है और सेवानिवृत्ति आयु 65 वर्ष (HC की 62 वर्ष)। Art 143 में राष्ट्रपति SC से सलाह ले सकते हैं।' },
      { order: 2, title: 'चुनाव आयोग (Art 324), CAG (Art 148), वित्त आयोग (Art 280) व UPSC', primerSummary: 'चुनाव आयोग Art 324, CAG Art 148, वित्त आयोग Art 280, UPSC Art 315 और NCSC/NCST Art 338/338A संवैधानिक निकाय हैं; NITI आयोग गैर-संवैधानिक है।' },
      { order: 3, title: 'प्रमुख संविधान संशोधन (1, 42, 44, 61, 73, 86, 101, 106)', primerSummary: '42वां मिनी संविधान (1976), 44वां संपत्ति अधिकार हटा (1978), 61वां मतदान आयु 18 वर्ष, 86वां शिक्षा अधिकार (Art 21A), 101वां GST, 106वां नारी शक्ति वंदन।' },
    ],
    wikiQueries: ['Supreme Court of India', 'Election Commission of India', 'Comptroller and Auditor General of India'],
  },
  {
    id: 'pol_panchayat_federal',
    subjectId: 'polity',
    order: 6,
    roiPriority: 3,
    titleHi: 'पंचायती राज, नगरपालिका, आपातकाल व राजभाषा',
    titleEn: 'Panchayati Raj, Federalism, Emergency & Official Language',
    storyArc: 'नागौर 1959 और 73वां/74वां संशोधन से 352-356-360 आपातकाल व राजभाषा भाग-17 तक',
    subBlocks: [
      { order: 1, title: 'पंचायती राज (73वां संशोधन, 243–243O) व नगर निकाय (74वां)', primerSummary: 'बलवंत राय मेहता त्रिस्तरीय प्रणाली 2 अक्तूबर 1959 नागौर (राजस्थान) से शुरू; 73वें संशोधन से 29 विषय (11वीं अनुसूची) व 1/3 महिला आरक्षण मिला।' },
      { order: 2, title: 'आपातकालीन उपबंध (Art 352, 356, 360) व केंद्र-राज्य संबंध', primerSummary: 'Art 352 राष्ट्रीय आपातकाल (3 बार लगा), Art 356 राष्ट्रपति शासन व Art 360 वित्तीय आपातकाल (कभी नहीं लगा)। सरकारीया आयोग केंद्र-राज्य संबंध से जुड़ा है।' },
      { order: 3, title: 'राजभाषा (Art 343–351), विशेष प्रावधान (Art 371) व निर्वाचन', primerSummary: 'Art 343 में संघ की राजभाषा हिंदी और लिपि देवनागरी है; 8वीं अनुसूची में 22 भाषाएँ हैं।' },
    ],
    wikiQueries: ['Panchayati raj in India', 'Eighth Schedule to the Constitution of India'],
  },

  // ================= GEOGRAPHY =================
  {
    id: 'geo_universe_earth',
    subjectId: 'geography',
    order: 1,
    roiPriority: 3,
    titleHi: 'ब्रह्मांड, सौरमंडल व पृथ्वी की आंतरिक संरचना',
    titleEn: 'Solar System, Earth Interior & Rocks',
    storyArc: '8 ग्रहों व सूर्य से अक्षांश-देशांतर, प्लेट विवर्तनिकी, भूकंप व चट्टानों तक',
    subBlocks: [
      { order: 1, title: 'सौरमंडल, ग्रह, उपग्रह, ग्रहण व अक्षांश-देशांतर', primerSummary: 'आंतरिक पार्थिव ग्रह (बुध, शुक्र, पृथ्वी, मंगल) व बाह्य गैसीय ग्रह (बृहस्पति, शनि, अरुण, वरुण)। IST ग्रीनविच (GMT) से +5:30 घंटे (82.5° E) आगे है।' },
      { order: 2, title: 'पृथ्वी की परतें (SIAL, SIMA, NIFE), चट्टानें व ज्वालामुखी', primerSummary: 'भूपर्पटी (Crust), मेंटल व क्रोड के बीच मोहो व गुटेनबर्ग असंबद्धता। आग्नेय (ग्रेनाइट-बेसाल्ट), अवसादी (कोयला-चूना) व कायांतरित (संगमरमर) चट्टानें।' },
      { order: 3, title: 'भूकंप तरंगें (P, S, L), सिस्मोग्राफ व पर्वत प्रकार', primerSummary: 'P तरंगें सबसे तेज (ठोस-द्रव दोनों में), S तरंगें केवल ठोस में। रिक्टर पैमाना तीव्रता मापता है; हिमालय, आल्प्स व एंडीज वलित (Fold) पर्वत हैं।' },
    ],
    wikiQueries: ['Solar System', 'Structure of Earth', 'Plate tectonics'],
  },
  {
    id: 'geo_india_physiography',
    subjectId: 'geography',
    order: 2,
    roiPriority: 1,
    titleHi: 'भारत का भौगोलिक विस्तार, हिमालय, पठार व द्वीप',
    titleEn: 'India Location, Himalayas, Passes, Plateaus & Islands',
    storyArc: 'भारत के छोर व कर्क रेखा से ट्रांस-हिमालय, दर्रों, पश्चिमी घाट व अंडमान-लक्षद्वीप तक',
    subBlocks: [
      { order: 1, title: 'भारत की स्थिति, सीमाएँ, कर्क रेखा व चैनल', primerSummary: 'भारत क्षेत्रफल में 7वां (32.87 लाख वर्ग किमी); कर्क रेखा 8 राज्यों से गुजरती है; सबसे लंबी स्थलीय सीमा बांग्लादेश (4096 किमी) से है।' },
      { order: 2, title: 'हिमालय की श्रेणियाँ, चोटियाँ व प्रमुख पर्वतीय दर्रे', primerSummary: 'महान हिमालय में माउंट एवरेस्ट (8848.86m) व कंचनजंघा (8586m)। ज़ोजिला, बनिहाल, शिपकी ला, नाथूला व बोमडिला प्रमुख दर्रे हैं।' },
      { order: 3, title: 'प्रायद्वीपीय पठार, पश्चिमी-पूर्वी घाट, तट व द्वीप समूह', primerSummary: 'दक्कन पठार बेसाल्ट लावा निर्मित; दक्षिण भारत की सर्वोच्च चोटी अनाईमुडी (2695m)। 10° चैनल अंडमान-निकोबार व 9° मिनीकॉय-लक्षद्वीप को अलग करता है।' },
    ],
    wikiQueries: ['Himalayas', 'Western Ghats', 'Andaman and Nicobar Islands', 'Tropic of Cancer'],
  },
  {
    id: 'geo_rivers_lakes',
    subjectId: 'geography',
    order: 3,
    roiPriority: 1,
    titleHi: 'भारत की नदियाँ, सहायक नदियाँ, बांध व झीलें',
    titleEn: 'Drainage System, Rivers, Dams & Lakes of India',
    storyArc: 'सिंधु-गंगा-ब्रह्मपुत्र हिमालयी तंत्र से प्रायद्वीपीय नदियों, जलप्रपात व झीलों तक',
    subBlocks: [
      { order: 1, title: 'हिमालयी नदियाँ — सिंधु, गंगा, ब्रह्मपुत्र व प्रयाग संगम', primerSummary: 'देवप्रयाग (अलकनंदा + भागीरथी = गंगा)। यमुना, कोसी, गंडक, सोन गंगा की प्रमुख सहायक नदियाँ हैं; ब्रह्मपुत्र को तिब्बत में सांगपो व असम में दिहांग कहते हैं।' },
      { order: 2, title: 'प्रायद्वीपीय नदियाँ — डेल्टा (गोदावरी/कृष्णा) बनाम एश्चुअरी (नर्मदा/ताप्ती)', primerSummary: 'गोदावरी (दक्षिण गंगा), कृष्णा, कावेरी व महानदी पूर्व में डेल्टा बनाती हैं; नर्मदा व ताप्ती भ्रंश घाटी में पश्चिम बहकर अरब सागर में एश्चुअरी बनाती हैं।' },
      { order: 3, title: 'प्रमुख बहुउद्देशीय बांध, झीलें, रामसर स्थल व जलप्रपात', primerSummary: 'टिहरी (भागीरथी, सबसे ऊँचा), हीराकुंड (महानदी, सबसे लंबा), भाखड़ा-नांगल (सतलज); चिल्का सबसे बड़ी खारी झील व वुलर मीठे पानी की सबसे बड़ी झील है।' },
    ],
    wikiQueries: ['Ganges', 'Indus River', 'Brahmaputra River', 'Chilika Lake'],
  },
  {
    id: 'geo_climate_soil_forest',
    subjectId: 'geography',
    order: 4,
    roiPriority: 2,
    titleHi: 'भारतीय मानसून, मिट्टी, वनस्पति व राष्ट्रीय उद्यान',
    titleEn: 'Indian Monsoon, Soils, Forests & National Parks',
    storyArc: 'दक्षिण-पश्चिम मानसून से 8 प्रकार की मिट्टियों, सदाबहार-मैंग्रोव वन व बाघ अभयारण्यों तक',
    subBlocks: [
      { order: 1, title: 'मानसून, एल-नीनो, पश्चिमी विक्षोभ व कोपेन जलवायु', primerSummary: 'भारत में ~75% वर्षा दक्षिण-पश्चिम मानसून से (1 जून केरल आगमन), जबकि शीतकालीन वर्षा पश्चिमी विक्षोभ व लौटते मानसून (तमिलनाडु) से होती है।' },
      { order: 2, title: 'भारत की 8 प्रमुख मिट्टियाँ (जलोढ़, काली, लाल, लैटेराइट)', primerSummary: 'जलोढ़ (Alluvial, खादर-बांगर) सर्वाधिक 43% क्षेत्र में; काली रेगुर मिट्टी कपास हेतु उत्तम; लैटेराइट चाय-कॉफी व ईंटों के लिए प्रसिद्ध है।' },
      { order: 3, title: 'प्राकृतिक वनस्पति, राष्ट्रीय उद्यान, बायोस्फीयर व टाइगर रिजर्व', primerSummary: 'सुंदरबन विश्व का सबसे बड़ा मैंग्रोव डेल्टा है। भारत का पहला राष्ट्रीय उद्यान जिम कॉर्बेट (1936), सर्वाधिक MP में व काजीरंगा एक सींग गैंडे हेतु प्रसिद्ध है।' },
    ],
    wikiQueries: ['Monsoon of South Asia', 'Sundarbans', 'Kaziranga National Park', 'Jim Corbett National Park'],
  },
  {
    id: 'geo_agri_minerals_transport',
    subjectId: 'geography',
    order: 5,
    roiPriority: 3,
    titleHi: 'कृषि, क्रांतियाँ, खनिज, ऊर्जा व परिवहन',
    titleEn: 'Agriculture, Revolutions, Minerals, Energy & Transport',
    storyArc: 'रबी-खरीफ फसलों व हरित क्रांति से कोयला-लौह क्षेत्र, रेलवे जोन व बंदरगाहों तक',
    subBlocks: [
      { order: 1, title: 'फसलें (रबी, खरीफ, जायद), हरित-श्वेत क्रांति व सिंचाई', primerSummary: 'खरीफ (जून–अक्तूबर: धान, मक्का, कपास), रबी (अक्तूबर–अप्रैल: गेहूँ, चना, सरसों)। डॉ. एम.एस. स्वामीनाथन हरित क्रांति व वर्गीज कुरियन श्वेत क्रांति के जनक।' },
      { order: 2, title: 'खनिज (कोयला, लौह, बॉक्साइट, अभ्रक) व ऊर्जा संसाधन', primerSummary: 'गोंडवाना कोयला क्षेत्र (झरिया, रानीगंज) 98% कोयला देते हैं; छोटानागपुर पठार को भारत का रूर कहा जाता है; खेतड़ी तांबा व कोडरमा अभ्रक हेतु प्रसिद्ध।' },
      { order: 3, title: 'राष्ट्रीय राजमार्ग, रेलवे जोन, जलमार्ग व 13 प्रमुख बंदरगाह', primerSummary: 'NH-44 श्रीनगर से कन्याकुमारी सबसे लंबा; NW-1 गंगा (प्रयागराज-हल्दिया) सबसे लंबा जलमार्ग; कांडला (दीनदयाल) ज्वारीय व विशाखापत्तनम सबसे गहरा बंदरगाह।' },
    ],
    wikiQueries: ['Green Revolution in India', 'Chota Nagpur Plateau', 'National Waterways of India'],
  },
  {
    id: 'geo_world_geo',
    subjectId: 'geography',
    order: 6,
    roiPriority: 3,
    titleHi: 'वायुमंडल, महासागर व विश्व भूगोल',
    titleEn: 'Atmosphere, Ocean Currents & World Geography',
    storyArc: 'क्षोभमंडल-समतापमंडल से महासागरीय धाराओं, घास मैदानों, जलसंधियों व मरुस्थलों तक',
    subBlocks: [
      { order: 1, title: 'वायुमंडल की 5 परतें, पवन प्रणाली व चक्रवात', primerSummary: 'क्षोभमंडल में मौसम, समतापमंडल में ओजोन परत व जेट विमान, आयनमंडल में रेडियो तरंगें परावर्तित होती हैं।' },
      { order: 2, title: 'महासागर, लवणता, ज्वार-भाटा व गर्म/ठंडी जलधाराएँ', primerSummary: 'गल्फ स्ट्रीम व क्यूरोशियो गर्म जलधाराएँ हैं, जबकि हम्बोल्ट (पेरू), लैब्राडोर व बेंगुएला ठंडी धाराएँ हैं। सर्वाधिक गहरा गर्त मेरियाना ट्रेंच (प्रशांत) है।' },
      { order: 3, title: 'विश्व की प्रमुख जलसंधियाँ, मरुस्थल, घास मैदान व पर्वत', primerSummary: 'प्रेयरी (N. अमेरिका), पम्पास (अर्जेंटीना), वेल्ड (S. अफ्रीका), डाउन्स (ऑस्ट्रेलिया), स्टेपी (यूरेशिया)। जिब्राल्टर भूमध्य सागर की कुंजी है।' },
    ],
    wikiQueries: ['Atmosphere of Earth', 'Ocean current', 'Strait of Gibraltar', 'Sahara'],
  },

  // ================= BIOLOGY =================
  {
    id: 'bio_cell_genetics',
    subjectId: 'biology',
    order: 1,
    roiPriority: 1,
    titleHi: 'कोशिका, कोशिकांग, ऊतक व आनुवंशिकी',
    titleEn: 'Cell Biology, Organelles, Tissues & Genetics',
    storyArc: 'रॉबर्ट हुक की कोशिका से माइटोकॉन्ड्रिया, DNA-RNA, समसूत्री-अर्धसूत्री विभाजन व मेंडल तक',
    subBlocks: [
      { order: 1, title: 'कोशिका सिद्धांत, प्रोकैरियोटिक/यूकैरियोटिक व कोशिकांग', primerSummary: 'माइटोकॉन्ड्रिया (पावरहाउस, ATP), राइबोसोम (प्रोटीन फैक्ट्री), लाइसोसोम (आत्मघाती थैली), क्लोरोप्लास्ट केवल पादप में व कोशिका भित्ति सेलुलोज की।' },
      { order: 2, title: 'कोशिका विभाजन (Mitosis/Meiosis), जंतु व पादप ऊतक', primerSummary: 'जाइलम जल का परिवहन नीचे से ऊपर करता है, फ्लोएम भोजन का। समसूत्री विभाजन कायिक कोशिकाओं में व अर्धसूत्री युग्मकों में होता है।' },
      { order: 3, title: 'DNA, RNA, गुणसूत्र (46) व मेंडल के आनुवंशिक नियम', primerSummary: 'DNA की डबल हेलिक्स संरचना वाटसन और क्रिक ने दी (A-T, G-C); मनुष्य में 23 जोड़े (46) गुणसूत्र होते हैं, XY पुरुष व XX महिला निर्धारण करते हैं।' },
    ],
    wikiQueries: ['Cell (biology)', 'Mitochondrion', 'DNA', 'Gregor Mendel'],
  },
  {
    id: 'bio_classification_botany',
    subjectId: 'biology',
    order: 2,
    roiPriority: 3,
    titleHi: 'जीव वर्गीकरण व पादप कार्यिकी (Botany)',
    titleEn: 'Five Kingdoms, Plant Physiology & Hormones',
    storyArc: 'व्हीटेकर के 5 जगत से शैवाल-ब्रायोफायटा, प्रकाश संश्लेषण व पादप हार्मोन तक',
    subBlocks: [
      { order: 1, title: 'द्विनाम पद्धति (लिनियस) व 5 जगत वर्गीकरण', primerSummary: 'आर.एच. व्हीटेकर (1969): मोनेरा, प्रोटिस्टा, कवक (Fungi - काइटिन भित्ति), प्लांटी व एनिमेलिया। ब्रायोफाइटा को पादप जगत का उभयचर कहा जाता है।' },
      { order: 2, title: 'जंतु जगत के संघ (पोरीफेरा से कॉर्डेटा तक)', primerSummary: 'आर्थ्रोपोडा जंतु जगत का सबसे बड़ा संघ है; मोलस्का दूसरा। स्तनधारी गर्म रक्त वाले व 4-कक्षीय हृदय वाले होते हैं।' },
      { order: 3, title: 'प्रकाश संश्लेषण, वाष्पोत्सर्जन व पादप हार्मोन', primerSummary: 'क्लोरोफिल में मैग्नीशियम (Mg) तत्व होता है। ऑक्सिन (वृद्धि), जिब्रेलिन (बौनापन दूर), एब्सिसिक अम्ल (वृद्धि रोधक) व एथिलीन (गैसीय फल पकाने वाला हार्मोन)।' },
    ],
    wikiQueries: ['Photosynthesis', 'Plant hormone', 'Carl Linnaeus'],
  },
  {
    id: 'bio_digestive_nutrition',
    subjectId: 'biology',
    order: 3,
    roiPriority: 1,
    titleHi: 'पाचन तंत्र, एंजाइम, विटामिन व पोषण',
    titleEn: 'Digestive System, Enzymes, Vitamins & Nutrition',
    storyArc: 'मुखगुहा से छोटी आंत तक पाचन, यकृत-अग्न्याशय रस और सभी विटामिनों के रासायनिक नाम',
    subBlocks: [
      { order: 1, title: 'मानव आहारनाल, दांत, अमाशय (HCl) व यकृत/अग्न्याशय', primerSummary: 'पाचन मुख से प्रारंभ (टायलिन स्टार्च पचाता है), अमाशय में HCl व पेप्सिन; यकृत सबसे बड़ी ग्रंथि (पित्त रस बनाती है); भोजन का पूर्ण पाचन व अवशोषण छोटी आंत में।' },
      { order: 2, title: 'वसा घुलनशील (A,D,E,K) व जल घुलनशील (B,C) विटामिन', primerSummary: 'रेटिनॉल (A-रतौंधी), थायमिन (B1-बेरीबेरी), एस्कॉर्बिक अम्ल (C-स्कर्वी), कैल्सिफेरॉल (D-रिकेट्स), टोकोफेरॉल (E) व फाइलोक्विनोन (K-रक्त थक्का)।' },
      { order: 3, title: 'कार्बोहाइड्रेट, प्रोटीन (अमीनो अम्ल), वसा व खनिज', primerSummary: 'प्रोटीन की कमी से क्वाशिओरकोर व मैरास्मस रोग होता है; आयोडीन कमी से घेंघा (Goitre) व आयरन कमी से एनीमिया।' },
    ],
    wikiQueries: ['Human digestive system', 'Vitamin', 'Liver'],
  },
  {
    id: 'bio_circulatory_respiratory',
    subjectId: 'biology',
    order: 4,
    roiPriority: 2,
    titleHi: 'रक्त परिसंचरण, हृदय व श्वसन तंत्र',
    titleEn: 'Blood Circulation, Heart & Respiratory System',
    storyArc: 'RBC-WBC-प्लेटलेट्स, ABO रक्त समूह, 4-कक्षीय हृदय व ग्लाइकोलाइसिस-क्रेब्स चक्र तक',
    subBlocks: [
      { order: 1, title: 'रक्त संघटन, RBC, WBC, प्लेटलेट्स व रक्त समूह (लैंडस्टीनर)', primerSummary: 'रक्त का pH 7.4 (हल्का क्षारीय) होता है। O⁻ सर्वदाता (Universal Donor) व AB⁺ सर्वग्राही है। हीमोग्लोबिन में Fe²⁺ होता है।' },
      { order: 2, title: 'मानव हृदय (4 कक्ष), धमनी-शिरा, BP (120/80) व पेसमेकर', primerSummary: 'विलियम हार्वे ने परिसंचरण खोजा। धमनियाँ शुद्ध (फुफ्फुस धमनी अपवाद) व शिराएँ अशुद्ध रक्त ले जाती हैं। SA नोड को प्राकृतिक पेसमेकर कहते हैं।' },
      { order: 3, title: 'श्वसन तंत्र, ऑक्सी-अनॉक्सी श्वसन व ATP (38 ATP)', primerSummary: 'वायुकोष (Alveoli) गैसीय विनिमय का स्थान हैं। कोशिका द्रव्य में ग्लाइकोलाइसिस (2 ATP) व माइटोकॉन्ड्रिया में क्रेब्स चक्र (कुल 38 ATP) होता है।' },
    ],
    wikiQueries: ['Human heart', 'Blood', 'Respiratory system'],
  },
  {
    id: 'bio_nervous_endocrine_excretory',
    subjectId: 'biology',
    order: 5,
    roiPriority: 2,
    titleHi: 'मस्तिष्क, हार्मोन, उत्सर्जन व कंकाल तंत्र',
    titleEn: 'Nervous, Endocrine, Excretory & Skeletal Systems',
    storyArc: 'न्यूरॉन-मस्तिष्क भागों से पीयूष-थायरॉइड-इंसुलिन, नेफ्रॉन और 206 हड्डियों तक',
    subBlocks: [
      { order: 1, title: 'मस्तिष्क (सेरेब्रम, सेरेबेलम, मेडुला) व न्यूरॉन तंत्र', primerSummary: 'सेरेब्रम (स्मृति व बुद्धि), हाइपोथैलेमस (भूख-प्यास-ताप नियंत्रण), सेरेबेलम (संतुलन) व मेडुला ऑब्लांगेटा (अनैच्छिक क्रियाएँ जैसे सांस, हृदय गति)।' },
      { order: 2, title: 'अंतःस्रावी ग्रंथियाँ — पीयूष, थायरॉइड, एड्रिनल व अग्न्याशय', primerSummary: 'पीयूष (मास्टर ग्रंथि), एड्रिनेलिन (लड़ो या उड़ो हार्मोन), अग्न्याशय की बीटा कोशिका से इंसुलिन (कमी से मधुमेह)।' },
      { order: 3, title: 'उत्सर्जन तंत्र (नेफ्रॉन) व कंकाल तंत्र (206 हड्डियाँ)', primerSummary: 'वृक्क की क्रियात्मक इकाई नेफ्रॉन है (मनुष्य यूरिया उत्सर्जी)। सबसे बड़ी हड्डी फीमर (जांघ) व सबसे छोटी स्टेपीज (कान); टेंडन मांसपेशी-हड्डी, लिगामेंट हड्डी-हड्डी जोड़ता है।' },
    ],
    wikiQueries: ['Human brain', 'Nephron', 'Endocrine system', 'Human skeleton'],
  },
  {
    id: 'bio_diseases_health',
    subjectId: 'biology',
    order: 6,
    roiPriority: 2,
    titleHi: 'मानव रोग, जीवाणु-विषाणु, टीके व प्रतिरक्षा',
    titleEn: 'Human Diseases, Pathogens, Vaccines & Immunity',
    storyArc: 'जीवाणु, विषाणु, प्रोटोजोआ, कवक व आनुवंशिक रोगों और उनके रोगजनकों का सटीक चार्ट',
    subBlocks: [
      { order: 1, title: 'जीवाणु (Bacteria) जनित रोग व परीक्षण/टीके', primerSummary: 'टीबी (BCG टीका), टाइफाइड (साल्मोनेला, विडाल टेस्ट), हैजा (विब्रियो कॉलेरी), टिटनेस, कुष्ठ व डिप्थीरिया जीवाणु जनित रोग हैं।' },
      { order: 2, title: 'विषाणु (Virus) जनित रोग — एड्स, पोलियो, रेबीज व डेंगू', primerSummary: 'एड्स (HIV, ELISA टेस्ट), पोलियो (साल्क/सेबिन), रेबीज (लुई पाश्चर टीका), चेचक (एडवर्ड जेनर प्रथम टीका), हेपेटाइटिस व डेंगू (एडीज मच्छर)।' },
      { order: 3, title: 'प्रोटोजोआ (मलेरिया/कालाजार), कवक व आनुवंशिक रोग', primerSummary: 'मलेरिया (प्लाज्मोडियम, मादा एनोफिलीज, सिनकोना कुनैन), कालाजार (लीशमैनिया, बालू मक्खी); हीमोफीलिया व वर्णांधता X-लिंक्ड आनुवंशिक रोग हैं।' },
    ],
    wikiQueries: ['Malaria', 'Vaccine', 'Edward Jenner', 'Louis Pasteur'],
  },

  // ================= PHYSICS & CHEM =================
  {
    id: 'phy_units_mechanics',
    subjectId: 'physics_chem',
    order: 1,
    roiPriority: 2,
    titleHi: 'SI मात्रक, गति के नियम, बल, कार्य व गुरुत्वाकर्षण',
    titleEn: 'SI Units, Motion, Newton Laws, Work & Gravitation',
    storyArc: '7 मूल मात्रकों से न्यूटन के तीनों नियम, जड़त्व, संवेग, ऊर्जा संरक्षण व पलायन वेग तक',
    subBlocks: [
      { order: 1, title: 'SI मात्रक, विमाएँ, अदिश-सदिश राशियाँ व मापक यंत्र', primerSummary: 'लंबाई(m), द्रव्यमान(kg), समय(s), विद्युत धारा(A), ताप(K), ज्योति तीव्रता(cd), पदार्थ की मात्रा(mol)। प्रकाश वर्ष दूरी का मात्रक है (समय का नहीं!)।' },
      { order: 2, title: 'न्यूटन के गति के 3 नियम, संवेग, घर्षण व उत्तोलक', primerSummary: '1st (जड़त्व), 2nd (F=ma, बल की माप), 3rd (क्रिया-प्रतिक्रिया — रॉकेट प्रणोदन)। आवेग = बल × समय।' },
      { order: 3, title: 'गुरुत्वाकर्षण (g=9.8), पलायन वेग (11.2 km/s), कार्य-ऊर्जा व दाब', primerSummary: 'द्रव्यमान हर जगह समान रहता है पर भार (W=mg) बदलता है (चाँद पर 1/6)। दाब = बल/क्षेत्रफल (पास्कल); उत्प्लावन सिद्धांत आर्किमिडीज ने दिया।' },
    ],
    wikiQueries: ['International System of Units', "Newton's laws of motion", 'Escape velocity'],
  },
  {
    id: 'phy_optics_sound_heat',
    subjectId: 'physics_chem',
    order: 2,
    roiPriority: 1,
    titleHi: 'प्रकाश, दर्पण-लेंस, नेत्र दोष, ध्वनि व ऊष्मा',
    titleEn: 'Optics, Mirrors, Lenses, Sound Waves & Heat',
    storyArc: 'अपवर्तन-TIR व अवतल/उत्तल लेंस से मायोपिया-हाइपरमेट्रोपिया, ध्वनि वेग व ऊष्मा संचरण तक',
    subBlocks: [
      { order: 1, title: 'प्रकाश का परावर्तन, अपवर्तन, पूर्ण आंतरिक परावर्तन व प्रकीर्णन', primerSummary: 'हीरे की चमक, मृगमरीचिका व ऑप्टिकल फाइबर पूर्ण आंतरिक परावर्तन (TIR) पर आधारित हैं; आकाश का नीला रंग रैले प्रकीर्णन (Scattering) के कारण है।' },
      { order: 2, title: 'अवतल-उत्तल दर्पण व लेंस, सूत्र व मानव नेत्र दोष', primerSummary: 'साइड मिरर = उत्तल दर्पण; हेडलाइट/दांत डॉक्टर = अवतल दर्पण। निकट दृष्टि (मायोपिया) ➔ अवतल लेंस; दूर दृष्टि ➔ उत्तल लेंस। 1/f = 1/v - 1/u (लेंस)।' },
      { order: 3, title: 'ध्वनि तरंगें (अनुदैर्ध्य), अल्ट्रासाउंड, ऊष्मा व तापमान स्केल', primerSummary: 'ध्वनि निर्वात में नहीं चलती (सर्वाधिक वेग ठोस/स्टील में); श्रव्य परास 20 Hz–20,000 Hz। -40° पर सेल्सियस व फारेनहाइट बराबर होते हैं।' },
    ],
    wikiQueries: ['Optics', 'Total internal reflection', 'Myopia', 'Sound'],
  },
  {
    id: 'phy_electricity_magnetism',
    subjectId: 'physics_chem',
    order: 3,
    roiPriority: 2,
    titleHi: 'विद्युत धारा, ओम का नियम, चुंबकत्व व नाभिकीय ऊर्जा',
    titleEn: 'Electricity, Circuits, Magnetism & Nuclear Physics',
    storyArc: 'V=IR और श्रेणी/समानांतर क्रम से फ्यूज, ट्रांसफार्मर, जनित्र व नाभिकीय संलयन-विखंडन तक',
    subBlocks: [
      { order: 1, title: 'आवेश, धारा, विभवांतर, ओम नियम (V=IR) व प्रतिरोध संयोजन', primerSummary: 'श्रेणी क्रम में R = R1+R2 (समान धारा), समानांतर में 1/R = 1/R1 + 1/R2 (घरेलू वायरिंग)। प्रतिरोधकता का मात्रक ओम-मीटर (Ω·m) है।' },
      { order: 2, title: 'जूल ऊष्मण, फ्यूज (टिन+सीसा), बल्ब (टंगस्टन) व विद्युत यंत्र', primerSummary: 'फ्यूज तार उच्च प्रतिरोध व निम्न गलनांक का होता है (श्रेणी क्रम में जुड़ा)। 1 kWh (यूनिट) = 3.6 × 10⁶ जूल। अमीटर श्रेणी व वोल्टमीटर समानांतर में।' },
      { order: 3, title: 'फैराडे प्रेरण, ट्रांसफार्मर, AC-DC, जनित्र व नाभिकीय भौतिकी', primerSummary: 'जनित्र यांत्रिक ऊर्जा को विद्युत ऊर्जा में (फ्लेमिंग दायां हाथ नियम) और मोटर विद्युत को यांत्रिक में (बायां हाथ) बदलती है। सूर्य में नाभिकीय संलयन होता है।' },
    ],
    wikiQueries: ["Ohm's law", 'Transformer', 'Electromagnetic induction'],
  },
  {
    id: 'chem_matter_atomic',
    subjectId: 'physics_chem',
    order: 4,
    roiPriority: 3,
    titleHi: 'पदार्थ, परमाणु संरचना, समस्थानिक व रासायनिक अभिक्रियाएँ',
    titleEn: 'Matter, Atomic Structure, Isotopes & Chemical Reactions',
    storyArc: 'ठोस-द्रव-गैस-प्लाज्मा व ऊर्ध्वपातन से इलेक्ट्रॉन-प्रोटॉन-न्यूट्रॉन और ऑक्सीकरण-अपचयन तक',
    subBlocks: [
      { order: 1, title: 'पदार्थ की अवस्थाएँ, मिश्रण, पृथक्करण (ऊर्ध्वपातन/आसवन)', primerSummary: 'कपूर, नेफ्थलीन व अमोनियम क्लोराइड सीधे ठोस से गैस (ऊर्ध्वपातन/Sublimation) बनते हैं। दूध से क्रीम अपकेंद्रण (Centrifugation) द्वारा अलग होती है।' },
      { order: 2, title: 'परमाणु मॉडल, इलेक्ट्रॉन-प्रोटॉन-न्यूट्रॉन, समस्थानिक व समभारिक', primerSummary: 'ईंट पर नाच ट्रिक: इलेक्ट्रॉन (थॉमसन), प्रोटॉन (रदरफोर्ड/गोल्डस्टीन), न्यूट्रॉन (चैडविक)। समस्थानिकों (Isotopes) का परमाणु क्रमांक समान पर द्रव्यमान संख्या भिन्न।' },
      { order: 3, title: 'रासायनिक बंधन, मोल संकल्पना (6.022×10²³) व रेडॉक्स अभिक्रिया', primerSummary: 'ऑक्सीकरण = इलेक्ट्रॉन त्याग या O2 जुड़ना; अपचयन = इलेक्ट्रॉन ग्रहण या H2 जुड़ना। लोहे पर जंग लगना ऑक्सीकरण व रासायनिक परिवर्तन है।' },
    ],
    wikiQueries: ['Atom', 'Isotope', 'Sublimation (phase transition)', 'Redox'],
  },
  {
    id: 'chem_periodic_acids_metals',
    subjectId: 'physics_chem',
    order: 5,
    roiPriority: 1,
    titleHi: 'आवर्त सारणी, अम्ल-क्षार-लवण, pH व धातु-अधातु',
    titleEn: 'Periodic Table, Acids, Bases, pH, Metals & Alloys',
    storyArc: 'मेंडेलीफ से मोसले की आधुनिक आवर्त सारणी, pH पैमाना, प्रमुख लवण व मिश्रधातुओं तक',
    subBlocks: [
      { order: 1, title: 'आवर्त सारणी — डोबेराइनर, न्यूलैंड्स, मेंडेलीफ व मोसले (18 वर्ग, 7 आवर्त)', primerSummary: 'आधुनिक आवर्त सारणी परमाणु क्रमांक पर आधारित है (हेनरी मोसले 1913)। वर्ग 17 हैलोजन (सर्वाधिक इलेक्ट्रॉन बंधुता Cl) और वर्ग 18 अक्रिय गैसें हैं।' },
      { order: 2, title: 'अम्ल, क्षार, pH स्केल (0–14), सूचक व महत्वपूर्ण लवण', primerSummary: 'सोरेनसन ने pH स्केल दिया: नींबू (सिट्रिक), सिरका (एसिटिक), इमली (टार्टरिक), चींटी (फॉर्मिक)। बेकिंग सोडा NaHCO₃, धावन सोडा Na₂CO₃·10H₂O, POP CaSO₄·[[1/2]]H₂O।' },
      { order: 3, title: 'धातु-अधातु गुण, अयस्क व महत्वपूर्ण मिश्रधातु (पीतल, कांसा, स्टेनलेस)', primerSummary: 'पारा एकमात्र द्रव धातु व ब्रोमीन एकमात्र द्रव अधातु। पीतल = Cu+Zn (पिताजी ट्रिक), कांसा = Cu+Sn, सोल्डर = Pb+Sn, स्टेनलेस स्टील = Fe+Cr+Ni+C।' },
    ],
    wikiQueries: ['Periodic table', 'PH', 'Alloy', 'Sodium bicarbonate'],
  },
  {
    id: 'chem_organic_everyday',
    subjectId: 'physics_chem',
    order: 6,
    roiPriority: 2,
    titleHi: 'कार्बन के अपरूप, हाइड्रोकार्बन, बहुलक व दैनिक रसायन',
    titleEn: 'Carbon Allotropes, Hydrocarbons, Polymers & Everyday Chemistry',
    storyArc: 'हीरा-ग्रेफाइट-फुलरीन से एल्केन-एल्कीन-एल्काइन, प्लास्टिक-बहुलक, कांच व ईंधन तक',
    subBlocks: [
      { order: 1, title: 'कार्बन के अपरूप, शृंखलन व हाइड्रोकार्बन सूत्र', primerSummary: 'हीरा (sp³, कुचालक, कठोरतम), ग्रेफाइट (sp², सुचालक, स्नेहक)। एल्केन CₙH₂ₙ₊₂, एल्कीन CₙH₂ₙ, एल्काइन CₙH₂ₙ₋₂। प्रथम संश्लेषित कार्बनिक यौगिक यूरिया (वोहलर)।' },
      { order: 2, title: 'बहुलक (PVC, बैकेलाइट, टेफ्लॉन), रबर व कांच के प्रकार', primerSummary: 'प्राकृतिक रबर आइसोप्रीन का बहुलक (सल्फर से वल्कनीकरण)। बुलेटप्रूफ कांच में पॉलीकार्बोनेट, नॉन-स्टिक बर्तन में टेफ्लॉन (PTFE) लगता है।' },
      { order: 3, title: 'दैनिक जीवन के रसायन — LPG, CNG, उर्वरक, साबुन व विस्फोटक', primerSummary: 'LPG = प्रोपेन + ब्यूटेन (गंध: एथिल मर्कैप्टन), CNG = मीथेन (~90%), गोबर गैस = मीथेन। ब्लीचिंग पाउडर CaOCl₂ व हँसाने वाली गैस N₂O।' },
    ],
    wikiQueries: ['Allotropes of carbon', 'Hydrocarbon', 'Polymer', 'Liquefied petroleum gas'],
  },

  // ================= ECONOMY & COMPUTER =================
  {
    id: 'eco_basics_gdp_planning',
    subjectId: 'economy_comp',
    order: 1,
    roiPriority: 3,
    titleHi: 'अर्थव्यवस्था, राष्ट्रीय आय (GDP/GNP), योजनाएँ व गरीबी',
    titleEn: 'GDP/GNP, Economic Sectors, Five-Year Plans & NITI Aayog',
    storyArc: 'प्राथमिक-द्वितीयक-तृतीयक क्षेत्रों से राष्ट्रीय आय गणना, पंचवर्षीय योजनाओं व NITI आयोग तक',
    subBlocks: [
      { order: 1, title: 'अर्थव्यवस्था के प्रकार, क्षेत्रक (Primary/Secondary/Tertiary) व मांग नियम', primerSummary: 'कृषि/खनन प्राथमिक, विनिर्माण द्वितीयक व बैंकिंग/IT/सेवा क्षेत्र भारत की GDP में सर्वाधिक (~54%+) योगदान देते हैं। गिफिन वस्तुओं पर मांग का नियम लागू नहीं होता।' },
      { order: 2, title: 'राष्ट्रीय आय — GDP, GNP, NNP व प्रति व्यक्ति आय', primerSummary: 'GNP = GDP + विदेश से शुद्ध आय; NNP (साधन लागत पर) = राष्ट्रीय आय। भारत में सर्वप्रथम दादाभाई नौरोजी ने ₹20 प्रति व्यक्ति आय का अनुमान लगाया।' },
      { order: 3, title: 'पंचवर्षीय योजनाएँ (1951–2017), NITI आयोग व गरीबी/बेरोजगारी', primerSummary: 'पहली योजना हेरोड-डोमर (कृषि), दूसरी महालनोबिस मॉडल (भारी उद्योग: भिलाई, राउरकेला, दुर्गापुर)। 1 जनवरी 2015 को NITI आयोग बना (अध्यक्ष: प्रधानमंत्री)।' },
    ],
    wikiQueries: ['Gross domestic product', 'NITI Aayog', 'Five-Year Plans of India'],
  },
  {
    id: 'eco_rbi_banking_budget',
    subjectId: 'economy_comp',
    order: 2,
    roiPriority: 1,
    titleHi: 'RBI, मौद्रिक नीति, बैंकिंग सुधार, GST व केंद्रीय बजट',
    titleEn: 'RBI, Monetary Policy, Banking, GST & Fiscal Budget',
    storyArc: '1935 RBI स्थापना से रेपो-CRR-SLR, बैंकों का राष्ट्रीयकरण, प्रत्यक्ष/अप्रत्यक्ष कर व GST तक',
    subBlocks: [
      { order: 1, title: 'RBI (1935/1949), मौद्रिक नीति उपकरण (रेपो, रिवर्स रेपो, CRR, SLR)', primerSummary: 'हिल्टन यंग आयोग की सिफारिश पर 1 अप्रैल 1935 को RBI बना (प्रथम गवर्नर सर ओसबोर्न स्मिथ, प्रथम भारतीय सी.डी. देशमुख)। रेपो दर बढ़ने से मुद्रास्फीति घटती है।' },
      { order: 2, title: 'बैंकिंग इतिहास, 1969 राष्ट्रीयकरण, SEBI, NABARD व भुगतान प्रणालियाँ', primerSummary: '1955 में इंपीरियल बैंक SBI बना; 19 जुलाई 1969 को 14 बैंकों का राष्ट्रीयकरण। NABARD (12 जुलाई 1982, शिवरामन समिति) व SEBI (1992 सांविधिक दर्जा)।' },
      { order: 3, title: 'बजट, राजकोषीय घाटा, प्रत्यक्ष/अप्रत्यक्ष कर व GST (1 जुलाई 2017)', primerSummary: 'प्रत्यक्ष कर = आयकर, निगम कर; अप्रत्यक्ष कर = GST (Art 279A GST परिषद, 101वां संशोधन)। राजस्व व पूंजीगत व्यय बजट के मुख्य अंग हैं।' },
    ],
    wikiQueries: ['Reserve Bank of India', 'Goods and Services Tax (India)', 'NABARD', 'SEBI'],
  },
  {
    id: 'comp_hardware_memory_os',
    subjectId: 'economy_comp',
    order: 3,
    roiPriority: 2,
    titleHi: 'कंप्यूटर पीढ़ियाँ, CPU, मेमोरी पदानुक्रम व OS',
    titleEn: 'Computer Generations, Hardware, Memory & OS',
    storyArc: 'वैक्यूम ट्यूब से AI तक 5 पीढ़ियाँ, रजिस्टर-कैश-RAM-ROM और ऑपरेटिंग सिस्टम तक',
    subBlocks: [
      { order: 1, title: 'कंप्यूटर इतिहास, 5 पीढ़ियाँ (Vacuum ➔ AI) व CPU (ALU+CU)', primerSummary: 'चार्ल्स बैबेज जनक; 1st निर्वात ट्यूब, 2nd ट्रांजिस्टर, 3rd IC चिप (सिलिकॉन), 4th माइक्रोप्रोसेसर, 5th ULSI/AI। CPU का मस्तिष्क ALU और CU से मिलकर बनता है।' },
      { order: 2, title: 'मेमोरी पदानुक्रम — रजिस्टर, कैश, RAM, ROM व बिट-बाइट इकाइयाँ', primerSummary: 'सबसे तेज: रजिस्टर > कैश > RAM (Volatile) > SSD/HDD। 4 बिट = 1 निबल, 8 बिट = 1 बाइट, 1024 KB = 1 MB। EEPROM बिजली के बिना डेटा सुरक्षित रखती है।' },
      { order: 3, title: 'इनपुट/आउटपुट उपकरण, ऑपरेटिंग सिस्टम व बाइनरी रूपांतरण', primerSummary: 'कीबोर्ड, माउस, स्कैनर, OCR, MICR इनपुट हैं; मॉनिटर, प्रिंटर, प्लॉटर आउटपुट हैं। Linux ओपन-सोर्स OS है; BIOS बूटिंग के समय POST (Power On Self Test) करता है।' },
    ],
    wikiQueries: ['Central processing unit', 'Random-access memory', 'Operating system'],
  },
  {
    id: 'comp_network_office_cyber',
    subjectId: 'economy_comp',
    order: 4,
    roiPriority: 2,
    titleHi: 'नेटवर्किंग, OSI मॉडल, MS Office शॉर्टकट व साइबर सुरक्षा',
    titleEn: 'Internet, OSI Protocols, MS Office Shortcuts & Cyber Security',
    storyArc: 'LAN-WAN-टोपोलॉजी और HTTP/TCP-IP से Ctrl/F शॉर्टकट कीज़, फिशिंग व वायरस तक',
    subBlocks: [
      { order: 1, title: 'नेटवर्क (LAN/MAN/WAN), OSI की 7 परतें व प्रोटोकॉल (HTTP/SMTP/FTP)', primerSummary: 'HTTP पोर्ट 80 (HTTPS 443), SMTP ईमेल भेजने (पोर्ट 25) व POP3/IMAP ईमेल प्राप्त करने हेतु। राउटर OSI की नेटवर्क परत (Layer 3) पर IP पते के साथ काम करता है।' },
      { order: 2, title: 'MS Word, Excel, PowerPoint सूत्र व कीबोर्ड शॉर्टकट', primerSummary: 'Ctrl+Z Undo, Ctrl+Y Redo, Ctrl+H Replace, Ctrl+K Hyperlink, F2 Rename/Edit cell, F5 Slide Show/Refresh, F7 Spell Check। Excel में सभी सूत्र = से शुरू होते हैं।' },
      { order: 3, title: 'साइबर सुरक्षा — मैलवेयर, ट्रोजन, रैंसमवेयर, फिशिंग व फ़ायरवॉल', primerSummary: 'ट्रोजन हॉर्स उपयोगी सॉफ्टवेयर का रूप धरकर छिपता है; फिशिंग नकली ईमेल/लिंक से पासवर्ड चुराता है; फ़ायरवॉल अनधिकृत नेटवर्क ट्रैफिक रोकता है।' },
    ],
    wikiQueries: ['OSI model', 'Computer network', 'Phishing', 'HTTP'],
  },

  // ================= STATIC GK =================
  {
    id: 'stat_dance_music_fest',
    subjectId: 'static_gk',
    order: 1,
    roiPriority: 1,
    titleHi: 'शास्त्रीय नृत्य, लोक नृत्य, वाद्ययंत्र, घराने व पर्व',
    titleEn: 'Classical & Folk Dances, Instruments, Gharanas & Festivals',
    storyArc: 'संगीत नाटक अकादमी के 8 शास्त्रीय नृत्यों से राज्यवार लोक नृत्य, वादक व मेले-त्योहारों तक',
    subBlocks: [
      { order: 1, title: '8 शास्त्रीय नृत्य व उनके प्रमुख कलाकार (भरतनाट्यम से सत्रिया)', primerSummary: 'भरतनाट्यम (TN-यामिनी/रुक्मिणी), कथक (UP-बिरजू महाराज), कथकली व मोहिनीअट्टम (केरल), कुचिपुड़ी (AP), ओडिसी (केलुचरण महापात्र), मणिपुरी, सत्रिया (असम-शंकरदेव)।' },
      { order: 2, title: 'प्रमुख वाद्ययंत्र, प्रसिद्ध वादक व हिंदुस्तानी-कर्नाटक संगीत घराने', primerSummary: 'संतूर (पं. शिवकुमार शर्मा), शहनाई (बिस्मिल्लाह खान), सितार (रविशंकर), तबला (जाकिर हुसैन/अल्ला रक्खा), बांसुरी (हरिप्रसाद चौरसिया), सरोद (अमजद अली खान)।' },
      { order: 3, title: 'राज्यवार लोक नृत्य, जनजातीय पर्व, मेले व चित्रकला', primerSummary: 'बिहू (असम), गरबा/डांडिया (गुजरात), घूमर/कालबेलिया (राजस्थान), लावणी (महाराष्ट्र), यक्षगान (कर्नाटक), हॉर्नबिल (नागालैंड), लोसर (लद्दाख), पोंगल (TN), ओणम (केरल)।' },
    ],
    wikiQueries: ['Indian classical dance', 'Bharatanatyam', 'Bismillah Khan', 'Hornbill Festival'],
  },
  {
    id: 'stat_awards_books_sports',
    subjectId: 'static_gk',
    order: 2,
    roiPriority: 1,
    titleHi: 'पुरस्कार (भारत रत्न/नोबेल), पुस्तकें-लेखक व खेल शब्दावली',
    titleEn: 'National/Global Awards, Famous Books & Sports Terms',
    storyArc: 'भारत रत्न-पद्म-ज्ञानपीठ-नोबेल से ऐतिहासिक-आधुनिक पुस्तकों व खेल कप-शब्दावली तक',
    subBlocks: [
      { order: 1, title: 'भारत रत्न, पद्म, ज्ञानपीठ, साहित्य अकादमी, नोबेल व बुकर पुरस्कार', primerSummary: 'भारत रत्न 1954 में शुरू (सर्वप्रथम सी. राजगोपालाचारी, एस. राधाकृष्णन, सी.वी. रमन)। नोबेल 1901 में शुरू (प्रथम भारतीय रवींद्रनाथ टैगोर 1913 गीतांजलि)।' },
      { order: 2, title: 'प्रसिद्ध प्राचीन व आधुनिक पुस्तकें एवं आत्मकथाएँ', primerSummary: 'अर्थशास्त्र (कौटिल्य), इंडिका (मेगस्थनीज), राजतरंगिणी (कल्हण), सत्य के साथ मेरे प्रयोग (गांधीजी), विंग्स ऑफ फायर (APJ अब्दुल कलाम), प्लेइंग इट माय वे (सचिन)।' },
      { order: 3, title: 'प्रमुख खेल ट्रॉफी, खिलाड़ियों की संख्या, शब्दावली व स्टेडियम', primerSummary: 'संतोष/डूरंड कप (फुटबॉल), थॉमस/उबेर (बैडमिंटन), रंगास्वामी/अजलान शाह (हॉकी), रणजी/ईरानी (क्रिकेट)। खो-खो/बेसबॉल 9, वॉलीबॉल 6, बास्केटबॉल 5 खिलाड़ी।' },
    ],
    wikiQueries: ['Bharat Ratna', 'Nobel Prize', 'Gitanjali', 'Durand Cup'],
  },
  {
    id: 'stat_orgs_unesco_monuments',
    subjectId: 'static_gk',
    order: 3,
    roiPriority: 2,
    titleHi: 'अंतरराष्ट्रीय संगठन, UNESCO स्थल, मंदिर व स्मारक',
    titleEn: 'UN & Global Orgs, UNESCO World Heritage & Monuments',
    storyArc: 'UN, WHO, IMF-WB मुख्यालयों से भारत के 43+ UNESCO स्थलों, किलों व स्मारकों तक',
    subBlocks: [
      { order: 1, title: 'संयुक्त राष्ट्र (UN 1945), मुख्यालय व प्रमुख अंतरराष्ट्रीय संगठन', primerSummary: 'UN (24 अक्तूबर 1945, न्यूयॉर्क), ICJ (द हेग), WHO/WTO/ILO (जिनेवा), UNESCO (पेरिस), UNICEF (न्यूयॉर्क), IMF/World Bank (वाशिंगटन DC), BRICS/ASEAN।' },
      { order: 2, title: 'भारत के UNESCO विश्व धरोहर स्थल व प्रमुख मंदिर/स्मारक', primerSummary: '1983 में सर्वप्रथम अजंता, एलोरा, आगरा किला व ताजमहल जुड़े। हाल के स्थल: धोलावीरा, रामप्पा मंदिर, शांतिनिकेतन, होयसला मंदिर, मोइदाम (असम)।' },
      { order: 3, title: 'वैज्ञानिक अनुसंधान संस्थान व प्रमुख परमाणु/तापीय ऊर्जा केंद्र', primerSummary: 'ISRO (बेंगलुरु), BARC (ट्रॉम्बे/मुंबई), DRDO (नई दिल्ली), नीरी (नागपुर), चावल संस्थान (कटक), आलू (शिमला), डेयरी (करनाल), गन्ना (लखनऊ)।' },
    ],
    wikiQueries: ['United Nations', 'World Health Organization', 'List of World Heritage Sites in India'],
  },
  {
    id: 'stat_days_first_misc',
    subjectId: 'static_gk',
    order: 4,
    roiPriority: 3,
    titleHi: 'महत्वपूर्ण दिवस, प्रथम भारतीय, जनगणना व राजधानी-मुद्रा',
    titleEn: 'Important Days, First in India, Census 2011 & Capitals',
    storyArc: '2011 की जनगणना (लगातार पूछे जाने वाले आँकड़े) से महत्वपूर्ण दिवस, राजधानियाँ व आविष्कार तक',
    subBlocks: [
      { order: 1, title: 'जनगणना 2011 — साक्षरता, लिंगानुपात, घनत्व व राज्य आंकड़े', primerSummary: '2011 (15वीं जनगणना, सी. चंद्रमौली): कुल साक्षरता 74.04% (केरल 94% सर्वोच्च, बिहार न्यूनतम), लिंगानुपात 943 (केरल 1084, हरियाणा 879), घनत्व 382 (बिहार 1106)।' },
      { order: 2, title: 'राष्ट्रीय-अंतरराष्ट्रीय दिवस व प्रसिद्ध आविष्कार/खोजकर्ता', primerSummary: '9 जनवरी प्रवासी भारतीय, 12 जन युवा, 28 फर विज्ञान, 22 मार्च जल, 22 अप्रैल पृथ्वी, 5 जून पर्यावरण, 21 जून योग, 16 सित ओजोन, 26 नव संविधान दिवस।' },
      { order: 3, title: 'प्रथम पुरुष/महिला, उपनाम, देश-राजधानी-मुद्रा व समाधि स्थल', primerSummary: 'राजघाट (गांधी), शांतिवन (नेहरू), विजयघाट (शास्त्री), शक्तिस्थल (इंदिरा), समता स्थल (जगजीवन राम), महाप्रयाण (राजेंद्र प्रसाद)।' },
    ],
    wikiQueries: ['2011 census of India', 'International Day of Yoga', 'World Environment Day'],
  },

  // ================= CURRENT AFFAIRS =================
  {
    id: 'ca_schemes_polity_econ',
    subjectId: 'current_affairs',
    order: 1,
    roiPriority: 2,
    titleHi: 'प्रमुख योजनाएं, बजट 2024–26, सूचकांक व आर्थिक समसामयिकी',
    titleEn: 'Govt Schemes, Union Budget, Indices & Global Reports',
    storyArc: 'पीएम सूर्य घर, विश्वकर्मा व लखपति दीदी से भारत की रैंकिंग व नीतिगत सुधारों तक',
    subBlocks: [
      { order: 1, title: 'केंद्र व राज्य सरकार की प्रमुख कल्याणकारी योजनाएँ', primerSummary: 'पीएम-सूर्य घर मुफ्त बिजली, पीएम विश्वकर्मा (2023), पीएम जनमन, नमो ड्रोन दीदी, आयुष्मान वय वंदना (70+ वर्ष), पीएम विद्यालक्ष्मी व स्वच्छ भारत मिशन।' },
      { order: 2, title: 'प्रमुख वैश्विक सूचकांक (HDI, GII, प्रेस, शांति, ग्लोबल हंगर)', primerSummary: 'वैश्विक सूचकांकों में भारत की रैंक, शीर्ष देश व जारीकर्ता संस्था (UNDP, WEF, WIPO, RSF) हर शिफ्ट में सीधे पूछे जाते हैं।' },
      { order: 3, title: 'आर्थिक बजट घोषणाएँ, डिजिटल इंडिया (UPI) व प्रमुख समितियाँ', primerSummary: 'केंद्रीय बजट 2024–25 व 2025–26 के स्तंभ, MSP, कर स्लैब, 16वें वित्त आयोग (अरविंद पनगढ़िया) व UPI के अंतरराष्ट्रीय विस्तार।' },
    ],
    wikiQueries: ['Unified Payments Interface', 'Human Development Index', 'PM Vishwakarma Yojana'],
  },
  {
    id: 'ca_appointments_awards',
    subjectId: 'current_affairs',
    order: 2,
    roiPriority: 2,
    titleHi: 'प्रमुख नियुक्तियाँ, राष्ट्रीय-अंतरराष्ट्रीय पुरस्कार व सम्मेलन',
    titleEn: 'Key Appointments, Recent Awards & Summits 2024–26',
    storyArc: 'संवैधानिक प्रमुख, CJI, RBI-ECI-ISRO प्रमुख से पद्म, दादासाहब फाल्के, बुकर व G20-BRICS तक',
    subBlocks: [
      { order: 1, title: 'प्रमुख संवैधानिक व संस्थागत नियुक्तियाँ (भारत व विश्व)', primerSummary: 'CJI, मुख्य चुनाव आयुक्त, RBI गवर्नर, SEBI अध्यक्ष, CDS/सेना प्रमुख, CAG, UPSC व अंतर्राष्ट्रीय संस्थाओं के नवीनतम प्रमुख।' },
      { order: 2, title: 'नवीनतम पुरस्कार — भारत रत्न, पद्म, नोबेल, ऑस्कर व साहित्य', primerSummary: 'पद्म विभूषण/भूषण विजेता, नोबेल पुरस्कार विजेता, ज्ञानपीठ/साहित्य अकादमी व राष्ट्रीय फिल्म पुरस्कार।' },
      { order: 3, title: 'शिखर सम्मेलन — BRICS, G20, G7, COP व अंतर्राष्ट्रीय समझौते', primerSummary: 'G20 (ब्राजील/दक्षिण अफ्रीका), BRICS विस्तार, COP29 बाकू व विश्व हिंदी/प्रवासी सम्मेलन।' },
    ],
    wikiQueries: ['Padma Awards', 'BRICS', 'G20'],
  },
  {
    id: 'ca_science_space_defence',
    subjectId: 'current_affairs',
    order: 3,
    roiPriority: 2,
    titleHi: 'ISRO अंतरिक्ष मिशन, रक्षा अभ्यास, DRDO व विज्ञान तकनीक',
    titleEn: 'ISRO Missions, Defence Exercises, DRDO & Tech',
    storyArc: 'चंद्रयान-3, आदित्य-L1, गगनयान व SpaDeX से युद्धाभ्यास, मिसाइलों व AI-सुपरकंप्यूटिंग तक',
    subBlocks: [
      { order: 1, title: 'ISRO मिशन — चंद्रयान-3, आदित्य-L1, XPoSat, SpaDeX व गगनयान', primerSummary: '23 अगस्त 2023 चंद्रयान-3 दक्षिणी ध्रुव (शिव शक्ति बिंदु, राष्ट्रीय अंतरिक्ष दिवस), आदित्य-L1 (L1 बिंदु पर), NISAR (NASA+ISRO) व PSLV/LVM3 रॉकेट।' },
      { order: 2, title: 'संयुक्त सैन्य अभ्यास, DRDO मिसाइलें व नौसैनिक पोत', primerSummary: 'युद्ध अभ्यास/वज्र प्रहार (USA), सूर्य किरण (नेपाल), संप्रिति (बांग्लादेश), मालाबार (QUAD), गरुड़/वरुण/शक्ति (फ्रांस), धर्म गार्जियन (जापान)।' },
      { order: 3, title: 'सुपरकंप्यूटर (ऐरावत), AI पोर्टल, जैव-प्रौद्योगिकी व पर्यावरण पहल', primerSummary: 'PARAM व ऐरावत सुपरकंप्यूटर, भारतजेन/Bhashini AI, हरित हाइड्रोजन मिशन व नए रामसर/टाइगर रिजर्व अपडेट।' },
    ],
    wikiQueries: ['Chandrayaan-3', 'Aditya-L1', 'ISRO', 'Exercise Malabar'],
  },
  {
    id: 'ca_sports_events',
    subjectId: 'current_affairs',
    order: 4,
    roiPriority: 2,
    titleHi: 'खेल करंट अफेयर्स — ओलंपिक, क्रिकेट, शतरंज व ग्रैंड स्लैम',
    titleEn: 'Sports Current Affairs 2024–26: Olympics, Cricket & Chess',
    storyArc: 'पेरिस ओलंपिक व पैरालंपिक 2024 से T20/चैंपियंस ट्रॉफी, डी. गुकेश व प्रमुख खेल रिकॉर्ड तक',
    subBlocks: [
      { order: 1, title: 'पेरिस ओलंपिक & पैरालंपिक 2024, एशियाई खेल व राष्ट्रमंडल', primerSummary: 'पेरिस 2024 में भारत ने 6 पदक (नीरज चोपड़ा रजत; मनु भाकर 2 कांस्य, स्वप्निल कुसाले, अमन सहरावत, हॉकी) व पैरालंपिक में रिकॉर्ड 29 पदक जीते।' },
      { order: 2, title: 'क्रिकेट (ICC T20 WC, चैंपियंस ट्रॉफी, WPL/IPL) व हॉकी', primerSummary: 'भारत ने 2024 T20 विश्व कप (दक्षिण अफ्रीका को हराकर) और 2025 चैंपियंस ट्रॉफी जीती; महिला व पुरुष हॉकी/क्रिकेट उपलब्धियाँ।' },
      { order: 3, title: 'शतरंज (डी. गुकेश), बैडमिंटन, टेनिस ग्रैंड स्लैम व खेल रत्न', primerSummary: 'डी. गुकेश सबसे कम उम्र (18 वर्ष) के विश्व शतरंज चैंपियन बने; मेजर ध्यानचंद खेल रत्न व अर्जुन पुरस्कार विजेता।' },
    ],
    wikiQueries: ['India at the 2024 Summer Olympics', 'Gukesh Dommaraju', '2024 ICC Men\'s T20 World Cup'],
  },
];

// =========================================================================
// Interactive Visual Hotspot Diagrams (12 crisp domain templates mapped across chapters)
// =========================================================================
export const DIAGRAMS: Record<string, VisualDiagramSpec> = {
  indus_sites: {
    id: 'indus_sites',
    title: 'सिंधु घाटी सभ्यता — प्रमुख स्थल एवं खोज मानचित्र',
    subtitle: 'प्रत्येक क्रमांकित पिन पर क्लिक करके नदी, खोजकर्ता व प्रमुख अवशेष जानें',
    svgTemplate: 'indus_sites',
    pins: [
      { id: 'ind1', num: 1, x: 34, y: 30, label: 'हड़प्पा (रावी नदी, 1921)', fact: 'दयाराम साहनी द्वारा खोजा गया प्रथम स्थल; 6-6 की दो पंक्तियों में अन्नागार, आर-37 कब्रिस्तान व कांस्य इक्का गाड़ी।' },
      { id: 'ind2', num: 2, x: 22, y: 54, label: 'मोहनजोदड़ो (सिंधु नदी, 1922)', fact: 'राखालदास बनर्जी द्वारा खोजा गया; विशाल स्नानागार, कांस्य नर्तकी मूर्ति, पशुपति मुहर व "मृतकों का टीला"।' },
      { id: 'ind3', num: 3, x: 46, y: 42, label: 'कालीबंगा (घग्गर नदी, राजस्थान)', fact: 'जूते हुए खेत के साक्ष्य, अग्निवेदिकाएँ, काली चूड़ियाँ व कच्ची ईंटों का उपयोग।' },
      { id: 'ind4', num: 4, x: 36, y: 74, label: 'लोथल (भोगवा नदी, गुजरात)', fact: 'एस.आर. राव द्वारा खोजा गया हड़प्पा कालीन प्रमुख बंदरगाह (गोदीबाड़ा/Dockyard), चावल की भूसी व शतरंज बोर्ड।' },
      { id: 'ind5', num: 5, x: 26, y: 69, label: 'धोलावीरा (कच्छ, गुजरात — UNESCO)', fact: 'भारत का 40वाँ UNESCO स्थल; अद्वितीय त्रिस्तरीय नगर योजना व उन्नत जल प्रबंधन (जलाशय)।' },
      { id: 'ind6', num: 6, x: 56, y: 34, label: 'राखीगढ़ी (हरियाणा — घग्गर)', fact: 'भारत में स्थित सिंधु घाटी सभ्यता का सबसे बड़ा स्थल।' },
    ],
  },
  freedom_timeline: {
    id: 'freedom_timeline',
    title: 'भारतीय स्वतंत्रता संग्राम — 1885 से 1947 क्रोनोलॉजी पट्टी',
    subtitle: 'अहम वर्ष पर क्लिक कर घटना व नेतृत्व देखें',
    svgTemplate: 'freedom_timeline',
    pins: [
      { id: 'fr1', num: 1, x: 12, y: 44, label: '1885–1907: कांग्रेस, बंग-भंग व सूरत फूट', fact: '1885 मुंबई (W.C. बनर्जी), 1905 बंगाल विभाजन (लॉर्ड कर्जन), स्वदेशी आंदोलन, 1907 सूरत में नरम-गरम दल विभाजन।' },
      { id: 'fr2', num: 2, x: 29, y: 58, label: '1916–1919: लखनऊ, चंपारण व जलियांवाला', fact: '1916 लखनऊ समझौता, 1917 चंपारण (प्रथम सत्याग्रह), 13 अप्रैल 1919 जलियांवाला बाग व रौलेट एक्ट।' },
      { id: 'fr3', num: 3, x: 46, y: 42, label: '1920–1928: असहयोग, काकोरी व साइमन', fact: '1920 असहयोग (चौरी-चौरा 1922 से स्थगित), 1924 बेलगाम (गांधीजी अध्यक्ष), 1928 साइमन गो बैक व बारदोली सत्याग्रह।' },
      { id: 'fr4', num: 4, x: 63, y: 58, label: '1929–1932: लाहौर, दांडी व पूना पैक्ट', fact: '1929 लाहौर (पूर्ण स्वराज), 12 मार्च–6 अप्रैल 1930 दांडी मार्च (सविनय अवज्ञा), 1931 गांधी-इर्विन व 1932 पूना पैक्ट।' },
      { id: 'fr5', num: 5, x: 79, y: 42, label: '1942: भारत छोड़ो (करो या मरो)', fact: '8 अगस्त 1942 ग्वालिया टैंक मुंबई से भारत छोड़ो प्रस्ताव; अरुणा आसफ अली व उषा मेहता (भूमिगत रेडियो)।' },
      { id: 'fr6', num: 6, x: 92, y: 56, label: '1943–1947: INA, कैबिनेट मिशन व आज़ादी', fact: '1943 आज़ाद हिंद सरकार (सिंगापुर), 1946 कैबिनेट मिशन, 3 जून 1947 माउंटबेटन योजना व 15 अगस्त 1947 स्वतंत्रता।' },
    ],
  },
  rights_matrix: {
    id: 'rights_matrix',
    title: 'मौलिक अधिकार (भाग-3, अनुच्छेद 12–35) व 5 रिट चक्र',
    subtitle: '6 मौलिक अधिकारों और अनुच्छेद 32 की 5 रिटों का विज़ुअल मानचित्र',
    svgTemplate: 'rights_matrix',
    pins: [
      { id: 'rt1', num: 1, x: 20, y: 28, label: 'समानता का अधिकार (Art 14–18)', fact: '14 विधि समक्ष समता, 15 भेदभाव निषेध, 16 अवसर समता, 17 अस्पृश्यता अंत, 18 उपाधियों का अंत।' },
      { id: 'rt2', num: 2, x: 50, y: 28, label: 'स्वतंत्रता का अधिकार (Art 19–22)', fact: '19 में 6 स्वतंत्रताएँ (वाक्-अभिव्यक्ति), 20 दोषसिद्धि संरक्षण, 21 प्राण/दैहिक स्वतंत्रता, 21A शिक्षा (6–14 वर्ष, 86वाँ संशोधन)।' },
      { id: 'rt3', num: 3, x: 80, y: 28, label: 'शोषण & धर्म (Art 23–28)', fact: '23 मानव दुर्व्यापार व बलात् श्रम निषेध, 24 बाल श्रम (<14 वर्ष), 25 अंतःकरण व धर्म प्रचार स्वतंत्रता।' },
      { id: 'rt4', num: 4, x: 24, y: 72, label: 'संस्कृति & शिक्षा (Art 29–30)', fact: 'अल्पसंख्यकों के हितों का संरक्षण (29) तथा शैक्षणिक संस्थानों की स्थापना व प्रशासन का अधिकार (30)।' },
      { id: 'rt5', num: 5, x: 52, y: 72, label: 'संवैधानिक उपचार (Art 32 — 5 रिट)', fact: 'सुप्रीम कोर्ट Art 32 व हाई कोर्ट Art 226 के तहत बंदी प्रत्यक्षीकरण, परमादेश, प्रतिषेध, उत्प्रेषण व अधिकार पृच्छा रिट जारी करते हैं।' },
      { id: 'rt6', num: 6, x: 80, y: 72, label: '44वाँ संशोधन (संपत्ति अधिकार)', fact: 'मूल संविधान में 7 अधिकार थे; 44वें संशोधन (1978) द्वारा संपत्ति अधिकार को Art 31 से हटाकर Art 300A (विधिक अधिकार) बनाया गया।' },
    ],
  },
  parliament: {
    id: 'parliament',
    title: 'भारतीय संसद व विधायी शक्ति संरचना (Art 79–123)',
    subtitle: 'राष्ट्रपति, राज्यसभा व लोकसभा के अनुच्छेद और शक्ति-तुलना',
    svgTemplate: 'parliament',
    pins: [
      { id: 'pr1', num: 1, x: 50, y: 22, label: 'राष्ट्रपति (Art 52, 79, 111, 123)', fact: 'संसद का अभिन्न अंग; विधेयक पर हस्ताक्षर/वीटो (Art 111), संयुक्त बैठक आहूत (Art 108) व अध्यादेश (Art 123)।' },
      { id: 'pr2', num: 2, x: 24, y: 58, label: 'राज्यसभा — उच्च सदन (Art 80)', fact: 'अधिकतम 250 सदस्य (12 राष्ट्रपति द्वारा मनोनीत), न्यूनतम आयु 30 वर्ष, स्थायी सदन (1/3 सदस्य हर 2 वर्ष में सेवानिवृत्त)। उपराष्ट्रपति पदेन सभापति।' },
      { id: 'pr3', num: 3, x: 76, y: 58, label: 'लोकसभा — निम्न सदन (Art 81)', fact: 'अधिकतम 550 (वर्तमान 543), न्यूनतम आयु 25 वर्ष, कार्यकाल 5 वर्ष। धन विधेयक (Art 110) केवल यहीं प्रस्तुत व मंत्रिपरिषद यहीं उत्तरदायी।' },
      { id: 'pr4', num: 4, x: 50, y: 80, label: 'संसदीय समितियाँ व गणपूर्ति (Quorum)', fact: 'किसी भी सदन की बैठक के लिए कुल सदस्य संख्या का 1/10 (10%) गणपूर्ति आवश्यक (Art 100)। लोक लेखा समिति में 22 सदस्य होते हैं।' },
    ],
  },
  india_rivers: {
    id: 'india_rivers',
    title: 'भारत का प्रमुख अपवाह तंत्र — हिमालयी बनाम प्रायद्वीपीय नदियाँ',
    subtitle: 'प्रमुख नदियों, उद्गम स्थलों और डेल्टा/एश्चुअरी प्रवाह पर क्लिक करें',
    svgTemplate: 'india_rivers',
    pins: [
      { id: 'rv1', num: 1, x: 24, y: 22, label: 'सिंधु नदी तंत्र (मानसरोवर झील)', fact: 'झेलम, चिनाब (सबसे बड़ी सहायक), रावी, ब्यास व सतलज (राकसताल) सिंधु की पंचनद सहायक नदियाँ हैं; सिंधु जल समझौता 1960।' },
      { id: 'rv2', num: 2, x: 48, y: 32, label: 'गंगा तंत्र (गोमुख / देवप्रयाग)', fact: 'भागीरथी + अलकनंदा = गंगा (देवप्रयाग), भारत की सबसे लंबी नदी (2525 किमी); यमुना प्रयागराज में व सोन दाहिने किनारे से मिलती है।' },
      { id: 'rv3', num: 3, x: 78, y: 28, label: 'ब्रह्मपुत्र (सांगपो -> दिहांग -> जमुना)', fact: 'चेमायुंगडुंग ग्लेशियर से निकलकर नामचा बरवा से भारत में प्रवेश; माजुली (असम) विश्व का सबसे बड़ा नदी द्वीप इसी में है।' },
      { id: 'rv4', num: 4, x: 35, y: 56, label: 'नर्मदा व ताप्ती (भ्रंश घाटी ➔ अरब सागर)', fact: 'नर्मदा (अमरकंटक) और ताप्ती (बैतूल) पश्चिम दिशा में बहकर डेल्टा के बजाय एश्चुअरी (ज्वारनदमुख) बनाती हैं।' },
      { id: 'rv5', num: 5, x: 54, y: 66, label: 'गोदावरी (त्र्यंबकेश्वर — दक्षिण गंगा)', fact: 'प्रायद्वीपीय भारत की सबसे लंबी नदी (1465 किमी); पेनगंगा, वेनगंगा, प्राणहिता व इंद्रावती सहायक नदियाँ।' },
      { id: 'rv6', num: 6, x: 47, y: 83, label: 'कृष्णा व कावेरी तंत्र (डेल्टा)', fact: 'कृष्णा (महाबलेश्वर; नागार्जुन सागर बांध), कावेरी (ब्रह्मगिरि पहाड़ी; शिवसमुद्रम प्रपात व वर्षभर जल युक्त दक्षिण भारतीय नदी)।' },
    ],
  },
  atmosphere: {
    id: 'atmosphere',
    title: 'वायुमंडल की 5 परतें व गैस संघटन (78% N₂, 21% O₂)',
    subtitle: 'क्षोभमंडल से बहिर्मंडल तक प्रत्येक परत की ऊँचाई व मुख्य घटना देखें',
    svgTemplate: 'atmosphere',
    pins: [
      { id: 'at1', num: 1, x: 50, y: 83, label: 'क्षोभमंडल (Troposphere: 0–18 किमी)', fact: 'सभी मौसमी घटनाएँ (बादल, वर्षा, आंधी, बिजली) यहीं होती हैं; प्रति 165 मीटर ऊँचाई पर तापमान 1°C (6.5°C/km) घटता है।' },
      { id: 'at2', num: 2, x: 50, y: 65, label: 'समतापमंडल (Stratosphere: 18–50 किमी)', fact: 'ओजोन परत (O₃, ~20–35 किमी) पराबैंगनी (UV) किरणें रोकती है; मौसम शांत रहने से जेट विमान यहीं उड़ते हैं।' },
      { id: 'at3', num: 3, x: 50, y: 48, label: 'मध्यमंडल (Mesosphere: 50–80 किमी)', fact: 'सबसे ठंडी परत (-90°C तक); अंतरिक्ष से आने वाले उल्कापिंड इसी परत में जलकर नष्ट होते हैं।' },
      { id: 'at4', num: 4, x: 50, y: 31, label: 'आयनमंडल (Ionosphere: 80–640 किमी)', fact: 'विद्युत आवेशित कणों के कारण रेडियो तरंगें पृथ्वी पर परावर्तित होती हैं; ऑरोरा (ध्रुवीय ज्योति) भी यहीं दिखती है।' },
      { id: 'at5', num: 5, x: 50, y: 14, label: 'बहिर्मंडल (Exosphere: 640+ किमी)', fact: 'हाइड्रोजन व हीलियम जैसी हल्की गैसों की प्रधानता; भू-स्थिर (36,000 किमी) व कृत्रिम उपग्रह कक्ष।' },
    ],
  },
  solar_system: {
    id: 'solar_system',
    title: 'सौरमंडल (Solar System) — आंतरिक बनाम बाह्य ग्रह क्रम',
    subtitle: 'सूर्य से दूरी के क्रम (बुध ➔ वरुण) व आकार-उपग्रह तथ्य देखें',
    svgTemplate: 'solar_system',
    pins: [
      { id: 'sl1', num: 1, x: 16, y: 50, label: 'सूर्य (नाभिकीय संलयन — 71% H, 26.5% He)', fact: 'सूर्य का प्रकाश पृथ्वी तक 8 मिनट 16–20 सेकंड में पहुँचता है; बाहरी सतह प्रकाशमंडल (Photosphere ~6000°C)।' },
      { id: 'sl2', num: 2, x: 34, y: 46, label: 'बुध व शुक्र (कोई उपग्रह नहीं!)', fact: 'बुध सबसे छोटा व 88 दिन में परिक्रमा; शुक्र सबसे गर्म व चमकीला ग्रह ("सांझ का तारा", "पृथ्वी की जुड़वां बहन"), पूर्व से पश्चिम घूमता है।' },
      { id: 'sl3', num: 3, x: 51, y: 54, label: 'पृथ्वी व मंगल (आंतरिक/पार्थिव ग्रह)', fact: 'मंगल (लाल ग्रह आयरन ऑक्साइड के कारण; फोबोस व डीमोस दो उपग्रह, निक्स ओलंपिया पर्वत)। मंगल-बृहस्पति बीच क्षुद्रग्रह पट्टी।' },
      { id: 'sl4', num: 4, x: 70, y: 45, label: 'बृहस्पति व शनि (गैस दानव व वलय)', fact: 'बृहस्पति सबसे बड़ा ग्रह (गैनीमीड सबसे बड़ा उपग्रह); शनि के चारों ओर 7 वलय हैं व टाइटन प्रमुख उपग्रह (सर्वाधिक उपग्रह शनि के)।' },
      { id: 'sl5', num: 5, x: 87, y: 54, label: 'अरुण (Uranus) व वरुण (Neptune)', fact: 'अरुण "लेटा हुआ ग्रह" (98° झुकाव, पूर्व से पश्चिम घूर्णन); वरुण सूर्य से सबसे दूर व सबसे ठंडा ग्रह (165 वर्ष में परिक्रमा)।' },
    ],
  },
  cell: {
    id: 'cell',
    title: 'कोशिका एवं प्रमुख कोशिकांग (Cell & Organelles Anatomy)',
    subtitle: 'प्रत्येक कोशिकांग पर क्लिक करके खोजकर्ता व मुख्य कार्य जानें',
    svgTemplate: 'cell',
    pins: [
      { id: 'cl1', num: 1, x: 50, y: 46, label: 'केंद्रक (Nucleus — रॉबर्ट ब्राउन 1831)', fact: 'कोशिका का नियंत्रण केंद्र; इसमें DNA, क्रोमैटिन व केंद्रिका (राइबोसोम संश्लेषण) पाए जाते हैं।' },
      { id: 'cl2', num: 2, x: 26, y: 36, label: 'माइटोकॉन्ड्रिया (कोशिका का पावरहाउस)', fact: 'अल्टमैन/बेंडा द्वारा नामित; क्रेब्स चक्र व ऑक्सीश्वसन द्वारा ATP के रूप में ऊर्जा निर्माण। इसमें स्वयं का DNA होता है।' },
      { id: 'cl3', num: 3, x: 72, y: 34, label: 'राइबोसोम (प्रोटीन की फैक्ट्री — पैलाडे)', fact: 'झिल्ली-रहित कोशिकांग (70S प्रोकैरियोटिक, 80S यूकैरियोटिक); mRNA से प्रोटीन (अमीनो अम्ल शृंखला) संश्लेषण करता है।' },
      { id: 'cl4', num: 4, x: 28, y: 68, label: 'लाइसोसोम (आत्मघाती थैली — डी डुवे)', fact: 'जल-अपघटक (Hydrolytic) एंजाइमों से भरी थैली जो मृत या क्षतिग्रस्त कोशिकांगों को पचा जाती है।' },
      { id: 'cl5', num: 5, x: 71, y: 67, label: 'गॉल्जीकाय व हरितलवक (केवल पादप)', fact: 'गॉल्जीकाय (कोशिका का ट्रैफिक पुलिस / पैकेजिंग), जबकि पादपों में सेलुलोज की भित्ति व हरितलवक (क्लोरोफिल + Mg) होते हैं।' },
    ],
  },
  heart: {
    id: 'heart',
    title: 'मानव हृदय (4-कक्षीय हृदय) व दोहरा रक्त परिसंचरण',
    subtitle: 'दायाँ/बायाँ अलिंद-निलय, महाधमनी और कपाटों के कार्य देखें',
    svgTemplate: 'heart',
    pins: [
      { id: 'ht1', num: 1, x: 34, y: 32, label: 'दायाँ अलिंद (Right Atrium) + SA नोड', fact: 'महाशिरा (Vena Cava) से पूरे शरीर का अशुद्ध (CO₂ युक्त) रक्त ग्रहण करता है। SA नोड (प्राकृतिक पेसमेकर) यहीं स्थित है।' },
      { id: 'ht2', num: 2, x: 35, y: 66, label: 'दायाँ निलय ➔ फुफ्फुस धमनी (अपवाद!)', fact: 'त्रिवलनी कपाट से रक्त लेकर फुफ्फुस धमनी द्वारा फेफड़ों में शुद्ध होने भेजता है (एकमात्र धमनी जो अशुद्ध रक्त ले जाती है)।' },
      { id: 'ht3', num: 3, x: 66, y: 33, label: 'बायाँ अलिंद ➔ फुफ्फुस शिरा (अपवाद!)', fact: 'फेफड़ों से शुद्ध (O₂ युक्त) रक्त फुफ्फुस शिरा द्वारा यहाँ आता है (एकमात्र शिरा जिसमें शुद्ध रक्त बहता है)।' },
      { id: 'ht4', num: 4, x: 65, y: 68, label: 'बायाँ निलय ➔ महाधमनी (Aorta)', fact: 'हृदय का सबसे मोटा व मजबूत कक्ष; द्विवलनी (Mitral) कपाट से रक्त पाकर महाधमनी द्वारा पूरे शरीर में पंप करता है (सामान्य BP 120/80 mmHg)।' },
    ],
  },
  brain: {
    id: 'brain',
    title: 'मानव मस्तिष्क (Brain Anatomy) व प्रमुख अंतःस्रावी केंद्र',
    subtitle: 'अग्र, मध्य व पश्च मस्तिष्क के भागों और पीयूष ग्रंथि के कार्य देखें',
    svgTemplate: 'brain',
    pins: [
      { id: 'br1', num: 1, x: 46, y: 26, label: 'प्रमस्तिष्क (Cerebrum — सबसे बड़ा भाग)', fact: 'अग्रमस्तिष्क का भाग (~2/3 हिस्सा); बुद्धि, स्मृति, तर्क, भाषा, देखना व सुनने का केंद्र।' },
      { id: 'br2', num: 2, x: 42, y: 49, label: 'हाइपोथैलेमस व थैलेमस', fact: 'हाइपोथैलेमस भूख, प्यास, प्यार/घृणा व शरीर के तापमान का नियंत्रण करता है; थैलेमस ठंडा-गर्म व दर्द का बोध कराता है।' },
      { id: 'br3', num: 3, x: 45, y: 63, label: 'पीयूष ग्रंथि (Pituitary — मास्टर ग्रंथि)', fact: 'मटर के दाने जैसी ग्रंथि जो वृद्धि हार्मोन (GH), ऑक्सीटोसिन व अन्य ग्रंथियों को नियंत्रित करती है।' },
      { id: 'br4', num: 4, x: 69, y: 63, label: 'अनुमस्तिष्क (Cerebellum — पश्च मस्तिष्क)', fact: 'शरीर का संतुलन बनाए रखना, चलना-दौड़ना व ऐच्छिक पेशियों के समन्वय का कार्य (शराब पीने पर यही प्रभावित होता है)।' },
      { id: 'br5', num: 5, x: 56, y: 80, label: 'मेडुला ऑब्लांगेटा (Medulla Oblongata)', fact: 'अनैच्छिक क्रियाओं (श्वसन, हृदय धड़कन, रक्तचाप, छींकना, उल्टी) का नियंत्रण केंद्र; मेरुरज्जु से जुड़ता है।' },
    ],
  },
  optics_lenses: {
    id: 'optics_lenses',
    title: 'दर्पण, लेंस व मानव नेत्र दृष्टि दोष (Optics Visual)',
    subtitle: 'अवतल/उत्तल लेंस व दर्पण की किरण-आरेख तुलना पर क्लिक करें',
    svgTemplate: 'optics_lenses',
    pins: [
      { id: 'op1', num: 1, x: 22, y: 34, label: 'अवतल दर्पण (Concave — अभिसारी)', fact: 'शौर्य-भट्टी, वाहन हेडलाइट, सर्चलाइट, शेविंग दर्पण व दंत चिकित्सक द्वारा बड़ा व सीधा प्रतिबिंब देखने में।' },
      { id: 'op2', num: 2, x: 22, y: 70, label: 'उत्तल दर्पण (Convex — अपसारी)', fact: 'वाहन के साइड/रियर व्यू मिरर व स्ट्रीट लाइट में — क्योंकि यह हमेशा सीधा, छोटा व विस्तृत दृश्य क्षेत्र देता है।' },
      { id: 'op3', num: 3, x: 56, y: 34, label: 'निकट दृष्टि दोष (Myopia) ➔ अवतल लेंस', fact: 'पास का साफ दिखता है पर दूर का धुंधला (प्रतिबिंब रेटिना के आगे बनता है)। निवारण: अवतल लेंस (-ve क्षमता डायोप्टर)।' },
      { id: 'op4', num: 4, x: 56, y: 70, label: 'दूर दृष्टि दोष (Hypermetropia) ➔ उत्तल लेंस', fact: 'दूर का साफ दिखता है पर पास का धुंधला (प्रतिबिंब रेटिना के पीछे)। निवारण: उत्तल लेंस (+ve क्षमता); जरा दृष्टि ➔ द्विफोकसी लेंस।' },
      { id: 'op5', num: 5, x: 84, y: 52, label: 'स्नेल नियम, प्रिज्म (VIBGYOR) व शक्ति P = 1/f', fact: 'लाल रंग का तरंगदैर्घ्य सर्वाधिक व विचलन न्यूनतम; बैंगनी का विचलन सर्वाधिक। लेंस क्षमता का SI मात्रक डायोप्टर (m⁻¹) है।' },
    ],
  },
  periodic_trends: {
    id: 'periodic_trends',
    title: 'आधुनिक आवर्त सारणी (s, p, d, f ब्लॉक) व आवर्त प्रवृत्तियाँ',
    subtitle: 'प्रमुख वर्गों (क्षार धातु, हैलोजन, अक्रिय गैस) व प्रवृत्तियों पर क्लिक करें',
    svgTemplate: 'periodic_trends',
    pins: [
      { id: 'pt1', num: 1, x: 16, y: 44, label: 'वर्ग 1 (क्षार धातु) व वर्ग 2 (क्षारीय मृदा)', fact: 'Li, Na, K अत्यंत क्रियाशील (मिट्टी के तेल में रखते हैं); Li सबसे हल्की धातु, Cs सर्वाधिक विद्युत धनात्मक।' },
      { id: 'pt2', num: 2, x: 48, y: 56, label: 'd-ब्लॉक संक्रमण तत्व (वर्ग 3–12)', fact: 'अधिकांश धातु, रंगीन यौगिक व उत्प्रेरक (Fe, Cu, Zn, Ag, Au, Pt); पारा (Hg) कमरे के ताप पर द्रव व टंगस्टन सर्वाधिक गलनांक।' },
      { id: 'pt3', num: 3, x: 75, y: 42, label: 'वर्ग 17 — हैलोजन (लवण उत्पादक)', fact: 'F सर्वाधिक विद्युत ऋणात्मक, Cl सर्वाधिक इलेक्ट्रॉन बंधुता, Br कमरे के ताप पर द्रव अधातु, I चमकीला ठोस (आयोडीन)।' },
      { id: 'pt4', num: 4, x: 89, y: 42, label: 'वर्ग 18 — अक्रिय/उत्कृष्ट गैसें (शून्य वर्ग)', fact: 'He (गुब्बारों में हल्की), Ne (चमकदार साइन बोर्ड), Ar (बल्ब में सर्वाधिक प्रयुक्त), Kr, Xe ("अजनबी गैस"), Rn (रेडियोधर्मी, वायुमंडल में नहीं)।' },
      { id: 'pt5', num: 5, x: 50, y: 84, label: 'f-ब्लॉक (लैंथेनाइड 58–71 व एक्टिनाइड 90–103)', fact: 'परमाणु त्रिज्या वर्ग में ऊपर से नीचे बढ़ती है तथा आवर्त में बाएँ से दाएँ घटती है।' },
    ],
  },
};

export const TOPIC_DEFAULT_DIAGRAM: Record<string, string[]> = {
  hist_indus_vedic: ['indus_sites', 'freedom_timeline'],
  hist_jain_buddha_maurya: ['indus_sites', 'freedom_timeline'],
  hist_gupta_south_dynasties: ['indus_sites'],
  hist_delhi_mughal: ['freedom_timeline'],
  hist_revolt_socio: ['freedom_timeline'],
  hist_national_movement: ['freedom_timeline'],
  pol_making_preamble: ['rights_matrix', 'parliament'],
  pol_rights_dpsp: ['rights_matrix'],
  pol_union_exec: ['parliament'],
  pol_parliament_state: ['parliament'],
  pol_judiciary_bodies: ['rights_matrix', 'parliament'],
  pol_panchayat_federal: ['parliament'],
  geo_universe_earth: ['solar_system', 'atmosphere'],
  geo_india_physiography: ['india_rivers'],
  geo_rivers_lakes: ['india_rivers'],
  geo_climate_soil_forest: ['atmosphere', 'india_rivers'],
  geo_agri_minerals_transport: ['india_rivers'],
  geo_world_geo: ['atmosphere', 'solar_system'],
  bio_cell_genetics: ['cell'],
  bio_classification_botany: ['cell'],
  bio_digestive_nutrition: ['heart', 'cell'],
  bio_circulatory_respiratory: ['heart'],
  bio_nervous_endocrine_excretory: ['brain', 'heart'],
  bio_diseases_health: ['cell', 'brain'],
  phy_units_mechanics: ['optics_lenses'],
  phy_optics_sound_heat: ['optics_lenses'],
  phy_electricity_magnetism: ['optics_lenses'],
  chem_matter_atomic: ['periodic_trends'],
  chem_periodic_acids_metals: ['periodic_trends'],
  chem_organic_everyday: ['periodic_trends'],
  eco_basics_gdp_planning: ['parliament'],
  eco_rbi_banking_budget: ['parliament'],
  comp_hardware_memory_os: ['optics_lenses'],
  comp_network_office_cyber: ['optics_lenses'],
  stat_dance_music_fest: ['indus_sites'],
  stat_awards_books_sports: ['freedom_timeline'],
  stat_orgs_unesco_monuments: ['indus_sites'],
  stat_days_first_misc: ['freedom_timeline'],
  ca_schemes_polity_econ: ['parliament'],
  ca_appointments_awards: ['parliament'],
  ca_science_space_defence: ['solar_system', 'atmosphere'],
  ca_sports_events: ['freedom_timeline'],
};

// =========================================================================
// Rich Curated Visual Vault Builder per Topic
// =========================================================================
interface CuratedChapterPack {
  branches: MindMapBranch[];
  mnemonic: { code: string; expanded: string[] };
  comparison: {
    leftTitle: string;
    rightTitle: string;
    rows: { label: string; left: string; right: string; revealMask?: boolean }[];
  };
  traps: { confusedA: string; factA: string; confusedB: string; factB: string }[];
  timelines: { marker: string; title: string; fact: string }[];
}

export const CURATED_PACKS: Partial<Record<string, CuratedChapterPack>> = {
  hist_indus_vedic: {
    branches: [
      {
        id: 'b1',
        title: 'प्रमुख हड़प्पा स्थल',
        emoji: '🏺',
        color: '#B91C1C',
        summary: 'नदियाँ, खोजकर्ता व अद्वितीय अवशेष',
        wikiQuery: 'Mohenjo-daro',
        leaves: [
          { id: 'l1', emoji: '🧱', hook: 'हड़प्पा (रावी, 1921)', detail: 'दयाराम साहनी ने खोज की; 6-6 अन्नागार व R-37 कब्रिस्तान', subBlockOrder: 1 },
          { id: 'l2', emoji: '🛁', hook: 'मोहनजोदड़ो (सिंधु, 1922)', detail: 'राखालदास बनर्जी; विशाल स्नानागार व कांस्य नर्तकी मूर्ति', subBlockOrder: 1 },
          { id: 'l3', emoji: '⚓', hook: 'लोथल (भोगवा, गुजरात)', detail: 'एस.आर. राव; विश्व का प्राचीनतम गोदीबाड़ा (Dockyard)', subBlockOrder: 1 },
          { id: 'l4', emoji: '💧', hook: 'धोलावीरा (कच्छ, UNESCO)', detail: 'तीन भागों में नगर योजना व पत्थर का विशाल जल कुंड', subBlockOrder: 1 },
        ],
      },
      {
        id: 'b2',
        title: 'चार वेद व उपवेद',
        emoji: '📜',
        color: '#D97706',
        summary: 'ऋग्वैदिक से उत्तर वैदिक ज्ञान परंपरा',
        wikiQuery: 'Rigveda',
        leaves: [
          { id: 'l5', emoji: '🕉️', hook: 'ऋग्वेद (10 मंडल, 1028 सूक्त)', detail: 'गायत्री मंत्र 3रे मंडल में (सविता को), दशराज्ञ युद्ध 7वें में', subBlockOrder: 2 },
          { id: 'l6', emoji: '🎵', hook: 'सामवेद (भारतीय संगीत)', detail: 'उद्गाता पुरोहित द्वारा गाए जाने वाले मंत्रों का संग्रह', subBlockOrder: 2 },
          { id: 'l7', emoji: '🔥', hook: 'यजुर्वेद व अथर्ववेद', detail: 'यजुर्वेद (यज्ञ/गद्य-पद्य दोनों) व अथर्ववेद (औषधि/जादू-टोना)', subBlockOrder: 2 },
        ],
      },
      {
        id: 'b3',
        title: '16 महाजनपद व मगध',
        emoji: '👑',
        color: '#7C2D12',
        summary: 'हर्यक से नंद वंश व राजधानी सूत्र',
        wikiQuery: 'Magadha',
        leaves: [
          { id: 'l8', emoji: '🏛️', hook: 'अंगुत्तर निकाय / भगवतीसूत्र', detail: '16 महाजनपदों की सूची; दक्षिण में एकमात्र अश्मक (गोदावरी)', subBlockOrder: 3 },
          { id: 'l9', emoji: '⚔️', hook: 'मगध राजवंश (हसीन माशूका)', detail: 'हर्यक (बिंबिसार) ➔ शिशुनाग ➔ नंद (महापद्मनंद) ➔ मौर्य', subBlockOrder: 3 },
        ],
      },
    ],
    mnemonic: {
      code: 'ह-मो-च-का-लो (नदी ट्रिक: हरा मसी लोभ चसि कार)',
      expanded: [
        '**ह**ड़प्पा ➔ **रा**वी नदी (दयाराम साहनी, 1921)',
        '**मो**हनजोदड़ो ➔ **सिं**धु नदी (राखालदास बनर्जी, 1922)',
        '**लो**थल ➔ **भो**गवा नदी (गोदीबाड़ा/बंदरगाह, गुजरात)',
        '**का**लीबंगा ➔ **घ**ग्गर नदी (जूते खेत व अग्निवेदिकाएँ)',
      ],
    },
    comparison: {
      leftTitle: 'ऋग्वैदिक काल (1500–1000 ई.पू.)',
      rightTitle: 'उत्तर वैदिक काल (1000–600 ई.पू.)',
      rows: [
        { label: 'प्रमुख धातु', left: 'तांबा / कांसा (लोहा अज्ञात)', right: 'लोहा ("श्याम अयस" / कृष्ण अयस)', revealMask: true },
        { label: 'प्रमुख देवता', left: 'इंद्र (पुरंदर), अग्नि, वरुण', right: 'प्रजापति, विष्णु, रुद्र (शिव)', revealMask: true },
        { label: 'वर्ण व्यवस्था', left: 'कर्म आधारित (लचीली)', right: 'जन्म आधारित (कठोर)', revealMask: true },
        { label: 'समितियाँ', left: 'सभा व समिति अत्यंत शक्तिशाली', right: 'राजा (सम्राट) शक्तिशाली, विदथ समाप्त' },
      ],
    },
    traps: [
      {
        confusedA: 'सिंधु सभ्यता का सबसे बड़ा स्थल',
        factA: 'पूरे उपमहाद्वीप में मोहनजोदड़ो (पाकिस्तान), जबकि भारत में राखीगढ़ी (हरियाणा)।',
        confusedB: 'हड़प्पा में पूजा व धातु',
        factB: 'मातृदेवी व पशुपति की पूजा; तांबा+टिन कांसा ज्ञात था पर **लोहा (Iron) पूर्णतः अज्ञात** था।',
      },
      {
        confusedA: 'सत्यमेव जयते का स्रोत',
        factA: '**मुण्डकोपनिषद** (अथर्ववेद से संबंधित) — ध्यान रखें, यह माण्डूक्य उपनिषद नहीं है!',
        confusedB: 'आर्यों की प्रमुख नदी बनाम पवित्र नदी',
        factB: 'सर्वाधिक वर्णित नदी **सिंधु**, पर सर्वाधिक पवित्र ("नदीतमा") **सरस्वती** थी।',
      },
    ],
    timelines: [
      { marker: '2500–1750 BCE', title: 'हड़प्पा / सिंधु घाटी सभ्यता', fact: 'पक्की ईंटें, ग्रिड नगर योजना, विशाल स्नानागार (मोहनजोदड़ो) व लोथल गोदीबाड़ा।' },
      { marker: '1500–1000 BCE', title: 'ऋग्वैदिक काल', fact: 'सप्त-सैंधव क्षेत्र में आर्यों का निवास, ऋग्वेद रचना व गाय (अघन्या) मुख्य संपत्ति।' },
      { marker: '600 BCE', title: '16 महाजनपद युग', fact: 'अंगुत्तर निकाय में उल्लेख; राजगृह व पाटलिपुत्र मगध साम्राज्य की राजधानियाँ बनीं।' },
    ],
  },
  hist_national_movement: {
    branches: [
      {
        id: 'b1',
        title: 'कांग्रेस व स्वदेशी (1885–1916)',
        emoji: '🏛️',
        color: '#B91C1C',
        summary: 'प्रमुख अधिवेशन व अध्यक्ष',
        wikiQuery: 'Indian National Congress',
        leaves: [
          { id: 'l1', emoji: '📜', hook: '1885 मुंबई (W.C. बनर्जी)', detail: '72 प्रतिनिधि; ए.ओ. ह्यूम संस्थापक, डफरिन वायसराय', subBlockOrder: 1 },
          { id: 'l2', emoji: '⚡', hook: '1905–07 बंगाल विभाजन व सूरत', detail: 'कर्जन ने विभाजन किया; 1907 सूरत (रासबिहारी घोष) में फूट', subBlockOrder: 1 },
          { id: 'l3', emoji: '🤝', hook: '1916 लखनऊ व 1917 कलकत्ता', detail: 'लखनऊ (अंबिका चरण मजूमदार) एकीकरण; 1917 एनी बेसेंट प्रथम महिला अध्यक्ष', subBlockOrder: 1 },
        ],
      },
      {
        id: 'b2',
        title: 'गांधीजी के जन-आंदोलन',
        emoji: '🕊️',
        color: '#D97706',
        summary: 'चंपारण से भारत छोड़ो तक सटीक क्रम',
        wikiQuery: 'Salt March',
        leaves: [
          { id: 'l4', emoji: '🌱', hook: 'चंपारण (1917), अहमदाबाद, खेड़ा (1918)', detail: 'तिनकठिया नील प्रणाली विरुद्ध राजकुमार शुक्ल के बुलावे पर प्रथम सत्याग्रह', subBlockOrder: 2 },
          { id: 'l5', emoji: '🚫', hook: 'असहयोग (1920–22)', detail: '1 अगस्त 1920 को प्रारंभ; 5 फरवरी 1922 चौरी-चौरा कांड पर स्थगित', subBlockOrder: 2 },
          { id: 'l6', emoji: '🧂', hook: 'दांडी मार्च (12 मार्च–6 अप्रैल 1930)', detail: 'साबरमती से 78 अनुयायियों संग 24 दिन (240 मील) चलकर नमक कानून तोड़ा', subBlockOrder: 2 },
          { id: 'l7', emoji: '🔥', hook: 'भारत छोड़ो (8 अगस्त 1942)', detail: 'मुंबई ग्वालिया टैंक; गांधीजी ने "करो या मरो" का ऐतिहासिक मंत्र दिया', subBlockOrder: 2 },
        ],
      },
      {
        id: 'b3',
        title: 'क्रांतिकारी व आज़ाद हिंद',
        emoji: '⚔️',
        color: '#991B1B',
        summary: 'HSRA, बोस व स्वतंत्रता योजनाएँ',
        wikiQuery: 'Subhas Chandra Bose',
        leaves: [
          { id: 'l8', emoji: '🚂', hook: 'काकोरी (1925) व HSRA (1928)', detail: 'बिस्मिल, अशफाकउल्ला; भगत सिंह व आज़ाद द्वारा फिरोजशाह कोटला में HSRA', subBlockOrder: 3 },
          { id: 'l9', emoji: '🎖️', hook: 'सुभाष चंद्र बोस (1938–43)', detail: 'हरिपुरा (1938) व त्रिपुरी (1939) अध्यक्ष; फॉरवर्ड ब्लॉक व आज़ाद हिंद सरकार', subBlockOrder: 3 },
        ],
      },
    ],
    mnemonic: {
      code: 'गांधी सत्याग्रह क्रम: चं-अ-खे-अस-दां-भा (1917 ➔ 18 ➔ 18 ➔ 20 ➔ 30 ➔ 42)',
      expanded: [
        '**चं**पारण 1917 (नील खेती तिनकठिया)',
        '**अ**हमदाबाद मिल मज़दूर 1918 (पहली भूख हड़ताल)',
        '**खे**ड़ा 1918 (कर माफी किसान सत्याग्रह)',
        '**अस**हयोग 1920 ➔ **दां**डी 1930 ➔ **भा**रत छोड़ो 1942',
      ],
    },
    comparison: {
      leftTitle: 'प्रथम महिला कांग्रेस अध्यक्ष',
      rightTitle: 'प्रथम भारतीय महिला अध्यक्ष',
      rows: [
        { label: 'नाम व वर्ष', left: 'एनी बेसेंट (1917, कलकत्ता)', right: 'सरोजिनी नायडू (1925, कानपुर)', revealMask: true },
        { label: 'गोलमेज सम्मेलन', left: 'गांधीजी केवल दूसरे (1931) में गए', right: 'बी.आर. आंबेडकर तीनों (1930–32) में शामिल', revealMask: true },
        { label: 'गांधीजी अध्यक्ष कब?', left: 'केवल एक बार 1924 बेलगाम (कर्नाटक)', right: 'नेहरू 1929 लाहौर (पूर्ण स्वराज)' },
      ],
    },
    traps: [
      {
        confusedA: 'प्रथम महिला बनाम प्रथम भारतीय महिला अध्यक्ष',
        factA: 'एनी बेसेंट (1917 कलकत्ता) प्रथम महिला थीं; **सरोजिनी नायडू (1925 कानपुर)** प्रथम **भारतीय** महिला थीं।',
        confusedB: 'क्रिप्स मिशन (1942) बनाम कैबिनेट मिशन (1946)',
        factB: 'क्रिप्स मिशन (1942) को गांधीजी ने "पोस्ट-डेटेड चेक" कहा; **कैबिनेट मिशन (1946)** से संविधान सभा बनी।',
      },
    ],
    timelines: [
      { marker: '28 Dec 1885', title: 'भारतीय राष्ट्रीय कांग्रेस स्थापना', fact: 'गोकुलदास तेजपाल संस्कृत कॉलेज, मुंबई; पहले अध्यक्ष व्योमेश चंद्र बनर्जी।' },
      { marker: '13 Apr 1919', title: 'जलियांवाला बाग हत्याकांड', fact: 'अमृतसर में बैसाखी के दिन जनरल डायर द्वारा गोलीबारी; टैगोर ने नाइटहुड लौटाई।' },
      { marker: '12 Mar 1930', title: 'दांडी मार्च (सविनय अवज्ञा)', fact: 'साबरमती आश्रम से दांडी तक 24 दिनों की ऐतिहासिक पदयात्रा।' },
      { marker: '08 Aug 1942', title: 'भारत छोड़ो आंदोलन', fact: 'अखिल भारतीय कांग्रेस समिति की मुंबई बैठक से "करो या मरो" का आह्वान।' },
    ],
  },
  pol_rights_dpsp: {
    branches: [
      {
        id: 'b1',
        title: '6 मौलिक अधिकार (Art 12–35)',
        emoji: '⚖️',
        color: '#1D4ED8',
        summary: 'USA से प्रेरित — न्याययोग्य (Justiciable)',
        wikiQuery: 'Fundamental rights in India',
        leaves: [
          { id: 'l1', emoji: '🟰', hook: 'समानता (Art 14–18)', detail: 'Art 17 अस्पृश्यता उन्मूलन व Art 18 उपाधियों का अंत सर्वाधिक पूछे जाते हैं', subBlockOrder: 1 },
          { id: 'l2', emoji: '🕊️', hook: 'स्वतंत्रता (Art 19–22)', detail: 'Art 21 जीवन व दैहिक स्वतंत्रता; Art 21A (86वाँ सं. 2002) शिक्षा का अधिकार', subBlockOrder: 1 },
          { id: 'l3', emoji: '🛡️', hook: 'शोषण & धर्म (Art 23–28)', detail: 'Art 23 बलात् श्रम रोक, Art 24 (<14 वर्ष कारखानों में निषेध)', subBlockOrder: 2 },
        ],
      },
      {
        id: 'b2',
        title: 'Art 32 की 5 संवैधानिक रिटें',
        emoji: '📜',
        color: '#0284C7',
        summary: 'डॉ. आंबेडकर ने "संविधान का हृदय व आत्मा" कहा',
        wikiQuery: 'Constitution of India',
        leaves: [
          { id: 'l4', emoji: '🔓', hook: 'बंदी प्रत्यक्षीकरण (Habeas Corpus)', detail: 'अवैध हिरासत से मुक्ति — "व्यक्ति को सशरीर पेश किया जाए"', subBlockOrder: 2 },
          { id: 'l5', emoji: '📢', hook: 'परमादेश (Mandamus)', detail: 'लोक अधिकारी को अपने सार्वजनिक कर्तव्य पालन का आदेश', subBlockOrder: 2 },
          { id: 'l6', emoji: '⛔', hook: 'प्रतिषेध, उत्प्रेषण व अधिकार पृच्छा', detail: 'प्रतिषेध (रोकना), उत्प्रेषण (मामला ऊपर मँगवाना), अधिकार पृच्छा (पद वैधता जांच)', subBlockOrder: 2 },
        ],
      },
      {
        id: 'b3',
        title: 'DPSP (भाग 4) व कर्तव्य (भाग 4A)',
        emoji: '🇮🇳',
        color: '#1E40AF',
        summary: 'कल्याणकारी राज्य व 11 नागरिक कर्तव्य',
        leaves: [
          { id: 'l7', emoji: '🌾', hook: 'DPSP (Art 36–51, आयरलैंड)', detail: 'Art 40 ग्राम पंचायत, Art 44 समान नागरिक संहिता (UCC), Art 50 न्यायपालिका-कार्यपालिका पृथक्करण, Art 51 अंतर्राष्ट्रीय शांति', subBlockOrder: 3 },
          { id: 'l8', emoji: '🫡', hook: 'मौलिक कर्तव्य (Art 51A, USSR)', detail: 'स्वर्ण सिंह समिति ➔ 42वें सं. से 10 जुड़े; 86वें सं. (2002) से 11वाँ जुड़ा', subBlockOrder: 3 },
        ],
      },
    ],
    mnemonic: {
      code: 'मौलिक अधिकार ट्रिक: सम-स्वत-शोष-ध-संस्कृ-उप (14-18 | 19-22 | 23-24 | 25-28 | 29-30 | 32)',
      expanded: [
        '**सम**ता (14–18), **स्वतं**त्रता (19–22), **शोष**ण विरुद्ध (23–24)',
        '**ध**ार्मिक स्वतंत्रता (25–28), **संस्कृ**ति-शिक्षा (29–30), संवैधानिक **उप**चार (32)',
        'केवल नागरिकों को (गैर-नागरिकों को नहीं): **15, 16, 19, 29, 30**',
      ],
    },
    comparison: {
      leftTitle: 'मौलिक अधिकार (भाग 3, Art 12–35)',
      rightTitle: 'नीति निर्देशक तत्व (भाग 4, Art 36–51)',
      rows: [
        { label: 'स्रोत देश', left: 'संयुक्त राज्य अमेरिका (USA)', right: 'आयरलैंड (स्पेन से प्रेरित)', revealMask: true },
        { label: 'न्यायिक प्रकृति', left: 'न्याययोग्य (SC/HC लागू करा सकते हैं)', right: 'गैर-न्याययोग्य (अदालत बाध्य नहीं कर सकती)', revealMask: true },
        { label: 'आपातकाल प्रभाव', left: 'Art 20 व 21 कभी निलंबित नहीं होते', right: 'सरकार के नीति-निर्माण हेतु मार्गदर्शक' },
      ],
    },
    traps: [
      {
        confusedA: 'संवैधानिक उपचार (Art 32 बनाम Art 226)',
        factA: 'सुप्रीम कोर्ट **Art 32** (केवल मौलिक अधिकारों हेतु), जबकि हाई कोर्ट **Art 226** (मौलिक + विधिक दोनों अधिकारों हेतु) रिट जारी करता है।',
        confusedB: 'समान नागरिक संहिता (Art 44) बनाम अनुच्छेद 40',
        factB: '**Art 40** ग्राम पंचायत गठन व **Art 44** समान नागरिक संहिता (गोवा व उत्तराखंड चर्चित) से जुड़ा है।',
      },
    ],
    timelines: [
      { marker: 'Art 17 & 18', title: 'सामाजिक समानता स्तंभ', fact: 'अस्पृश्यता का अंत (Art 17) और सेना/विद्या को छोड़ उपाधियों का अंत (Art 18)।' },
      { marker: 'Art 21 & 21A', title: 'जीवन एवं अनिवार्य शिक्षा', fact: 'आपातकाल में भी Art 20–21 निलंबित नहीं होते; 86वें संशोधन से 6–14 वर्ष की मुफ्त शिक्षा Art 21A बनी।' },
      { marker: '42nd & 86th CAA', title: '10 ➔ 11 मौलिक कर्तव्य', fact: '1976 में 42वें संशोधन से भाग 4A व 10 कर्तव्य जुड़े; 2002 में 11वाँ कर्तव्य जुड़ा।' },
    ],
  },
  geo_rivers_lakes: {
    branches: [
      {
        id: 'b1',
        title: 'हिमालयी बारहमासी नदियाँ',
        emoji: '🏔️',
        color: '#047857',
        summary: 'सिंधु, गंगा व ब्रह्मपुत्र तंत्र',
        wikiQuery: 'Ganges',
        leaves: [
          { id: 'l1', emoji: '🌊', hook: 'सिंधु व पंचनद (1960 समझौता)', detail: 'सिंधु, झेलम, चिनाब (पाकिस्तान 80%) व रावी, ब्यास, सतलज (भारत 80%)', subBlockOrder: 1 },
          { id: 'l2', emoji: '🔱', hook: 'पंच प्रयाग व गंगा (2525 किमी)', detail: 'देवप्रयाग (भागीरथी+अलकनंदा), रुद्रप्रयाग (+मंदाकिनी), कर्णप्रयाग (+पिंडर)', subBlockOrder: 1 },
          { id: 'l3', emoji: '🏝️', hook: 'ब्रह्मपुत्र (सांगपो ➔ दिहांग)', detail: 'असम में विश्व का सबसे बड़ा नदी द्वीप माजुली व धुबरी के बाद बांग्लादेश में जमुना', subBlockOrder: 1 },
        ],
      },
      {
        id: 'b2',
        title: 'प्रायद्वीपीय नदियाँ (पूर्व बनाम पश्चिम)',
        emoji: '🗺️',
        color: '#0D9488',
        summary: 'डेल्टा नदियाँ बनाम भ्रंश घाटी एश्चुअरी',
        wikiQuery: 'Godavari River',
        leaves: [
          { id: 'l4', emoji: '↘️', hook: 'बंगाल की खाड़ी (डेल्टा नदियाँ)', detail: 'गोदावरी (1465 किमी, दक्षिण गंगा), कृष्णा, महानदी व कावेरी (सदाबहार)', subBlockOrder: 2 },
          { id: 'l5', emoji: '↙️', hook: 'अरब सागर (एश्चुअरी नदियाँ)', detail: 'नर्मदा (अमरकंटक ➔ विंध्य-सतपुड़ा बीच), ताप्ती (मुलताई), माही (कर्क रेखा दो बार काटती)', subBlockOrder: 2 },
        ],
      },
      {
        id: 'b3',
        title: 'बांध, झीलें व जलप्रपात',
        emoji: '💧',
        color: '#0369A1',
        summary: 'उद्गम, बांध ऊँचाई/लंबाई व रामसर झीलें',
        wikiQuery: 'Chilika Lake',
        leaves: [
          { id: 'l6', emoji: '🏗️', hook: 'टिहरी (260.5m) व हीराकुंड (4.8km)', detail: 'टिहरी सबसे ऊँचा (भागीरथी+भिलंगना), हीराकुंड सबसे लंबा (महानदी, ओडिशा)', subBlockOrder: 3 },
          { id: 'l7', emoji: '🦢', hook: 'वुलर, चिल्का व लोकटक झील', detail: 'वुलर (J&K, मीठे पानी की सबसे बड़ी), चिल्का (ओडिशा लैगून), लोकटक (मणिपुर, तैरता केबुल लामजाओ)', subBlockOrder: 3 },
        ],
      },
    ],
    mnemonic: {
      code: 'पश्चिम बहने वाली एश्चुअरी नदियाँ: "समानता" (सा-मा-न-ता)',
      expanded: [
        '**सा**बरमती (अरावली से खंभात की खाड़ी)',
        '**मा**ही (कर्क रेखा को **दो बार** काटने वाली नदी)',
        '**न**र्मदा (अमरकंटक, धुआँधार जलप्रपात जबलपुर, सरदार सरोवर बांध)',
        '**ता**प्ती / तापी (बैतूल, सूरत शहर किनारे)',
      ],
    },
    comparison: {
      leftTitle: 'दक्षिण गंगा vs दक्षिण की गंगा',
      rightTitle: 'प्रमुख प्रयाग संगम (अलकनंदा +)',
      rows: [
        { label: 'गोदावरी (वृद्ध गंगा)', left: 'त्र्यंबकेश्वर (नासिक), 1465 किमी (सबसे लंबी प्रायद्वीपीय)', right: 'देवप्रयाग = अलकनंदा + भागीरथी (गंगा बनती)', revealMask: true },
        { label: 'कावेरी नदी', left: 'ब्रह्मगिरि (कर्नाटक) — शिवसमुद्रम प्रपात, वर्षभर जल', right: 'रुद्रप्रयाग = अलकनंदा + मंदाकिनी', revealMask: true },
        { label: 'कर्ण / विष्णु प्रयाग', left: 'कर्णप्रयाग = अलकनंदा + पिंडर', right: 'विष्णुप्रयाग = अलकनंदा + धौलीगंगा' },
      ],
    },
    traps: [
      {
        confusedA: 'माही बनाम लिम्पोपो बनाम कांगो नदी',
        factA: '**माही** कर्क रेखा को, **कांगो/जायरे** भूमध्य रेखा को व **लिम्पोपो** मकर रेखा को दो बार काटती है।',
        confusedB: 'भाखड़ा (हिमाचल) बनाम टिहरी (उत्तराखंड)',
        factB: 'टिहरी (भागीरथी) भारत का **सबसे ऊँचा** बांध है; भाखड़ा-नांगल (सतलज) सबसे ऊँचा **गुरुत्वीय** बांध है।',
      },
    ],
    timelines: [
      { marker: '2525 km', title: 'गंगा नदी तंत्र', fact: 'उत्तराखंड, UP, बिहार, झारखंड व पश्चिम बंगाल (सर्वाधिक लंबाई UP में); फरक्का से हुगली व पद्मा विभाजन।' },
      { marker: '1465 km', title: 'गोदावरी नदी', fact: 'महाराष्ट्र के नासिक से निकलकर बंगाल की खाड़ी में मिलती है; पोलावरम परियोजना इसी पर है।' },
      { marker: '1960', title: 'सिंधु जल संधि', fact: 'भारत-पाकिस्तान विश्व बैंक मध्यस्थता से समझौता — पूर्वी 3 (रावी, ब्यास, सतलज) भारत को।' },
    ],
  },
  bio_digestive_nutrition: {
    branches: [
      {
        id: 'b1',
        title: 'पाचन चरण व एंजाइम',
        emoji: '🧬',
        color: '#15803D',
        summary: 'मुख ➔ अमाशय ➔ छोटी आंत ➔ बड़ी आंत',
        wikiQuery: 'Human digestive system',
        leaves: [
          { id: 'l1', emoji: '👅', hook: 'मुखगुहा (टायलिन / एमाइलेज)', detail: 'स्टार्च का माल्टोज में पाचन यहीं से शुरू होता है (pH ~6.8)', subBlockOrder: 1 },
          { id: 'l2', emoji: '🧪', hook: 'अमाशय (HCl, पेप्सिन, रेनिन)', detail: 'HCl जीवाणु मारता है (pH 1.5–2); पेप्सिन प्रोटीन पचाता है', subBlockOrder: 1 },
          { id: 'l3', emoji: '🏥', hook: 'यकृत, अग्न्याशय व छोटी आंत', detail: 'यकृत पित्त बनाता (पित्ताशय में जमा, कोई एंजाइम नहीं), वसा का पायसीकरण; विली (Villi) अवशोषण', subBlockOrder: 1 },
        ],
      },
      {
        id: 'b2',
        title: 'विटामिन व रासायनिक नाम',
        emoji: '🍊',
        color: '#059669',
        summary: 'वसा घुलनशील ADEK व जल घुलनशील B,C',
        wikiQuery: 'Vitamin',
        leaves: [
          { id: 'l4', emoji: '🥕', hook: 'विटामिन A (रेटिनॉल), D (कैल्सिफेरॉल)', detail: 'A की कमी से रतौंधी व जीरोफ्थैल्मिया; D सूर्य प्रकाश से त्वचा में बनता (रिकेट्स/ऑस्टियोमलेशिया)', subBlockOrder: 2 },
          { id: 'l5', emoji: '🍋', hook: 'विटामिन C (एस्कॉर्बिक अम्ल), E, K', detail: 'C स्कर्वी रोकता व घाव भरता; E टोकोफेरॉल (बांझपन रोक); K फाइलोक्विनोन (रक्त थक्का)', subBlockOrder: 2 },
          { id: 'l6', emoji: '💊', hook: 'विटामिन B कॉम्प्लेक्स (B1, B2, B3, B12)', detail: 'B1 थायमिन (बेरीबेरी), B3 नियासिन (पेलाग्रा), B12 सायनोकोबालामिन (**कोबाल्ट** धातु युक्त)', subBlockOrder: 2 },
        ],
      },
      {
        id: 'b3',
        title: 'पोषण, खनिज व कमी से रोग',
        emoji: '🥗',
        color: '#0D9488',
        summary: 'कार्बोहाइड्रेट, प्रोटीन, वसा व खनिज लवण',
        wikiQuery: 'Malnutrition',
        leaves: [
          { id: 'l7', emoji: '🌾', hook: 'कार्बोहाइड्रेट, ग्लाइकोजन व अमीनो अम्ल', detail: 'तत्काल ऊर्जा स्रोत ग्लूकोज; शरीर निर्माण प्रोटीन (अमीनो अम्ल) व संचित ऊर्जा ग्लाइकोजन', subBlockOrder: 3 },
          { id: 'l8', emoji: '🧂', hook: 'क्वाशिओरकोर व मैरास्मस रोग', detail: 'प्रोटीन की गंभीर कमी से बच्चों में क्वाशिओरकोर व प्रोटीन-कैलोरी दोनों की कमी से मैरास्मस', subBlockOrder: 3 },
          { id: 'l9', emoji: '🧲', hook: 'आयरन (Fe) व आयोडीन (I) खनिज', detail: 'आयरन की कमी से एनीमिया; आयोडीन की कमी से थायरॉयड ग्रंथि सूजन (घेंघा/Goitre)', subBlockOrder: 3 },
        ],
      },
    ],
    mnemonic: {
      code: 'विटामिन A-B-C-D-E-K रासायनिक नाम ट्रिक: "रथ एक टॉफी"',
      expanded: [
        'A = **र** (रेटिनॉल ➔ रतौंधी) | B1 = **थ** (थायमिन ➔ बेरीबेरी)',
        'C = **ए** (एस्कॉर्बिक अम्ल ➔ स्कर्वी) | D = **क** (कैल्सिफेरॉल ➔ रिकेट्स)',
        'E = **टॉ** (टोकोफेरॉल ➔ प्रजनन क्षमता) | K = **फी** (फाइलोक्विनोन ➔ रक्त का थक्का)',
      ],
    },
    comparison: {
      leftTitle: 'वसा घुलनशील (A, D, E, K)',
      rightTitle: 'जल घुलनशील (B कॉम्प्लेक्स, C)',
      rows: [
        { label: 'शरीर में संचय', left: 'यकृत (Liver) व वसा ऊतकों में संचित होते हैं', right: 'संग्रह नहीं (B12 अपवाद); मूत्र से बाहर निकलते हैं', revealMask: true },
        { label: 'गर्म करने पर प्रभाव', left: 'अपेक्षाकृत स्थिर रहते हैं', right: 'विटामिन C (एस्कॉर्बिक अम्ल) गर्म करने पर नष्ट हो जाता है', revealMask: true },
        { label: 'अग्न्याशय (मिश्रित ग्रंथि)', left: 'अग्न्याशय रस में ट्रिप्सिन, एमाइलेज, लाइपेज (बहिःस्रावी)', right: 'लैंगरहैंस द्वीपिका से इंसुलिन व ग्लूकागोन (अंतःस्रावी)' },
      ],
    },
    traps: [
      {
        confusedA: 'पित्त रस में पाचन एंजाइम?',
        factA: 'पित्त रस (Bile) में **कोई भी पाचन एंजाइम नहीं** होता — यह केवल वसा की बड़ी बूंदों का पायसीकरण (Emulsification) करता है।',
        confusedB: 'सब्जियाँ धोने या छीलने से कौन-सा विटामिन निकलता है?',
        factB: '**विटामिन C** (जल घुलनशील) — दूध में विटामिन C व आयरन अनुपस्थित होते हैं।',
      },
    ],
    timelines: [
      { marker: 'Step 1 (Mouth)', title: 'स्टार्च का प्रारंभिक पाचन', fact: 'लार में लाइसोजाइम (जीवाणुनाशी) और टायलिन (स्टार्च ➔ माल्टोज) होते हैं।' },
      { marker: 'Step 2 (Stomach)', title: 'प्रोटीन पाचन व HCl', fact: 'जठर रस pH ~1.8; पेप्सिन प्रोटीन को पेप्टोन में तोड़ता है।' },
      { marker: 'Step 3 (Small Intestine)', title: 'पूर्ण पाचन व अवशोषण', fact: 'डूओडिनम, जेजुनम, इलियम; यहीं कार्बोहाइड्रेट ग्लूकोज, प्रोटीन अमीनो अम्ल व वसा फैटी एसिड में बदलते हैं।' },
    ],
  },
  chem_periodic_acids_metals: {
    branches: [
      {
        id: 'b1',
        title: 'आवर्त सारणी का विकास',
        emoji: '⚛️',
        color: '#6D28D9',
        summary: 'त्रिक नियम से आधुनिक परमाणु क्रमांक तक',
        wikiQuery: 'Periodic table',
        leaves: [
          { id: 'l1', emoji: '3️⃣', hook: 'डोबेराइनर त्रिक व न्यूलैंड्स अष्टक', detail: 'न्यूलैंड्स अष्टक केवल कैल्शियम (Ca=20) तक लागू हुआ', subBlockOrder: 1 },
          { id: 'l2', emoji: '📊', hook: 'मेंडेलीफ (1869) vs मोसले (1913)', detail: 'मेंडेलीफ परमाणु भार (63 तत्व); आधुनिक मोसले परमाणु क्रमांक (118 तत्व, 18 वर्ग, 7 आवर्त)', subBlockOrder: 1 },
        ],
      },
      {
        id: 'b2',
        title: 'प्रमुख अम्ल, pH व लवण सूत्र',
        emoji: '🧪',
        color: '#7C3AED',
        summary: 'प्राकृतिक स्रोत, pH मान व रासायनिक सूत्र',
        wikiQuery: 'PH',
        leaves: [
          { id: 'l3', emoji: '🍋', hook: 'प्राकृतिक अम्ल स्रोत', detail: 'सिरका (एसिटिक), नींबू (सिट्रिक), इमली (टार्टरिक), दही (लैक्टिक), चींटी डंक (मेथेनॉइक/फॉर्मिक)', subBlockOrder: 2 },
          { id: 'l4', emoji: '🧂', hook: 'बेकिंग, धावन, POP व जिप्सम', detail: 'बेकिंग NaHCO₃, धावन Na₂CO₃·10H₂O, जिप्सम CaSO₄·2H₂O, POP CaSO₄·[[1/2]]H₂O', subBlockOrder: 2 },
        ],
      },
      {
        id: 'b3',
        title: 'धातु, अयस्क व मिश्रधातु',
        emoji: '⚙️',
        color: '#4F46E5',
        summary: 'निष्कर्षण, यशदलेपन व परीक्षापयोगी मिश्रधातुएँ',
        wikiQuery: 'Alloy',
        leaves: [
          { id: 'l5', emoji: '🪙', hook: 'अयस्क जोड़ी (बॉक्साइट/सिनेबार)', detail: 'Al (बॉक्साइट), Hg (सिनेबार), Pb (गैलेना), Fe (हेमेटाइट/मैग्नेटाइट), U (पिचब्लेंड)', subBlockOrder: 3 },
          { id: 'l6', emoji: '🛡️', hook: 'पीतल, कांसा, अमलगम व गैल्वनीकरण', detail: 'लोहे को जंग से बचाने हेतु जिंक (Zn) परत चढ़ाना यशदलेपन; पारा वाली मिश्रधातु अमलगम', subBlockOrder: 3 },
        ],
      },
    ],
    mnemonic: {
      code: 'मिश्रधातु रामबाण ट्रिक: "पिताजी" | "कांटा" | "टाका सेले" | "जर्मन नेता जी"',
      expanded: [
        '**पीतल** = तांबा (Cu) + जिंक (Zn) ["पिताजी"]',
        '**कांसा** = तांबा (Cu) + टिन (Sn)',
        '**टाँका / सोल्डर** = सीसा (Pb) + टिन (Sn)',
        '**जर्मन सिल्वर** = Cu + Zn + Ni (**इसमें चाँदी Ag = 0% होती है!**)',
      ],
    },
    comparison: {
      leftTitle: 'अम्ल (Acid, pH < 7)',
      rightTitle: 'क्षार / भस्म (Base, pH > 7)',
      rows: [
        { label: 'लिटमस व सूचक रंग', left: 'नीला लिटमस ➔ लाल; मेथिल ऑरेंज ➔ लाल', right: 'लाल लिटमस ➔ नीला; फिनोफ्थेलीन ➔ गुलाबी', revealMask: true },
        { label: 'आयनीकरण (आर्हेनियस)', left: 'जलीय विलयन में H⁺ / H₃O⁺ आयन देते हैं', right: 'जलीय विलयन में OH⁻ आयन देते हैं', revealMask: true },
        { label: 'प्रमुख pH मान', left: 'जठर रस 1.2–1.8, नींबू 2.2, अम्ल वर्षा < 5.6', right: 'रक्त 7.4, मिल्क ऑफ मैग्नीशिया 10, NaOH 14' },
      ],
    },
    traps: [
      {
        confusedA: 'जर्मन सिल्वर में चाँदी कितनी होती है?',
        factA: '**0% चाँदी!** यह Cu + Zn + Ni की मिश्रधातु है। इसी तरह "रोल्ड गोल्ड" (कृत्रिम सोना) Cu + Al से बनता है।',
        confusedB: 'एक्वा रेजिया (अम्लराज) का अनुपात',
        factB: 'सांद्र **HCl : HNO₃ = 3 : 1** का मिश्रण जो सोना व प्लैटिनम को घोल देता है।',
      },
    ],
    timelines: [
      { marker: 'pH 0–6.9', title: 'अम्लीय परास', fact: 'HCl, H₂SO₄ (रसायनों का राजा / कार बैटरी) और HNO₃ प्रबल अम्ल हैं।' },
      { marker: 'pH 7.0', title: 'उदासीन बिंदु', fact: 'शुद्ध आसुत जल व NaCl विलयन; विद्युत के लिए अम्ल/लवण मिलाना आवश्यक।' },
      { marker: 'pH 7.1–14', title: 'क्षारीय परास', fact: 'अम्लता (Acidity) दूर करने में मिल्क ऑफ मैग्नीशिया Mg(OH)₂ प्रयुक्त होता है।' },
    ],
  },
  eco_rbi_banking_budget: {
    branches: [
      {
        id: 'b1',
        title: 'RBI व मौद्रिक नीति',
        emoji: '🏦',
        color: '#0E7490',
        summary: 'MPC, रेपो, रिवर्स रेपो, CRR, SLR व बैंक रेट',
        wikiQuery: 'Reserve Bank of India',
        leaves: [
          { id: 'l1', emoji: '📜', hook: 'RBI स्थापना (1 अप्रैल 1935)', detail: 'RBI Act 1934, हिल्टन यंग आयोग; राष्ट्रीयकरण 1 जनवरी 1949', subBlockOrder: 1 },
          { id: 'l2', emoji: '📈', hook: 'मात्रात्मक उपकरण (MPC — 6 सदस्य)', detail: 'रेपो (अल्पकालिक उधार), CRR (RBI के पास नकद), SLR (बैंक स्वयं के पास सोना/सरकारी प्रतिभूति)', subBlockOrder: 1 },
        ],
      },
      {
        id: 'b2',
        title: 'बैंक राष्ट्रीयकरण व संस्थाएँ',
        emoji: '💳',
        color: '#0284C7',
        summary: 'SBI, 1969, NABARD, SIDBI व SEBI',
        wikiQuery: 'NABARD',
        leaves: [
          { id: 'l3', emoji: '🏛️', hook: '19 जुलाई 1969 (14 बैंक) व 1980 (6 बैंक)', detail: 'इंदिरा गांधी सरकार में ₹50 करोड़+ पूंजी वाले 14 बैंकों का राष्ट्रीयकरण', subBlockOrder: 2 },
          { id: 'l4', emoji: '🌾', hook: 'NABARD (1982) व SEBI (1988/1992)', detail: 'नाबार्ड (ग्रामीण व कृषि ऋण, शिवरामन समिति); सेबी (शेयर बाजार नियामक)', subBlockOrder: 2 },
        ],
      },
      {
        id: 'b3',
        title: 'केंद्रीय बजट, कर व GST',
        emoji: '📊',
        color: '#0369A1',
        summary: 'अनुच्छेद 112, राजकोषीय घाटा व GST स्लैब',
        wikiQuery: 'Goods and Services Tax (India)',
        leaves: [
          { id: 'l5', emoji: '🧾', hook: 'GST (1 जुलाई 2017 — 101वां सं.)', detail: 'विजय केलकर समिति सिफारिश; अप्रत्यक्ष कर; 0%, 5%, 12%, 18%, 28% स्लैब; Art 279A GST परिषद', subBlockOrder: 3 },
          { id: 'l6', emoji: '📉', hook: 'राजकोषीय घाटा (Fiscal Deficit)', detail: 'कुल व्यय − (राजस्व प्राप्तियाँ + ऋण रहित पूंजीगत प्राप्तियाँ) = सरकार की कुल उधारी जरूरत', subBlockOrder: 3 },
        ],
      },
    ],
    mnemonic: {
      code: 'CRR vs SLR याद रखें: "C = Cash (RBI के पास)" | "S = Self (बैंक अपने पास)"',
      expanded: [
        '**CRR** (Cash Reserve Ratio): बैंकों को कुल जमा का हिस्सा **नकद में RBI** के पास रखना पड़ता है (ब्याज नहीं मिलता)।',
        '**SLR** (Statutory Liquidity Ratio): नकद, सोना या सरकारी बांड के रूप में **बैंक स्वयं अपने पास** रखते हैं।',
        'मुद्रास्फीति (महँगाई) रोकने हेतु RBI **रेपो रेट व CRR बढ़ाता है** (बाजार से तरलता सोखता है)।',
      ],
    },
    comparison: {
      leftTitle: 'मुद्रास्फीति (Inflation) नियंत्रण',
      rightTitle: 'प्रत्यक्ष बनाम अप्रत्यक्ष कर',
      rows: [
        { label: 'सस्ती बनाम महँगी मुद्रा', left: 'महँगाई घटाने हेतु RBI रेपो व CRR बढ़ाता है', right: 'प्रत्यक्ष: आयकर, निगम कर, पूंजी लाभ कर (प्रगतिशील)', revealMask: true },
        { label: 'मंदी दूर करने हेतु', left: 'RBI रेपो व CRR घटाकर बाजार में नकदी बढ़ाता है', right: 'अप्रत्यक्ष: GST, सीमा शुल्क (प्रतिगामी प्रकृति)', revealMask: true },
        { label: 'नोट निर्गमन', left: '₹1 के नोट व सिक्के वित्त मंत्रालय (वित्त सचिव हस्ताक्षर)', right: '₹2 से ऊपर सभी नोट RBI (गवर्नर हस्ताक्षर)' },
      ],
    },
    traps: [
      {
        confusedA: '₹1 के नोट पर किसके हस्ताक्षर होते हैं?',
        factA: '₹1 के नोट पर RBI गवर्नर नहीं बल्कि **भारत के वित्त सचिव** के हस्ताक्षर होते हैं।',
        confusedB: 'मुद्रास्फीति में ऋणदाता बनाम देनदार लाभ',
        factB: 'मुद्रास्फीति (महँगाई) में **देनदार (ऋण लेने वाले) को लाभ** और ऋणदाता को हानि होती है।',
      },
    ],
    timelines: [
      { marker: '01 Apr 1935', title: 'RBI स्थापना (कोलकाता ➔ 1937 मुंबई)', fact: 'भारत का केंद्रीय बैंक; मौद्रिक नीति व बैंकों का बैंक।' },
      { marker: '12 Jul 1982', title: 'NABARD स्थापना', fact: 'बी. शिवरामन समिति की सिफारिश पर कृषि व ग्रामीण विकास हेतु शीर्ष संस्था।' },
      { marker: '01 Jul 2017', title: 'GST लागू (एक राष्ट्र, एक कर)', fact: 'असम GST विधेयक पारित करने वाला पहला राज्य व फ्रांस विश्व में पहला देश (1954)।' },
    ],
  },
  stat_dance_music_fest: {
    branches: [
      {
        id: 'b1',
        title: '8 शास्त्रीय नृत्य व राज्य',
        emoji: '💃',
        color: '#B45309',
        summary: 'संगीत नाटक अकादमी मान्यता प्राप्त नृत्य',
        wikiQuery: 'Indian classical dance',
        leaves: [
          { id: 'l1', emoji: '🪔', hook: 'भरतनाट्यम (TN) & कुचिपुड़ी (AP)', detail: 'भरतनाट्यम सबसे प्राचीन (रुक्मिणी देवी, यामिनी कृष्णमूर्ति); कुचिपुड़ी (पीतल थाली नृत्य, सिद्धेंद्र योगी)', subBlockOrder: 1 },
          { id: 'l2', emoji: '🎭', hook: 'कथकली & मोहिनीअट्टम (केरल)', detail: 'केरल से दो शास्त्रीय नृत्य! कथकली पुरुष-प्रधान, मोहिनीअट्टम विष्णु के मोहिनी रूप से जुड़ा', subBlockOrder: 1 },
          { id: 'l3', emoji: '🌀', hook: 'कथक (उत्तर भारत), ओडिसी, मणिपुरी, सत्रिया', detail: 'कथक (पं. बिरजू महाराज, सितारा देवी), ओडिसी (केलुचरण), सत्रिया (असम 2000, श्रीमंत शंकरदेव)', subBlockOrder: 1 },
        ],
      },
      {
        id: 'b2',
        title: 'प्रसिद्ध वाद्ययंत्र व कलाकार',
        emoji: '🎼',
        color: '#D97706',
        summary: 'भारत रत्न / पद्म विभूषण प्राप्त वादक',
        wikiQuery: 'Bismillah Khan',
        leaves: [
          { id: 'l4', emoji: '🎻', hook: 'सितार, सरोद, संतूर व बांसुरी', detail: 'सितार (पं. रविशंकर 1999 भारत रत्न), संतूर (शिवकुमार शर्मा, भजन सोपोरी), सरोद (अमजद अली खान), बांसुरी (हरिप्रसाद चौरसिया, पन्नालाल घोष)', subBlockOrder: 2 },
          { id: 'l5', emoji: '🥁', hook: 'शहनाई व तबला उस्ताद', detail: 'शहनाई (बिस्मिल्लाह खान 2001 भारत रत्न), तबला (जाकिर हुसैन, अल्ला रक्खा, किशन महाराज, गुदई महाराज)', subBlockOrder: 2 },
        ],
      },
      {
        id: 'b3',
        title: 'लोक नृत्य व प्रमुख पर्व',
        emoji: '🎉',
        color: '#92400E',
        summary: 'उत्तर-पूर्व से दक्षिण तक परीक्षा के चहेते प्रश्न',
        wikiQuery: 'Hornbill Festival',
        leaves: [
          { id: 'l6', emoji: '🏔️', hook: 'पूर्वोत्तर उत्सव व नृत्य', detail: 'हॉर्नबिल (नागालैंड, 1–10 दिसं), अंबुबाची व बिहू (असम), संगई (मणिपुर), चापचार कुट (मिजोरम), वांगला (मेघालय)', subBlockOrder: 3 },
          { id: 'l7', emoji: '☀️', hook: 'प्रमुख लोक नृत्य व चित्रकला', detail: 'कालबेलिया व घूमर (राजस्थान), लावणी (महाराष्ट्र), रऊफ (J&K), यक्षगान (कर्नाटक), मधुबनी (बिहार), वारली (महाराष्ट्र)', subBlockOrder: 3 },
        ],
      },
    ],
    mnemonic: {
      code: '8 शास्त्रीय नृत्य ट्रिक: "भरत नाडू गान करना पूरी आदि कथक उत्तर सत्रिया असम"',
      expanded: [
        'तमिलनाडु ➔ **भरतनाट्यम** | आंध्र प्रदेश ➔ **कुचिपुड़ी**',
        'केरल ➔ **कथकली + मोहिनीअट्टम** | उत्तर भारत (UP) ➔ **कथक**',
        'ओडिशा ➔ **ओडिसी** | मणिपुर ➔ **मणिपुरी** | असम ➔ **सत्रिया (नवीनतम 2000)**',
      ],
    },
    comparison: {
      leftTitle: 'सत्रिया vs ओडिसी vs भरतनाट्यम',
      rightTitle: 'प्रमुख वादक (अक्सर भ्रमित होने वाले)',
      rows: [
        { label: 'सबसे प्राचीन vs नवीनतम', left: 'भरतनाट्यम सबसे प्राचीन; सत्रिया (2000) 8वाँ नवीनतम', right: 'संतूर = पं. शिवकुमार शर्मा (कश्मीर का सूफी वाद्य)', revealMask: true },
        { label: 'पुंग चोलम / जागोई', left: 'मणिपुरी शास्त्रीय नृत्य से संबंधित (झावेरी बहनें)', right: 'रुद्रवीणा = असद अली खान; सरोद = अमजद अली खान', revealMask: true },
        { label: 'फसल पर्व (मकर संक्रांति)', left: 'पोंगल (तमिलनाडु), लोहड़ी (पंजाब), माघ बिहू (असम)', right: 'ओणम (केरल — राजा बलि व नौका दौड़ वल्लम कली)' },
      ],
    },
    traps: [
      {
        confusedA: 'हॉर्नबिल उत्सव (नागालैंड) बनाम पक्के पागा हॉर्नबिल',
        factA: 'सामान्य **हॉर्नबिल उत्सव = नागालैंड**, जबकि **पक्के पागा हॉर्नबिल उत्सव = अरुणाचल प्रदेश**।',
        confusedB: 'सोनल मानसिंह (भरतनाट्यम + ओडिसी) व यामिनी कृष्णमूर्ति',
        factB: 'यामिनी कृष्णमूर्ति **भरतनाट्यम व कुचिपुड़ी** दोनों की प्रमुख नृत्यांगना थीं।',
      },
    ],
    timelines: [
      { marker: '2000 CE', title: 'सत्रिया को शास्त्रीय दर्जा', fact: 'संगीत नाटक अकादमी द्वारा असम के वैष्णव मठों से जुड़े सत्रिया को 8वाँ शास्त्रीय नृत्य घोषित किया गया।' },
      { marker: 'Dec 1–10', title: 'हॉर्नबिल उत्सव ("त्योहारों का त्योहार")', fact: 'कोहिमा (किसामा गाँव, नागालैंड) में प्रतिवर्ष आयोजित प्रमुख जनजातीय महोत्सव।' },
      { marker: 'UNESCO List', title: 'कालबेलिया व गरबा (अमूर्त विरासत)', fact: '2010 में राजस्थान का कालबेलिया व 2023 में गुजरात का गरबा UNESCO अमूर्त विरासत सूची में शामिल।' },
    ],
  },
  // ======================== BIOLOGY (CURATED ZERO-LEVEL PACKS) ========================
  bio_cell_genetics: {
    branches: [
      {
        id: 'b1',
        title: 'कोशिका सिद्धांत व कोशिकांग',
        emoji: '🔬',
        color: '#15803D',
        summary: 'कोशिका के ऊर्जा घर, प्रोटीन कारखाना व पाचक अंगक',
        wikiQuery: 'Mitochondrion',
        leaves: [
          { id: 'l1', emoji: '🧱', hook: 'रॉबर्ट हुक (1665) & ल्यूवेनहॉक', detail: 'हुक ने मृत कॉर्क कोशिका व ल्यूवेनहॉक ने जीवित कोशिका खोजी', subBlockOrder: 1 },
          { id: 'l2', emoji: '⚡', hook: 'माइटोकॉन्ड्रिया (पावरहाउस)', detail: 'ATP के रूप में ऊर्जा निर्माण; स्वयं का DNA व राइबोसोम', subBlockOrder: 1 },
          { id: 'l3', emoji: '💣', hook: 'लाइसोसोम व राइबोसोम', detail: 'लाइसोसोम आत्मघाती थैली है; राइबोसोम प्रोटीन संश्लेषण करता है', subBlockOrder: 1 },
          { id: 'l4', emoji: '🌿', hook: 'लवक व कोशिका भित्ति (पादप)', detail: 'हरितलवक में क्लोरोफिल; पादप भित्ति सेलुलोज व कवक काइटिन की', subBlockOrder: 1 },
        ],
      },
      {
        id: 'b2',
        title: 'कोशिका विभाजन व ऊतक',
        emoji: '🧬',
        color: '#059669',
        summary: 'माइटोसिस, मियोसिस व जाइलम-फ्लोएम कार्य',
        wikiQuery: 'Mitosis',
        leaves: [
          { id: 'l5', emoji: '➗', hook: 'समसूत्री vs अर्धसूत्री विभाजन', detail: 'समसूत्री से कायिक वृद्धि (2n); अर्धसूत्री से युग्मक निर्माण (n)', subBlockOrder: 2 },
          { id: 'l6', emoji: '💧', hook: 'जाइलम vs फ्लोएम (पादप ऊतक)', detail: 'जाइलम जड़ से जल ले जाए; फ्लोएम पत्तियों से भोजन पहुँचाए', subBlockOrder: 2 },
          { id: 'l7', emoji: '🦴', hook: 'जंतु ऊतक (संयोजी/उपकला)', detail: 'रक्त व अस्थि तरल/कठोर संयोजी ऊतक हैं; स्नायु हड्डी जोड़ता', subBlockOrder: 2 },
        ],
      },
      {
        id: 'b3',
        title: 'DNA, RNA व मेंडल आनुवंशिकी',
        emoji: '🧪',
        color: '#047857',
        summary: 'डबल हेलिक्स, 46 गुणसूत्र व मटर प्रयोग',
        wikiQuery: 'DNA',
        leaves: [
          { id: 'l8', emoji: '🌀', hook: 'DNA डबल हेलिक्स (वाटसन-क्रिक)', detail: 'DNA में A-T, G-C क्षार; RNA में थायमीन की जगह यूरेसिल', subBlockOrder: 3 },
          { id: 'l9', emoji: '👨‍👩‍👧', hook: '46 गुणसूत्र व लिंग निर्धारण', detail: 'मनुष्य में 23 जोड़े (46) गुणसूत्र; XY पुरुष व XX महिला', subBlockOrder: 3 },
          { id: 'l10', emoji: '🌱', hook: 'ग्रेगर मेंडल (मटर पौधा)', detail: 'आनुवंशिकता के जनक; प्रभाविता व पृथक्करण के नियम दिए', subBlockOrder: 3 },
        ],
      },
    ],
    mnemonic: {
      code: 'कोशिकांग ट्रिक: "माई पावर, राय प्रोटीन, लाई सुसाइड, गोल पैकिंग"',
      expanded: [
        '**माई**टोकॉन्ड्रिया ➔ ATP **पावर**हाउस',
        '**रा**इबोसोम ➔ **प्रोटीन** फैक्ट्री (झिल्ली रहित)',
        '**ला**इसोसोम ➔ **सुसाइड** बैग (जल अपघटनी एंजाइम)',
        '**गॉल्**जीकाय ➔ कोशिका का ट्रैफिक/पैकिंग मैनेजर',
      ],
    },
    comparison: {
      leftTitle: 'DNA (डीऑक्सीराइबो न्यूक्लिक अम्ल)',
      rightTitle: 'RNA (राइबो न्यूक्लिक अम्ल)',
      rows: [
        { label: 'शर्करा व रज्जुक', left: 'डीऑक्सीराइबोज शर्करा, द्विरज्जुकीय (Double Helix)', right: 'राइबोज शर्करा, एकल रज्जुकीय (Single Strand)', revealMask: true },
        { label: 'नाइट्रोजनी क्षार', left: 'एडेनीन, गुआनीन, साइटोसीन, **थायमीन (T)**', right: 'एडेनीन, गुआनीन, साइटोसीन, **यूरेसिल (U)**', revealMask: true },
        { label: 'प्रोकैरियोट बनाम यूकैरियोट', left: 'प्रोकैरियोट: केंद्रक झिल्ली व माइटोकॉन्ड्रिया अनुपस्थित (70S)', right: 'यूकैरियोट: सुविकसित केंद्रक व झिल्लीयुक्त अंगक (80S)' },
      ],
    },
    traps: [
      {
        confusedA: 'राइबोसोम में झिल्ली होती है या नहीं?',
        factA: 'राइबोसोम **झिल्ली-रहित (Membrane-less)** कोशिकांग है जो प्रोकैरियोट (70S) व यूकैरियोट (80S) दोनों में मिलता है।',
        confusedB: 'केंद्रक के अलावा DNA कहाँ होता है?',
        factB: '**माइटोकॉन्ड्रिया** और **क्लोरोप्लास्ट (हरितलवक)** में भी स्वयं का वृत्ताकार DNA होता है।',
      },
    ],
    timelines: [
      { marker: '1665', title: 'कोशिका की खोज', fact: 'रॉबर्ट हुक ने कॉर्क ऊतक में मृत कोशिका देखी व "Cell" नाम दिया।' },
      { marker: '1838–39', title: 'कोशिका सिद्धांत', fact: 'श्लाइडन व श्वान ने बताया सभी जीव कोशिकाओं से बने हैं (विर्चो: नई कोशिका पूर्व कोशिका से)।' },
      { marker: '1953', title: 'DNA डबल हेलिक्स मॉडल', fact: 'जेम्स वाटसन व फ्रांसिस क्रिक ने X-रे विवर्तन (रोजालिंड फ्रैंकलिन) से मॉडल प्रस्तुत किया।' },
    ],
  },
  bio_classification_botany: {
    branches: [
      {
        id: 'b1',
        title: '5 जगत व द्विनाम पद्धति',
        emoji: '🍄',
        color: '#15803D',
        summary: 'लिनियस, व्हीटेकर व शैवाल-ब्रायोफायटा वर्ग',
        wikiQuery: 'Carl Linnaeus',
        leaves: [
          { id: 'l1', emoji: '🏷️', hook: 'द्विनाम पद्धति (कार्ल लिनियस)', detail: 'वर्गिकी के जनक; नाम में पहला वंश (Genus) दूसरा जाति', subBlockOrder: 1 },
          { id: 'l2', emoji: '🖐️', hook: 'व्हीटेकर 5 जगत (1969)', detail: 'मोनेरा, प्रोटिस्टा, कवक (काइटिन भित्ति), प्लांटी व एनिमेलिया', subBlockOrder: 1 },
          { id: 'l3', emoji: '🐸', hook: 'ब्रायोफायटा (पादप उभयचर)', detail: 'थैलोफायटा सरलतम पौधे; ब्रायोफायटा भूमि-जल दोनों पर उगते हैं', subBlockOrder: 1 },
        ],
      },
      {
        id: 'b2',
        title: 'जंतु जगत के प्रमुख संघ',
        emoji: '🦋',
        color: '#0D9488',
        summary: 'आर्थ्रोपोडा से स्तनधारी व कशेरुकी वर्ग',
        wikiQuery: 'Arthropod',
        leaves: [
          { id: 'l4', emoji: '🦗', hook: 'आर्थ्रोपोडा (सबसे बड़ा संघ)', detail: 'संधियुक्त पैर व काइटिन बाह्य कंकाल — कीट, झींगा, मकड़ी', subBlockOrder: 2 },
          { id: 'l5', emoji: '🐚', hook: 'मोलस्का व एनीलिडा', detail: 'मोलस्का दूसरा सबसे बड़ा (ऑक्टोपस/घोंघा); एनीलिडा में केंचुआ', subBlockOrder: 2 },
          { id: 'l6', emoji: '🦇', hook: 'कॉर्डेटा (मत्स्य/उभयचर/स्तनधारी)', detail: 'मछली 2-कक्षीय, उभयचर-सरीसृप 3-कक्षीय, पक्षी-स्तनधारी 4-कक्षीय हृदय', subBlockOrder: 2 },
        ],
      },
      {
        id: 'b3',
        title: 'प्रकाश संश्लेषण व पादप हार्मोन',
        emoji: '☀️',
        color: '#16A34A',
        summary: 'क्लोरोफिल, रंध्र व 5 पादप हार्मोन',
        wikiQuery: 'Photosynthesis',
        leaves: [
          { id: 'l7', emoji: '🍃', hook: 'क्लोरोफिल व मैग्नीशियम (Mg)', detail: 'पर्णहरित में Mg धातु; लाल व नीले प्रकाश में सर्वाधिक दर', subBlockOrder: 3 },
          { id: 'l8', emoji: '🌸', hook: 'पुंकेसर (नर) vs जायांग (मादा)', detail: 'पुंकेसर नर जननांग; जायांग (Gynoecium) पुष्प का मादा भाग है', subBlockOrder: 3 },
          { id: 'l9', emoji: '🍎', hook: 'ऑक्सिन, जिब्रेलिन, एथिलीन, ABA', detail: 'एथिलीन एकमात्र गैसीय फल पकाने वाला हार्मोन; ABA वृद्धि रोधक', subBlockOrder: 3 },
        ],
      },
    ],
    mnemonic: {
      code: 'कशेरुकी हृदय कक्ष ट्रिक: "म-छली (2) · उ-भयचर/स-रीसृप (3) · प-क्षी/स्त-नधारी (4)"',
      expanded: [
        '**मत्स्य** (मछली) = **2** कक्ष (1 अलिंद, 1 निलय — अशुद्ध रक्त पंप)',
        '**उभयचर व सरीसृप** = **3** कक्ष (**अपवाद: मगरमच्छ में 4 कक्ष**)',
        '**पक्षी व स्तनधारी** = **4** कक्ष (गर्म रक्त वाले नियततापी जीव)',
      ],
    },
    comparison: {
      leftTitle: 'जिम्नोस्पर्म (अनावृतबीजी)',
      rightTitle: 'एंजियोस्पर्म (आवृतबीजी)',
      rows: [
        { label: 'बीज आवरण', left: 'नग्न बीज (फल के अंदर बंद नहीं — पाइनस/साइकस)', right: 'फल के अंदर बंद बीज (पुष्पीय पादप, सर्वाधिक विकसित)', revealMask: true },
        { label: 'कवक vs शैवाल (लाइकेन)', left: 'कवक: परपोषी, काइटिन भित्ति (फफूंद/यीस्ट)', right: 'शैवाल: स्वपोषी क्लोरोफिल युक्त; दोनों मिलकर **लाइकेन** बनाते', revealMask: true },
        { label: 'वृद्धि vs अवरोधक हार्मोन', left: 'ऑक्सिन, जिब्रेलिन, साइटोकाइनिन (वृद्धि प्रवर्तक)', right: 'एब्सिसिक अम्ल (ABA — पतझड़/तनाव हार्मोन)' },
      ],
    },
    traps: [
      {
        confusedA: 'मगरमच्छ के हृदय में कितने कक्ष होते हैं?',
        factA: 'सामान्य सरीसृपों में 3 कक्ष होते हैं, लेकिन **मगरमच्छ (Crocodile)** सरीसृप होकर भी **4-कक्षीय हृदय** रखता है।',
        confusedB: 'ह्वेल और चमगादड़ किस वर्ग में आते हैं?',
        factB: 'दोनों **स्तनधारी (Mammals)** हैं — मछली या पक्षी नहीं!',
      },
    ],
    timelines: [
      { marker: '1758', title: 'द्विनाम पद्धति (लिनियस)', fact: 'Systema Naturae में प्रत्येक जीव का वंश व जाति नाम तय।' },
      { marker: '1969', title: 'व्हीटेकर 5-जगत वर्गीकरण', fact: 'कोशिका संरचना व पोषण आधार पर मोनेरा, प्रोटिस्टा, कवक, पादप, जंतु बने।' },
      { marker: 'Light + Dark', title: 'प्रकाश संश्लेषण प्रक्रिया', fact: '6CO₂ + 12H₂O ➔ C₆H₁₂O₆ + 6O₂ (ऑक्सीजन जल के अपघटन से निकलती है)।' },
    ],
  },
  bio_circulatory_respiratory: {
    branches: [
      {
        id: 'b1',
        title: 'रक्त संघटन व ABO समूह',
        emoji: '🩸',
        color: '#DC2626',
        summary: 'RBC, WBC, प्लेटलेट्स व सर्वदाता-सर्वग्राही',
        wikiQuery: 'Blood',
        leaves: [
          { id: 'l1', emoji: '🔴', hook: 'RBC (एरिथ्रोसाइट, 120 दिन)', detail: 'अस्थि मज्जा में निर्माण, प्लीहा कब्रिस्तान; हीमोग्लोबिन में Fe²⁺ होता', subBlockOrder: 1 },
          { id: 'l2', emoji: '🛡️', hook: 'WBC व प्लेटलेट्स (थक्का)', detail: 'WBC रोग प्रतिरक्षा करती; प्लेटलेट्स फाइब्रिनोजेन संग थक्का बनातीं', subBlockOrder: 1 },
          { id: 'l3', emoji: '🧬', hook: 'रक्त समूह (कार्ल लैंडस्टीनर)', detail: 'O⁻ सर्वदाता (कोई एंटीजन नहीं), AB⁺ सर्वग्राही (कोई एंटीबॉडी नहीं)', subBlockOrder: 1 },
        ],
      },
      {
        id: 'b2',
        title: 'हृदय, रक्तचाप व वाहिकाएँ',
        emoji: '❤️',
        color: '#B91C1C',
        summary: '4 कक्ष, धमनी-शिरा व 120/80 mmHg',
        wikiQuery: 'Human heart',
        leaves: [
          { id: 'l4', emoji: '💓', hook: 'विलियम हार्वे व 4 कक्षीय हृदय', detail: 'दायां भाग अशुद्ध व बायां शुद्ध रक्त पंप करता; 72 धड़कन/मिनट', subBlockOrder: 2 },
          { id: 'l5', emoji: '🔌', hook: 'SA नोड व ECG परीक्षण', detail: 'SA नोड प्राकृतिक पेसमेकर है; हृदय गति जांच ECG से होती', subBlockOrder: 2 },
          { id: 'l6', emoji: '🩺', hook: 'BP (120/80) व स्फिग्मोमैनोमीटर', detail: 'सिस्टोलिक 120 व डायस्टोलिक 80 mmHg; रक्त pH 7.4 क्षारीय', subBlockOrder: 2 },
        ],
      },
      {
        id: 'b3',
        title: 'श्वसन तंत्र व कोशीय ऊर्जा',
        emoji: '🫁',
        color: '#0D9488',
        summary: 'वायुकोष, ग्लाइकोलाइसिस व 38 ATP चक्र',
        wikiQuery: 'Respiratory system',
        leaves: [
          { id: 'l7', emoji: '🎈', hook: 'एल्वियोली (वायुकोष) विनिमय', detail: 'फेफड़ों की क्रियात्मक इकाई जहाँ O₂ व CO₂ आदान-प्रदान होता', subBlockOrder: 3 },
          { id: 'l8', emoji: '⚠️', hook: 'कार्बन मोनोऑक्साइड (CO) विष', detail: 'CO हीमोग्लोबिन से जुड़कर ऑक्सीजन परिवहन रोक देती है', subBlockOrder: 3 },
          { id: 'l9', emoji: '⚡', hook: 'ऑक्सी vs अनॉक्सी श्वसन', detail: 'ऑक्सी (माइटोकॉन्ड्रिया) से 38 ATP; अनॉक्सी में लैक्टिक अम्ल जमता', subBlockOrder: 3 },
        ],
      },
    ],
    mnemonic: {
      code: 'धमनी vs शिरा अपवाद ट्रिक: "धमनी शुद्ध, शिरा अशुद्ध — पर फुफ्फुस (Pulmonary) नाम जुड़ते ही उल्टा!"',
      expanded: [
        'सामान्य **धमनी** = शुद्ध (ऑक्सीजनयुक्त) रक्त हृदय से अंगों तक',
        '**फुफ्फुस धमनी** (अपवाद) = अशुद्ध रक्त दाएं निलय से फेफड़ों तक',
        '**फुफ्फुस शिरा** (अपवाद) = शुद्ध रक्त फेफड़ों से बाएं अलिंद तक',
      ],
    },
    comparison: {
      leftTitle: 'धमनी (Artery)',
      rightTitle: 'शिरा (Vein)',
      rows: [
        { label: 'रक्त प्रवाह दिशा व वाल्व', left: 'हृदय से अंगों की ओर; कपाट (Valves) नहीं होते', right: 'अंगों से हृदय की ओर; कपाट होते हैं ताकि रक्त पीछे न लौटे', revealMask: true },
        { label: 'दीवार व दाब', left: 'मोटी लचीली दीवार व उच्च रक्तचाप', right: 'पतली दीवार व कम दाब (त्वचा के निकट)', revealMask: true },
        { label: 'ऑक्सी vs अनॉक्सी श्वसन', left: 'ऑक्सीजन की उपस्थिति: 38 ATP ऊर्जा + CO₂ + H₂O', right: 'ऑक्सीजन अभाव (पेशियों में): 2 ATP + **लैक्टिक अम्ल (थकान)**' },
      ],
    },
    traps: [
      {
        confusedA: 'कौन-सा रक्त समूह सर्वदाता और कौन सर्वग्राही है?',
        factA: '**O-negative (O⁻)** वास्तविक सर्वदाता और **AB-positive (AB⁺)** वास्तविक सर्वग्राही है।',
        confusedB: 'रक्त को शरीर के अंदर जमने से कौन रोकता है?',
        factB: 'यकृत द्वारा निर्मित **हिपैरिन (Heparin)** प्रोटीन रक्त को नसों के अंदर जमने से रोकता है।',
      },
    ],
    timelines: [
      { marker: 'Step 1 (Nose ➔ Alveoli)', title: 'बाह्य श्वसन मार्ग', fact: 'नासाछिद्र ➔ ग्रसनी ➔ स्वरयंत्र ➔ श्वासनली ➔ ब्रॉन्काई ➔ एल्वियोली (गैस विनिमय)।' },
      { marker: 'Step 2 (2 ATP)', title: 'ग्लाइकोलाइसिस (कोशिका द्रव्य)', fact: 'ग्लूकोज (6C) से पायरुवेट (3C) व शुद्ध 2 ATP बनते हैं (ऑक्सीजन अनपेक्षित)।' },
      { marker: 'Step 3 (36 ATP)', title: 'क्रेब्स चक्र (माइटोकॉन्ड्रिया)', fact: 'पायरुवेट का पूर्ण ऑक्सीकरण होकर कुल **38 ATP** ऊर्जा मुक्त होती है।' },
    ],
  },
  bio_nervous_endocrine_excretory: {
    branches: [
      {
        id: 'b1',
        title: 'मस्तिष्क व तंत्रिका तंत्र',
        emoji: '🧠',
        color: '#15803D',
        summary: 'सेरेब्रम, हाइपोथैलेमस, सेरेबेलम व सिनेप्स',
        wikiQuery: 'Human brain',
        leaves: [
          { id: 'l1', emoji: '💡', hook: 'सेरेब्रम (प्रमस्तिष्क)', detail: 'मस्तिष्क का सबसे बड़ा भाग — स्मृति, तर्क व बुद्धि केंद्र', subBlockOrder: 1 },
          { id: 'l2', emoji: '🌡️', hook: 'हाइपोथैलेमस व सेरेबेलम', detail: 'हाइपोथैलेमस भूख-प्यास-ताप नियंत्रण; सेरेबेलम शरीर संतुलन', subBlockOrder: 1 },
          { id: 'l3', emoji: '⚡', hook: 'मेडुला व सिनेप्टिक विदर', detail: 'मेडुला अनैच्छिक क्रियाएँ; दो न्यूरॉन बीच संचरण अंतराल सिनेप्टिक विदर', subBlockOrder: 1 },
        ],
      },
      {
        id: 'b2',
        title: 'अंतःस्रावी ग्रंथियाँ व हार्मोन',
        emoji: '🧪',
        color: '#059669',
        summary: 'पीयूष, थायरॉइड, एड्रिनल व इंसुलिन',
        wikiQuery: 'Endocrine system',
        leaves: [
          { id: 'l4', emoji: '👑', hook: 'पीयूष ग्रंथि (मास्टर ग्रंथि)', detail: 'मस्तिष्क में स्थित; वृद्धि हार्मोन व अन्य ग्रंथियों का नियंत्रण', subBlockOrder: 2 },
          { id: 'l5', emoji: '🦋', hook: 'थायरॉइड व एड्रिनल ग्रंथि', detail: 'थायरॉक्सिन में आयोडीन (कमी से घेंघा); एड्रिनेलिन लड़ो-या-उड़ो हार्मोन', subBlockOrder: 2 },
          { id: 'l6', emoji: '🩸', hook: 'इंसुलिन (अग्न्याशय β-कोशिका)', detail: 'रक्त शर्करा घटाता है; इसकी कमी से मधुमेह (Diabetes) होता है', subBlockOrder: 2 },
        ],
      },
      {
        id: 'b3',
        title: 'उत्सर्जन (नेफ्रॉन) व कंकाल',
        emoji: '🦴',
        color: '#047857',
        summary: 'वृक्क, यूरिया व 206 हड्डियों के मुख्य तथ्य',
        wikiQuery: 'Nephron',
        leaves: [
          { id: 'l7', emoji: '🫘', hook: 'नेफ्रॉन (वृक्क की इकाई)', detail: 'रक्त छानकर मूत्र निर्माण; डायलिसिस कृत्रिम वृक्क प्रक्रिया है', subBlockOrder: 3 },
          { id: 'l8', emoji: '🦵', hook: 'फीमर vs स्टेपीज (206 अस्थि)', detail: 'सबसे बड़ी अस्थि फीमर (जांघ); सबसे छोटी स्टेपीज (कान, 3 जोड़ी)', subBlockOrder: 3 },
          { id: 'l9', emoji: '🔗', hook: 'टेंडन vs लिगामेंट & पसलियाँ', detail: 'टेंडन पेशी-हड्डी, लिगामेंट हड्डी-हड्डी; 12 जोड़ी पसलियाँ (3 जोड़ी कूट)', subBlockOrder: 3 },
        ],
      },
    ],
    mnemonic: {
      code: 'जोड़ व ऊतक ट्रिक: "BLB (बल्ब = Bone+Ligament+Bone)" | "MTB (मजबूत = Muscle+Tendon+Bone)"',
      expanded: [
        '**लिगामेंट (स्नायु):** **हड्डी** को **हड्डी** से जोड़ता है (B–L–B)',
        '**टेंडन (कंडरा):** **मांसपेशी** को **हड्डी** से जोड़ता है (M–T–B)',
        'मनुष्य की मुख्य उत्सर्जी प्रकृति = **यूरियोटेलिक (यूरिया)**, पक्षी/सरीसृप = यूरिक अम्ल',
      ],
    },
    comparison: {
      leftTitle: 'बहिःस्रावी (नलिकायुक्त)',
      rightTitle: 'अंतःस्रावी (नलिका-विहीन)',
      rows: [
        { label: 'स्राव पदार्थ', left: 'एंजाइम व रस (लार, स्वेद, यकृत, जठर ग्रंथियाँ)', right: 'सीधे रक्त में स्रावित **हार्मोन** (पीयूष, थायरॉइड, एड्रिनल)', revealMask: true },
        { label: 'सेरेब्रम vs सेरेबेलम', left: 'सेरेब्रम (अग्रमस्तिष्क): बुद्धि, स्मृति, इच्छा', right: 'सेरेबेलम (पश्चमस्तिष्क): शारीरिक संतुलन व पेशी समन्वय', revealMask: true },
        { label: 'मनुष्य vs पक्षी उत्सर्जन', left: 'मनुष्य (स्तनधारी): यूरिया (यकृत में ऑर्निथिन चक्र)', right: 'पक्षी व सरीसृप: यूरिक अम्ल; मछली: अमोनिया' },
      ],
    },
    traps: [
      {
        confusedA: 'यूरिया शरीर में बनता कहाँ है — किडनी या यकृत?',
        factA: 'यूरिया का निर्माण **यकृत (Liver)** में होता है, जबकि **किडनी (वृक्क)** केवल उसे रक्त से छानकर बाहर निकालती है।',
        confusedB: 'सबसे बड़ी अंतःस्रावी ग्रंथि कौन-सी है?',
        factB: 'समग्र सबसे बड़ी ग्रंथि **यकृत** है, पर सबसे बड़ी **अंतःस्रावी (Endocrine)** ग्रंथि **थायरॉइड** है।',
      },
    ],
    timelines: [
      { marker: 'अग्र मस्तिष्क', title: 'सेरेब्रम, थैलेमस व हाइपोथैलेमस', fact: 'सोचना, संवेदी संकेत, भूख-प्यास व मास्टर ग्रंथि (पीयूष) का नियंत्रण।' },
      { marker: 'पश्च मस्तिष्क', title: 'सेरेबेलम, पॉन्स व मेडुला', fact: 'शरीर का संतुलन तथा हृदय धड़कन व श्वसन जैसी अनैच्छिक क्रियाएँ।' },
      { marker: '24 पसलियाँ', title: 'सच्ची (1–7), कूट (8–10), तैरती (11–12)', fact: 'स्टर्नम से जुड़े कुल 12 जोड़ी पसलियों में 3 जोड़ी कूट (False) व 2 तैरती पसलियाँ होती हैं।' },
    ],
  },
  bio_diseases_health: {
    branches: [
      {
        id: 'b1',
        title: 'जीवाणु (Bacteria) जनित रोग',
        emoji: '🦠',
        color: '#15803D',
        summary: 'टीबी, टाइफाइड, हैजा व प्रमुख जांच/टीके',
        wikiQuery: 'Vaccine',
        leaves: [
          { id: 'l1', emoji: '💉', hook: 'टीबी (क्षय रोग) & BCG टीका', detail: 'माइकोबैक्टीरियम ट्यूबरकुलोसिस जीवाणु; DOTS उपचार व BCG टीका', subBlockOrder: 1 },
          { id: 'l2', emoji: '🧪', hook: 'टाइफाइड (विडाल) व हैजा', detail: 'टाइफाइड साल्मोनेला टाइफी (विडाल टेस्ट); हैजा विब्रियो कॉलेरी से', subBlockOrder: 1 },
          { id: 'l3', emoji: '⚠️', hook: 'टिटनेस, प्लेग, डिप्थीरिया, कुष्ठ', detail: 'टिटनेस (लॉकजॉ) क्लॉस्ट्रीडियम टिटेनी; बच्चों को DPT ट्रिपल वैक्सीन', subBlockOrder: 1 },
        ],
      },
      {
        id: 'b2',
        title: 'विषाणु (Virus) जनित रोग',
        emoji: '🧬',
        color: '#DC2626',
        summary: 'एड्स, चेचक, पोलियो, रेबीज व डेंगू',
        wikiQuery: 'Edward Jenner',
        leaves: [
          { id: 'l4', emoji: '🩸', hook: 'एड्स (HIV) & ELISA टेस्ट', detail: 'ह्यूमन इम्यूनोडेफिशिएंसी वायरस; T-लिम्फोसाइट्स नष्ट करता (1 दिसं दिवस)', subBlockOrder: 2 },
          { id: 'l5', emoji: '🐕', hook: 'चेचक (जेनर) & रेबीज (पाश्चर)', detail: 'एडवर्ड जेनर विश्व का प्रथम चेचक टीका; पाश्चर ने रेबीज टीका खोजा', subBlockOrder: 2 },
          { id: 'l6', emoji: '🦟', hook: 'डेंगू, पोलियो व हेपेटाइटिस', detail: 'डेंगू मादा एडीज इजिप्टी मच्छर से; पोलियो ओरल ड्रॉप अल्बर्ट सेबिन', subBlockOrder: 2 },
        ],
      },
      {
        id: 'b3',
        title: 'प्रोटोजोआ, कवक व आनुवंशिक रोग',
        emoji: '🔬',
        color: '#0D9488',
        summary: 'मलेरिया, कालाजार व वर्णांधता/हीमोफीलिया',
        wikiQuery: 'Malaria',
        leaves: [
          { id: 'l7', emoji: '🦟', hook: 'मलेरिया (प्लाज्मोडियम) व कुनैन', detail: 'मादा एनोफिलीज मच्छर वाहक; सिनकोना वृक्ष की छाल से कुनैन औषधि', subBlockOrder: 3 },
          { id: 'l8', emoji: '🪰', hook: 'कालाजार व निद्रा रोग', detail: 'कालाजार लीशमैनिया (बालू मक्खी); निद्रा रोग ट्रिपेनोसोमा (सी-सी मक्खी)', subBlockOrder: 3 },
          { id: 'l9', emoji: '🧬', hook: 'हीमोफीलिया, वर्णांधता & डाउन', detail: 'हीमोफीलिया (शाही रोग) व वर्णांधता X-लिंक्ड; डाउन सिंड्रोम 21वीं ट्राइसोमी', subBlockOrder: 3 },
        ],
      },
    ],
    mnemonic: {
      code: 'जीवाणु रोग ट्रिक: "टिंकू सीडी में बनी है पटाखा" | प्रोटोजोआ: "पापा काम पे सोते हैं"',
      expanded: [
        'जीवाणु: **टि**टनेस, **कु**ष्ठ, **सि**फलिस, **डि**प्थीरिया, **मे**निनजाइटिस, **नि**मोनिया, **है**जा, **प्ले**ग, **टा**इफाइड, **खा**ँसी (काली)',
        'प्रोटोजोआ: **पा**यरिया, **का**लाजार, **म**लेरिया, **पे**चिश, **सो**ने की बीमारी (निद्रा रोग)',
      ],
    },
    comparison: {
      leftTitle: 'जीवाणु बनाम विषाणु रोग',
      rightTitle: 'प्रमुख नैदानिक परीक्षण व वाहक',
      rows: [
        { label: 'एंटीबायोटिक प्रभाव', left: 'एंटीबायोटिक (पेनिसिलिन-फ्लेमिंग) केवल **जीवाणु** पर प्रभावी', right: 'विषाणु (वायरस) पर सामान्य एंटीबायोटिक काम नहीं करती', revealMask: true },
        { label: 'परीक्षण जोड़ी', left: 'विडाल = टाइफाइड | ELISA = एड्स (HIV)', right: 'मॉन्टौक्स = टीबी | Biopsy = कैंसर जांच', revealMask: true },
        { label: 'मच्छर वाहक अंतर', left: 'मलेरिया = मादा एनोफिलीज (प्रोटोजोआ)', right: 'डेंगू व चिकनगुनिया = एडीज इजिप्टी (वायरस)' },
      ],
    },
    traps: [
      {
        confusedA: 'मलेरिया वायरस से होता है या प्रोटोजोआ से?',
        factA: 'मलेरिया **प्रोटोजोआ (प्लाज्मोडियम)** से होता है (विषाणु/जीवाणु से नहीं); रोनाल्ड रॉस ने मच्छर संबंध खोजा।',
        confusedB: 'डाउन सिंड्रोम (Down Syndrome) में कितने गुणसूत्र होते हैं?',
        factB: '21वें गुणसूत्र की त्रिसूत्रता (Trisomy) से कुल **47 गुणसूत्र** हो जाते हैं।',
      },
    ],
    timelines: [
      { marker: '1796', title: 'विश्व का पहला टीका (एडवर्ड जेनर)', fact: 'चेचक (Smallpox) के टीके की खोज — टीकाकरण (Vaccination) के जनक।' },
      { marker: '1928', title: 'पेनिसिलिन की खोज', fact: 'अलेक्जेंडर फ्लेमिंग ने पेनिसिलियम नोटेटम कवक से प्रथम एंटीबायोटिक खोजी।' },
      { marker: '2014 / WHO', title: 'भारत पोलियो-मुक्त प्रमाणन', fact: 'मार्च 2014 में WHO द्वारा भारत को पोलियो मुक्त घोषित किया गया।' },
    ],
  },

  // ======================== PHYSICS & CHEMISTRY (CURATED ZERO-LEVEL PACKS) ========================
  phy_units_mechanics: {
    branches: [
      {
        id: 'b1',
        title: '7 मूल SI मात्रक व मापक यंत्र',
        emoji: '📏',
        color: '#6D28D9',
        summary: 'SI आधार इकाइयाँ, अदिश-सदिश व उपकरण',
        wikiQuery: 'International System of Units',
        leaves: [
          { id: 'l1', emoji: '⚖️', hook: '7 SI मूल मात्रक व व्युत्पन्न', detail: 'न्यूटन = kg·m/s²; आवेश C = धारा (A) × समय (s)', subBlockOrder: 1 },
          { id: 'l2', emoji: '🌠', hook: 'प्रकाश वर्ष व पारसेक (दूरी)', detail: 'दोनों खगोलीय दूरी मात्रक हैं; 1 पारसेक = 3.26 प्रकाश वर्ष', subBlockOrder: 1 },
          { id: 'l3', emoji: '🧭', hook: 'अदिश vs सदिश व यंत्र', detail: 'चाल/ऊर्जा/दाब अदिश; वेग/बल/संवेग सदिश; हाइग्रोमीटर नमी मापे', subBlockOrder: 1 },
        ],
      },
      {
        id: 'b2',
        title: 'न्यूटन गति नियम, बल व संवेग',
        emoji: '🚀',
        color: '#7C3AED',
        summary: 'जड़त्व, F=ma, क्रिया-प्रतिक्रिया व घर्षण',
        wikiQuery: "Newton's laws of motion",
        leaves: [
          { id: 'l4', emoji: '🚌', hook: '1st नियम (गैलीलियो जड़त्व)', detail: 'जड़त्व केवल द्रव्यमान पर निर्भर; बस रुकने पर आगे झुकना', subBlockOrder: 2 },
          { id: 'l5', emoji: '🏏', hook: '2nd व 3rd गति नियम', detail: 'F=ma बल सूत्र; कैच में हाथ पीछे करना; रॉकेट क्रिया-प्रतिक्रिया', subBlockOrder: 2 },
          { id: 'l6', emoji: '🌀', hook: 'अपकेंद्रीय बल (वॉशिंग मशीन)', detail: 'दूध से क्रीम अलग करना व ड्रायर अपकेंद्रीय बल पर आधारित', subBlockOrder: 2 },
        ],
      },
      {
        id: 'b3',
        title: 'गुरुत्वाकर्षण, ऊर्जा, दाब व द्रव',
        emoji: '🌍',
        color: '#4F46E5',
        summary: 'g=9.8, पलायन वेग, आर्किमिडीज व पृष्ठ तनाव',
        wikiQuery: 'Escape velocity',
        leaves: [
          { id: 'l7', emoji: '🌕', hook: 'द्रव्यमान स्थिर vs भार W=mg', detail: 'चाँद पर द्रव्यमान समान रहता है पर भार 1/6 हो जाता', subBlockOrder: 3 },
          { id: 'l8', emoji: '🛸', hook: 'पलायन वेग व कार्य-ऊर्जा', detail: 'पृथ्वी पलायन वेग 11.2 km/s; KE = ½mv², PE = mgh (जूल)', subBlockOrder: 3 },
          { id: 'l9', emoji: '💧', hook: 'आर्किमिडीज, पृष्ठ तनाव & केशिकत्व', detail: 'वर्षा बूंद गोल पृष्ठ तनाव से; लालटेन बत्ती में तेल केशिकत्व से', subBlockOrder: 3 },
        ],
      },
    ],
    mnemonic: {
      code: 'सदिश राशि ट्रिक: "वि-षु-ब-त बल" (विस्थापन, वेग, त्वरण, बल, संवेग, आवेग)',
      expanded: [
        '**सदिश (Vector — दिशा+परिमाण):** विस्थापन, वेग, त्वरण, बल, भार, संवेग, आवेग',
        '**अदिश (Scalar — केवल परिमाण):** दूरी, चाल, द्रव्यमान, समय, कार्य, ऊर्जा, शक्ति, दाब, ताप',
      ],
    },
    comparison: {
      leftTitle: 'द्रव्यमान (Mass) — m',
      rightTitle: 'भार (Weight) — W = mg',
      rows: [
        { label: 'SI मात्रक व राशि', left: 'किलोग्राम (kg) — अदिश राशि (हर जगह नियत)', right: 'न्यूटन (N) — सदिश राशि (ध्रुव पर अधिकतम, केंद्र पर 0)', revealMask: true },
        { label: 'पृथ्वी से चंद्रमा पर', left: 'बिल्कुल नहीं बदलता (60 kg का व्यक्ति 60 kg रहेगा)', right: '1/6 रह जाता है (60 N का भार 10 N होगा)', revealMask: true },
        { label: 'जड़त्व (Inertia)', left: 'केवल वस्तु के **द्रव्यमान** के अनुक्रमानुपाती', right: 'भार कम होने पर भी द्रव्यमान स्थिर रहने से जड़त्व अपरिवर्तित' },
      ],
    },
    traps: [
      {
        confusedA: 'प्रकाश वर्ष (Light Year) किस भौतिक राशि का मात्रक है?',
        factA: 'नाम में "वर्ष" होने के बावजूद यह समय नहीं बल्कि **दूरी (9.46 × 10¹⁵ मीटर)** का मात्रक है।',
        confusedB: 'अभिकेंद्रीय बनाम अपकेंद्रीय बल (Centrifugal)',
        factB: 'सूर्य-ग्रह कक्षा में **अभिकेंद्रीय**, जबकि **मक्खन मथने व वॉशिंग मशीन** में **अपकेंद्रीय** बल लगता है।',
      },
    ],
    timelines: [
      { marker: 'Law 1', title: 'जड़त्व नियम (विराम/गति)', fact: 'यदि बाह्य बल शून्य हो तो वस्तु अपनी अवस्था बनाए रखती है (सीट बेल्ट उदाहरण)।' },
      { marker: 'Law 2', title: 'संवेग परिवर्तन (F = Δp/Δt = ma)', fact: 'बल का परिमाण व दिशा बताता है — जूल, डाइन (1 N = 10⁵ डाइन)।' },
      { marker: 'Law 3', title: 'क्रिया = विपरीत प्रतिक्रिया', fact: 'दो भिन्न वस्तुओं पर कार्य करते हैं — बंदूक का पीछे झटका व तैरना।' },
    ],
  },
  phy_optics_sound_heat: {
    branches: [
      {
        id: 'b1',
        title: 'प्रकाश के गुण (TIR, प्रकीर्णन, ध्रुवण)',
        emoji: '🌈',
        color: '#6D28D9',
        summary: 'परावर्तन, अपवर्तन, पूर्ण आंतरिक परावर्तन व ध्रुवण',
        wikiQuery: 'Total internal reflection',
        leaves: [
          { id: 'l1', emoji: '💎', hook: 'पूर्ण आंतरिक परावर्तन (TIR)', detail: 'हीरा चमकना, मृगमरीचिका व ऑप्टिकल फाइबर TIR पर काम करते', subBlockOrder: 1 },
          { id: 'l2', emoji: '🌌', hook: 'रेले प्रकीर्णन व अपवर्तन', detail: 'नीला आकाश प्रकीर्णन से; तारों का टिमटिमाना वायुमंडलीय अपवर्तन से', subBlockOrder: 1 },
          { id: 'l3', emoji: '🕶️', hook: 'ध्रुवण (Polarization) — अनुप्रस्थ', detail: 'धूप के चश्मे व 3D फिल्म ध्रुवण से चकाचौंध घटाते (केवल प्रकाश में)', subBlockOrder: 1 },
        ],
      },
      {
        id: 'b2',
        title: 'दर्पण-लेंस व मानव नेत्र दोष',
        emoji: '🔭',
        color: '#7C3AED',
        summary: 'अवतल/उत्तल प्रयोग, लेंस क्षमता व मायोपिया',
        wikiQuery: 'Myopia',
        leaves: [
          { id: 'l4', emoji: '🚗', hook: 'अवतल vs उत्तल दर्पण उपयोग', detail: 'हेडलाइट/दांत डॉक्टर अवतल; वाहन साइड मिरर में उत्तल दर्पण', subBlockOrder: 2 },
          { id: 'l5', emoji: '👓', hook: 'मायोपिया (-D) vs हाइपरमेट्रोपिया (+D)', detail: 'निकट दृष्टि में अवतल लेंस (-ve क्षमता); दूर दृष्टि में उत्तल (+ve)', subBlockOrder: 2 },
          { id: 'l6', emoji: '👁️', hook: 'रेटिना, कॉर्निया व लेंस सूत्र', detail: 'प्रतिबिंब रेटिना पर वास्तविक व उल्टा बनता; नेत्रदान में कॉर्निया दान', subBlockOrder: 2 },
        ],
      },
      {
        id: 'b3',
        title: 'ध्वनि तरंगें, ऊष्मा व तापमान',
        emoji: '🔊',
        color: '#4F46E5',
        summary: 'अनुदैर्ध्य वेग (343 m/s), सोनार व °C/°F/K',
        wikiQuery: 'Sound',
        leaves: [
          { id: 'l7', emoji: '📢', hook: 'ध्वनि वेग (स्टील > जल > वायु)', detail: 'निर्वात में शून्य; 20°C वायु में ~343 m/s; पराश्रव्य >20,000 Hz', subBlockOrder: 3 },
          { id: 'l8', emoji: '🌡️', hook: '-40° तापमान व गुप्त ऊष्मा', detail: '-40°C = -40°F समान पाठ्यांक; 4°C पर जल का घनत्व सर्वाधिक', subBlockOrder: 3 },
          { id: 'l9', emoji: '🔥', hook: 'चालन, संवहन व विकिरण', detail: 'ठोस में चालन, द्रव-गैस में संवहन, सूर्य ऊष्मा विकिरण (बिना माध्यम)', subBlockOrder: 3 },
        ],
      },
    ],
    mnemonic: {
      code: 'दृष्टि दोष रामबाण: "नि-अ (निकट = अवतल)" | "दू-उ (दूर = उत्तल)" — 2 अक्षर का दोष ➔ 3 अक्षर का लेंस, 3 का दोष ➔ 4 का लेंस!',
      expanded: [
        '**दूर** (2 अक्षर) दृष्टि दोष ➔ **उत्तल** (3 अक्षर) लेंस (+ve क्षमता)',
        '**निकट** (3 अक्षर) दृष्टि दोष ➔ **अवतल** (4 अक्षर) लेंस (-ve क्षमता)',
        '**जरा** दृष्टि दोष (Presbyopia) ➔ **द्विफोकसी** (Bifocal) लेंस | अबिंदुकता ➔ बेलनाकार लेंस',
      ],
    },
    comparison: {
      leftTitle: 'अवतल (Concave) बनाम उत्तल दर्पण',
      rightTitle: 'प्रकाश तरंग vs ध्वनि तरंग',
      rows: [
        { label: 'तरंग प्रकृति', left: 'प्रकाश: **अनुप्रस्थ (Transverse)** विद्युत-चुंबकीय तरंग', right: 'ध्वनि: **अनुदैर्ध्य (Longitudinal)** यांत्रिक तरंग', revealMask: true },
        { label: 'सर्वाधिक चाल व ध्रुवण', left: 'प्रकाश निर्वात में अधिकतम (3×10⁸ m/s); ध्रुवण संभव', right: 'ध्वनि ठोस/स्टील में अधिकतम; **ध्रुवण असंभव**', revealMask: true },
        { label: 'दर्पण बनाम लेंस सूत्र', left: 'दर्पण: 1/f = 1/v + 1/u | क्षमता P = 1/f (डायोप्टर)', right: 'लेंस: 1/f = 1/v − 1/u (मायोपिया P ऋणात्मक)' },
      ],
    },
    traps: [
      {
        confusedA: 'डॉक्टर ने P = -2.5 D का लेंस लिखा — यह कौन-सा लेंस व दोष है?',
        factA: 'ऋणात्मक (-) क्षमता हमेशा **अवतल लेंस** दर्शाती है (फोकस दूरी f = -0.4 m = -40 cm) — यह **निकट दृष्टि दोष (मायोपिया)** का निवारण है।',
        confusedB: 'समतल दर्पण की फोकस दूरी व क्षमता कितनी होती है?',
        factB: 'समतल दर्पण की फोकस दूरी **अनंत (∞)** तथा क्षमता **शून्य (0)** होती है; पूरा प्रतिबिंब देखने हेतु न्यूनतम दर्पण ऊँचाई = **h/2**।',
      },
    ],
    timelines: [
      { marker: '20 Hz – 20 kHz', title: 'श्रव्य ध्वनि परास', fact: '<20 Hz अवश्रव्य (भूकंप/हाथी), >20,000 Hz पराश्रव्य (चमगादड़, SONAR, अल्ट्रासाउंड)।' },
      { marker: '3×10⁸ m/s', title: 'प्रकाश का वेग व प्रिज्म', fact: 'रोमर ने चाल नापी; प्रिज्म में लाल कम व बैंगनी रंग सर्वाधिक विचलित होता है।' },
      { marker: 'C/5 = (F-32)/9', title: 'तापमान पैमाना सूत्र', fact: 'K = °C + 273.15; स्वस्थ मानव शरीर ताप = 37°C = 98.6°F = 310 K।' },
    ],
  },
  phy_electricity_magnetism: {
    branches: [
      {
        id: 'b1',
        title: 'ओम का नियम व प्रतिरोध संयोजन',
        emoji: '⚡',
        color: '#6D28D9',
        summary: 'V=IR, श्रेणी/समानांतर क्रम व प्रतिरोधकता',
        wikiQuery: "Ohm's law",
        leaves: [
          { id: 'l1', emoji: '🔌', hook: 'ओम नियम (V = I · R)', detail: 'विभवांतर वोल्ट (V), धारा एम्पियर (A), प्रतिरोध ओम (Ω)', subBlockOrder: 1 },
          { id: 'l2', emoji: '🔗', hook: 'श्रेणी vs समानांतर क्रम', detail: 'घरेलू वायरिंग समानांतर (समान वोल्टेज 220V); श्रेणी में समान धारा', subBlockOrder: 1 },
          { id: 'l3', emoji: '🥉', hook: 'सुचालक व प्रतिरोधकता (Ω·m)', detail: 'चाँदी (Ag) सर्वोत्तम सुचालक; चालकों में निम्न प्रतिरोधकता होती है', subBlockOrder: 1 },
        ],
      },
      {
        id: 'b2',
        title: 'जूल ऊष्मण, फ्यूज व विद्युत यंत्र',
        emoji: '💡',
        color: '#7C3AED',
        summary: 'H=I²Rt, टंगस्टन, नाइक्रोम व 1 kWh यूनिट',
        wikiQuery: 'Fuse (electrical)',
        leaves: [
          { id: 'l4', emoji: '🛡️', hook: 'फ्यूज तार (टिन+सीसा, श्रेणी क्रम)', detail: 'उच्च प्रतिरोध व निम्न गलनांक — परिपथ सुरक्षा हेतु लाइव तार में', subBlockOrder: 2 },
          { id: 'l5', emoji: '🔥', hook: 'बल्ब फिलामेंट व हीटर तार', detail: 'बल्ब तंतु टंगस्टन (उच्च गलनांक 3422°C, आर्गन+N₂ गैस); हीटर नाइक्रोम', subBlockOrder: 2 },
          { id: 'l6', emoji: '⚡', hook: '1 यूनिट (kWh) = 3.6 × 10⁶ J', detail: 'विद्युत शक्ति P = VI = I²R (वाट); अमीटर श्रेणी व वोल्टमीटर समानांतर में', subBlockOrder: 2 },
        ],
      },
      {
        id: 'b3',
        title: 'चुंबकत्व, जनित्र व नाभिकीय ऊर्जा',
        emoji: '🧲',
        color: '#4F46E5',
        summary: 'फैराडे प्रेरण, ट्रांसफार्मर व संलयन-विखंडन',
        wikiQuery: 'Transformer',
        leaves: [
          { id: 'l7', emoji: '🔄', hook: 'ट्रांसफार्मर व डायनेमो (फैराडे)', detail: 'ट्रांसफार्मर केवल AC वोल्टेज बदलता (अन्योय प्रेरण); जनित्र दायां हाथ नियम', subBlockOrder: 3 },
          { id: 'l8', emoji: '☀️', hook: 'नाभिकीय संलयन vs विखंडन', detail: 'सूर्य/तारों व हाइड्रोजन बम में संलयन; रिएक्टर/परमाणु बम में विखंडन (U-235)', subBlockOrder: 3 },
          { id: 'l9', emoji: '💻', hook: 'अर्धचालक (Si, Ge) व ताप प्रभाव', detail: 'अर्धचालकों में ताप बढ़ने पर प्रतिरोध घटता (चालकता बढ़ती है)', subBlockOrder: 3 },
        ],
      },
    ],
    mnemonic: {
      code: 'फ्लेमिंग नियम व यंत्र ट्रिक: "मोटर = बायां हाथ (मैकेनिकल ऊर्जा)" | "जनरेटर = दायां हाथ (विद्युत धारा)"',
      expanded: [
        '**मो**टर ➔ **बा**याँ हाथ (बायें से बल/यांत्रिक काम) · **जन**रेटर ➔ **दा**याँ हाथ (प्रेरित धारा)',
        '**आमीटर (A)** हमेशा **श्रेणी (Series)** क्रम में (आदर्श प्रतिरोध = 0)',
        '**वोल्टमीटर (V)** हमेशा **समानांतर (Parallel)** क्रम में (आदर्श प्रतिरोध = ∞)',
      ],
    },
    comparison: {
      leftTitle: 'फ्यूज तार (सुरक्षा उपकरण)',
      rightTitle: 'हीटर / बल्ब तंतु (तापन/प्रकाश)',
      rows: [
        { label: 'मिश्रधातु / तत्व', left: 'टिन (Sn) + सीसा (Pb) मिश्रधातु (अतिरिक्त सुरक्षा: MCB चुंबकीय प्रभाव)', right: 'हीटर कुंडली: नाइक्रोम (Ni+Cr+Mn+Fe); बल्ब: टंगस्टन (W)', revealMask: true },
        { label: 'गलनांक व प्रतिरोध', left: '**निम्न गलनांक** + उच्च प्रतिरोध (तुरंत पिघल जाए)', right: '**अति उच्च गलनांक** + उच्च प्रतिरोध (पिघले बिना ऊष्मा/प्रकाश दे)', revealMask: true },
        { label: 'नाभिकीय विखंडन vs संलयन', left: 'विखंडन: भारी नाभिक (U-235) का टूटना; रिएक्टर में मंदक भारी जल D₂O', right: 'संलयन: हल्के नाभिक (H + H ➔ He) जुड़ना; सूर्य का ऊर्जा स्रोत' },
      ],
    },
    traps: [
      {
        confusedA: 'ट्रांसफार्मर AC और DC दोनों पर काम करता है?',
        factA: '**नहीं!** ट्रांसफार्मर केवल **AC (प्रत्यावर्ती धारा)** वोल्टता को घटाता/बढ़ाता है — **DC पर काम नहीं करता**।',
        confusedB: 'घरेलू मीटर की 1 यूनिट (kWh) में कितने जूल होते हैं?',
        factB: '1 kWh = 1000 W × 3600 s = **3.6 × 10⁶ जूल** (यह ऊर्जा का मात्रक है, शक्ति का नहीं)।',
      },
    ],
    timelines: [
      { marker: '1827 (Ohm)', title: 'ओम का नियम (V = IR)', fact: 'चालक का प्रतिरोध लंबाई के समानुपाती व अनुप्रस्थ काट क्षेत्रफल के व्युत्क्रमानुपाती होता है।' },
      { marker: '1831 (Faraday)', title: 'विद्युत चुंबकीय प्रेरण', fact: 'बदलते चुंबकीय फ्लक्स से धारा उत्पन्न होती है — जनित्र व ट्रांसफार्मर की नींव।' },
      { marker: '50 Hz / 220 V', title: 'भारतीय घरेलू AC मानक', fact: 'भारत में घरेलू आपूर्ति 220 V व 50 Hz आवृत्ति पर समानांतर क्रम में होती है।' },
    ],
  },
  chem_matter_atomic: {
    branches: [
      {
        id: 'b1',
        title: 'पदार्थ की अवस्थाएँ व पृथक्करण',
        emoji: '⚗️',
        color: '#6D28D9',
        summary: 'प्लाज्मा, बोस-आइंस्टीन, ऊर्ध्वपातन व आसवन',
        wikiQuery: 'Sublimation (phase transition)',
        leaves: [
          { id: 'l1', emoji: '💨', hook: 'ऊर्ध्वपातन (ठोस ➔ सीधे गैस)', detail: 'कपूर, नेफ्थलीन, आयोडीन व अमोनियम क्लोराइड बिना पिघले उड़ते', subBlockOrder: 1 },
          { id: 'l2', emoji: '🥛', hook: 'अपकेंद्रण, क्रोमैटोग्राफी & आसवन', detail: 'दूध से क्रीम अपकेंद्रण से; स्याही के रंग क्रोमैटोग्राफी से अलग', subBlockOrder: 1 },
          { id: 'l3', emoji: '🌟', hook: '5 अवस्थाएँ (प्लाज्मा व BEC)', detail: 'तारे प्लाज्मा (आयनित गैस) अवस्था में; टिनडल प्रभाव कोलाइड में दिखता', subBlockOrder: 1 },
        ],
      },
      {
        id: 'b2',
        title: 'परमाणु कण, समस्थानिक व समभारिक',
        emoji: '⚛️',
        color: '#7C3AED',
        summary: 'e⁻/p⁺/n⁰ खोजकर्ता, क्रमांक Z व द्रव्यमान A',
        wikiQuery: 'Atom',
        leaves: [
          { id: 'l4', emoji: '⚡', hook: 'इलेक्ट्रॉन, प्रोटॉन, न्यूट्रॉन खोज', detail: 'थॉमसन (e⁻), रदरफोर्ड/गोल्डस्टीन (p⁺), चैडविक (n⁰); नाभिक रदरफोर्ड', subBlockOrder: 2 },
          { id: 'l5', emoji: '🔢', hook: 'समस्थानिक (Isotopes) उपयोग', detail: 'समान परमाणु क्रमांक (Z), भिन्न द्रव्यमान; C-14 आयु व Co-60 कैंसर', subBlockOrder: 2 },
          { id: 'l6', emoji: '⚖️', hook: 'समभारिक (Isobars) व संयोजकता', detail: 'समान द्रव्यमान संख्या (A), भिन्न Z — जैसे ⁴⁰Ar व ⁴⁰Ca', subBlockOrder: 2 },
        ],
      },
      {
        id: 'b3',
        title: 'मोल, रासायनिक अभिक्रिया व रेडॉक्स',
        emoji: '🧪',
        color: '#4F46E5',
        summary: 'अवक्षेपण, विस्थापन, जंग व आवोगाद्रो संख्या',
        wikiQuery: 'Redox',
        leaves: [
          { id: 'l7', emoji: '🔁', hook: 'विस्थापन व अवक्षेपण अभिक्रिया', detail: 'Fe अधिक सक्रिय हो CuSO₄ से Cu हटाता; BaCl₂ + Na₂SO₄ से सफेद BaSO₄', subBlockOrder: 3 },
          { id: 'l8', emoji: '🦀', hook: 'ऑक्सीकरण, अपचयन & जंग लगना', detail: 'ऑक्सीकरण = e⁻ त्याग; जंग रासायनिक परिवर्तन है जिससे लोहे का भार बढ़ता', subBlockOrder: 3 },
          { id: 'l9', emoji: '🧊', hook: 'आवोगाद्रो संख्या (6.022×10²³)', detail: '1 मोल किसी भी पदार्थ में कण संख्या बराबर; उत्प्रेरक दर बदलता', subBlockOrder: 3 },
        ],
      },
    ],
    mnemonic: {
      code: 'मूल कण खोजकर्ता ट्रिक: "ईंट पर नाच" (ई=थॉमसन, प=रदरफोर्ड, ना=चैडविक)',
      expanded: [
        '**ईं** (इलेक्ट्रॉन) ➔ **ट** (जे.जे. थॉमसन, ऋण आवेश -1.6×10⁻¹⁹ C)',
        '**प** (प्रोटॉन) ➔ **र** (रदरफोर्ड नामकरण / गोल्डस्टीन एनोड किरण खोज)',
        '**ना** (न्यूट्रॉन) ➔ **च** (जेम्स चैडविक, आवेश शून्य)',
      ],
    },
    comparison: {
      leftTitle: 'समस्थानिक (Isotopes)',
      rightTitle: 'समभारिक (Isobars)',
      rows: [
        { label: 'समान vs भिन्न राशि', left: 'प्रोटॉन / परमाणु क्रमांक (Z) **समान**, न्यूट्रॉन भिन्न', right: 'द्रव्यमान संख्या (A = p+n) **समान**, क्रमांक (Z) भिन्न', revealMask: true },
        { label: 'प्रमुख उदाहरण', left: '¹H (प्रोटियम), ²H (ड्यूटेरियम), ³H (ट्रिटियम); U-235', right: '⁴⁰Ar (18), ⁴⁰K (19), ⁴⁰Ca (20)', revealMask: true },
        { label: 'भौतिक vs रासायनिक परिवर्तन', left: 'भौतिक (उत्क्रमणीय): बर्फ पिघलना, कपूर ऊर्ध्वपातन, नमक घुलना', right: 'रासायनिक (नया पदार्थ): मोमबत्ती जलना, दूध से दही, जंग लगना' },
      ],
    },
    traps: [
      {
        confusedA: 'लोहे में जंग लगने से उसका भार घटता है या बढ़ता है?',
        factA: 'ऑक्सीजन व नमी जुड़ने से फेरिक ऑक्साइड बनता है, इसलिए लोहे का भार **बढ़ता** है।',
        confusedB: 'किस तत्व के नाभिक में कोई न्यूट्रॉन नहीं होता?',
        factB: '**सामान्य हाइड्रोजन (प्रोटियम, ¹H)** में 1 प्रोटॉन व 1 इलेक्ट्रॉन होता है, लेकिन **0 न्यूट्रॉन**!',
      },
    ],
    timelines: [
      { marker: '1808 (Dalton)', title: 'डाल्टन का परमाणु सिद्धांत', fact: 'पदार्थ अविभाज्य सूक्ष्म कणों से बना है; यौगिक निश्चित अनुपात नियम मानते हैं।' },
      { marker: '1911 (Rutherford)', title: 'अल्फा कण प्रकीर्णन व नाभिक', fact: 'सोने की पन्नी प्रयोग से सिद्ध हुआ कि परमाणु का सारा धनावेश व द्रव्यमान केंद्र (नाभिक) में है।' },
      { marker: '1913 (Bohr)', title: 'बोर का कक्ष मॉडल (2n² नियम)', fact: 'K, L, M, N कोशों में अधिकतम इलेक्ट्रॉन क्रमशः 2, 8, 18, 32 होते हैं।' },
    ],
  },
  chem_organic_everyday: {
    branches: [
      {
        id: 'b1',
        title: 'कार्बन के अपरूप व हाइड्रोकार्बन',
        emoji: '💎',
        color: '#6D28D9',
        summary: 'हीरा, ग्रेफाइट, फुलरीन व एल्केन-एल्कीन सूत्र',
        wikiQuery: 'Allotropes of carbon',
        leaves: [
          { id: 'l1', emoji: '✏️', hook: 'हीरा (sp³) vs ग्रेफाइट (sp²)', detail: 'हीरा कठोरतम व कुचालक; ग्रेफाइट विद्युत का सुचालक व स्नेहक', subBlockOrder: 1 },
          { id: 'l2', emoji: '⚽', hook: 'बकमिन्स्टरफुलरीन (C₆₀) & यूरिया', detail: 'फुलरीन फुटबॉल आकार; वोहलर ने 1828 में प्रथम कार्बनिक यूरिया बनाया', subBlockOrder: 1 },
          { id: 'l3', emoji: '⛽', hook: 'एल्केन, एल्कीन व एल्काइन सूत्र', detail: 'एल्केन CₙH₂ₙ₊₂ (संतृप्त), एल्कीन CₙH₂ₙ, एल्काइन CₙH₂ₙ₋₂', subBlockOrder: 1 },
        ],
      },
      {
        id: 'b2',
        title: 'बहुलक (Polymers), रबर व कांच',
        emoji: '🧪',
        color: '#7C3AED',
        summary: 'टेफ्लॉन, बैकेलाइट, PVC व वल्कनीकरण',
        wikiQuery: 'Polymer',
        leaves: [
          { id: 'l4', emoji: '🍳', hook: 'टेफ्लॉन, बैकेलाइट & PVC', detail: 'नॉन-स्टिक बर्तन में टेफ्लॉन; स्विच/हैंडल थर्मोसेटिंग बैकेलाइट', subBlockOrder: 2 },
          { id: 'l5', emoji: '🛞', hook: 'प्राकृतिक रबर (आइसोप्रीन)', detail: 'सल्फर मिलाकर गर्म करने (वल्कनीकरण) से रबर कठोर व टिकाऊ बनता', subBlockOrder: 2 },
          { id: 'l6', emoji: '🥛', hook: 'कांच प्रकार (पायरेक्स/फ्लिंट)', detail: 'प्रयोगशाला उपकरण में पायरेक्स कांच; लेंस में फ्लिंट कांच', subBlockOrder: 2 },
        ],
      },
      {
        id: 'b3',
        title: 'दैनिक जीवन के रसायन व प्रदूषक',
        emoji: '🏭',
        color: '#4F46E5',
        summary: 'LPG/CNG, सोडा जल, ग्रीनहाउस गैसें व प्रदूषक',
        wikiQuery: 'Liquefied petroleum gas',
        leaves: [
          { id: 'l7', emoji: '🔥', hook: 'LPG (ब्यूटेन+प्रोपेन) & CNG (मीथेन)', detail: 'LPG रिसाव गंध हेतु एथिल मर्कैप्टन; सोडा बोतल में उच्च दाब CO₂', subBlockOrder: 3 },
          { id: 'l8', emoji: '😂', hook: 'लाफिंग गैस, शुष्क बर्फ & अमोनिया', detail: 'N₂O हँसाने वाली गैस; ठोस CO₂ शुष्क बर्फ; हैबर विधि अमोनिया', subBlockOrder: 3 },
          { id: 'l9', emoji: '🌍', hook: 'जल प्रदूषक, अम्ल वर्षा & ओजोन', detail: 'लेड/आर्सेनिक/पारा जल प्रदूषक; ताजमहल पीलापन SO₂ अम्ल वर्षा से', subBlockOrder: 3 },
        ],
      },
    ],
    mnemonic: {
      code: 'हाइड्रोकार्बन सूत्र ट्रिक: "सटा के दो जोड़ो (एल्केन +2), हटाओ दो (एल्कीन 0), घटाओ दो (एल्काइन -2)"',
      expanded: [
        'एल्**के**न (एकल बंध, संतृप्त): **CₙH₂ₙ₊₂** (जैसे मीथेन CH₄)',
        'एल्**की**न (द्वि-बंध): **CₙH₂ₙ** (जैसे एथीन C₂H₄)',
        'एल्**काइ**न (त्रि-बंध): **CₙH₂ₙ₋₂** (जैसे एसिटिलीन C₂H₂ — वेल्डिंग/फल पकाने में)',
      ],
    },
    comparison: {
      leftTitle: 'थर्मोप्लास्टिक (पुनः ढाला जा सके)',
      rightTitle: 'थर्मोसेटिंग प्लास्टिक (एक बार सेट)',
      rows: [
        { label: 'गर्म करने पर गुण व उदाहरण', left: 'गर्म करने पर नरम हो जाता: **पॉलीथीन, PVC, पॉलीस्टाइरीन, टेफ्लॉन**', right: 'गर्म करने पर भी नहीं पिघलता: **बैकेलाइट, मेलामाइन**', revealMask: true },
        { label: 'LPG बनाम CNG बनाम बायोगैस', left: 'LPG: मुख्यतः **ब्यूटेन + प्रोपेन** (तरलीकृत पेट्रोलियम गैस)', right: 'CNG व गोबर गैस: मुख्यतः **मीथेन (CH₄ ~85–90%)**', revealMask: true },
        { label: 'ग्रीनहाउस बनाम ओजोन क्षरण', left: 'ग्रीनहाउस (ग्लोबल वार्मिंग): CO₂, CH₄, जलवाष्प, N₂O', right: 'ओजोन परत (O₃) क्षरण: **CFC (क्लोरोफ्लोरोकार्बन)** — मॉन्ट्रियल प्रोटोकॉल' },
      ],
    },
    traps: [
      {
        confusedA: 'पेयजल और सोडा बोतलों को उच्च दाब पर क्यों सील करते हैं?',
        factA: 'हेनरी नियम अनुसार दाब बढ़ाने पर **CO₂ गैस की द्रव में विलेयता (Solubility)** बढ़ जाती है।',
        confusedB: 'हवाई जहाज के टायरों में कौन-सी गैस भरी जाती है?',
        factB: 'कम तापीय प्रसार व अक्रिय गुण के कारण **नाइट्रोजन (N₂)** गैस भरी जाती है (हीलियम मुख्यतः गुब्बारों में)।',
      },
    ],
    timelines: [
      { marker: '1828', title: 'प्रथम प्रयोगशाला कार्बनिक यौगिक', fact: 'फ्रेडरिक वोहलर ने अकार्बनिक अमोनियम सायनेट से **यूरिया (NH₂CONH₂)** बनाया।' },
      { marker: '1987', title: 'मॉन्ट्रियल प्रोटोकॉल', fact: 'ओजोन परत की रक्षा हेतु CFC जैसे पदार्थों पर प्रतिबंध लगाने की ऐतिहासिक संधि।' },
      { marker: '2001', title: 'स्टॉकहोम कन्वेंशन (POPs)', fact: 'स्थायी कार्बनिक प्रदूषकों (जैसे DDT, डाइऑक्सिन) को नियंत्रित करने की वैश्विक संधि।' },
    ],
  },

  // ======================== ECONOMY & COMPUTER (CURATED ZERO-LEVEL PACKS) ========================
  eco_basics_gdp_planning: {
    branches: [
      {
        id: 'b1',
        title: 'अर्थव्यवस्था क्षेत्रक व मांग नियम',
        emoji: '🏭',
        color: '#0E7490',
        summary: 'प्राथमिक, द्वितीयक, तृतीयक व वक्र सिद्धांत',
        wikiQuery: 'Gross domestic product',
        leaves: [
          { id: 'l1', emoji: '🌾', hook: '3 क्षेत्रक (कृषि/उद्योग/सेवा)', detail: 'प्राथमिक सर्वाधिक रोजगार; तृतीयक (सेवा) सर्वाधिक ~54% GDP योगदान', subBlockOrder: 1 },
          { id: 'l2', emoji: '📈', hook: 'मांग नियम व गिफिन/वेबलेन', detail: 'गिफिन वस्तुओं में कीमत बढ़ने पर मांग बढ़ती; लॉरेंज वक्र असमानता मापे', subBlockOrder: 1 },
          { id: 'l3', emoji: '🔓', hook: '1991 LPG सुधार व RTI 2005', detail: 'उदारीकरण-निजीकरण-वैश्वीकरण (मनमोहन-राव); BPL परिवार को RTI निःशुल्क', subBlockOrder: 1 },
        ],
      },
      {
        id: 'b2',
        title: 'राष्ट्रीय आय — GDP, GNP, NNP',
        emoji: '💹',
        color: '#0284C7',
        summary: 'घरेलू बनाम राष्ट्रीय आय व दादाभाई नौरोजी',
        wikiQuery: 'Gross national product',
        leaves: [
          { id: 'l4', emoji: '🌐', hook: 'GDP vs GNP (NFIA अंतर)', detail: 'GNP = GDP + विदेश से शुद्ध आय; NNP = GNP − मूल्यह्रास', subBlockOrder: 2 },
          { id: 'l5', emoji: '📊', hook: 'प्रथम आय गणना व CSO/NSO', detail: 'दादाभाई नौरोजी (1867–68, ₹20); वर्तमान में NSO राष्ट्रीय आय गणना करे', subBlockOrder: 2 },
        ],
      },
      {
        id: 'b3',
        title: 'पंचवर्षीय योजनाएँ, NITI व गरीबी',
        emoji: '📋',
        color: '#0369A1',
        summary: '1st से 12वीं योजना, नीति आयोग व समितियाँ',
        wikiQuery: 'NITI Aayog',
        leaves: [
          { id: 'l6', emoji: '🏗️', hook: '1st (हेरोड) & 2nd (महालनोबिस)', detail: '1st (1951–56) कृषि; 2nd (1956–61) भारी उद्योग (भिलाई/राउरकेला)', subBlockOrder: 3 },
          { id: 'l7', emoji: '🏛️', hook: 'NITI आयोग (1 जन 2015)', detail: 'योजना आयोग की जगह थिंक टैंक; अध्यक्ष प्रधानमंत्री (सहकारी संघवाद)', subBlockOrder: 3 },
          { id: 'l8', emoji: '📉', hook: 'गरीबी समितियाँ व प्रच्छन्न बेरोजगारी', detail: 'तेंदुलकर व रंगराजन (NSSO/फिशर) गरीबी; कृषि में प्रच्छन्न बेरोजगारी', subBlockOrder: 3 },
        ],
      },
    ],
    mnemonic: {
      code: 'योजना अवकाश ट्रिक: "पहला 3 साल (1966–69), दूसरा रोलिंग (1978–80), तीसरा LPG (1990–92)"',
      expanded: [
        '**1st (1951–56):** हेरोड-डोमर (कृषि, भाखड़ा-हीराकुंड) | **2nd (1956–61):** पी.सी. महालनोबिस (इस्पात कारखाने)',
        '**3rd (1961–66):** गाडगिल (चीन-पाक युद्ध, अकाल) ➔ **तीन वार्षिक योजना अवकाश (1966–69)** (हरित क्रांति शुरू)',
        '**5th (1974–79):** गरीबी हटाओ (केवल 4 वर्ष चली) | **12th (2012–17):** अंतिम पंचवर्षीय योजना',
      ],
    },
    comparison: {
      leftTitle: 'GDP (सकल घरेलू उत्पाद)',
      rightTitle: 'GNP (सकल राष्ट्रीय उत्पाद)',
      rows: [
        { label: 'गणना सीमा', left: 'देश की **भौगोलिक सीमा** के भीतर कुल अंतिम वस्तु-सेवा मूल्य', right: 'देश के **नागरिकों** द्वारा (देश+विदेश) उत्पादित कुल मूल्य', revealMask: true },
        { label: 'सूत्र संबंध', left: 'GDP = C + I + G + (X − M)', right: 'GNP = GDP + NFIA (विदेश से प्राप्त शुद्ध साधन आय)', revealMask: true },
        { label: 'प्रमुख आर्थिक वक्र', left: 'फिलिप्स वक्र: मुद्रास्फीति व बेरोजगारी में व्युत्क्रम संबंध', right: 'गिनी गुणांक / लॉरेंज वक्र: आय असमानता मापन' },
      ],
    },
    traps: [
      {
        confusedA: 'भारत की तीन सबसे पुरानी इस्पात परियोजनाएँ (2nd योजना) किस देश के सहयोग से बनीं?',
        factA: '**भिलाई (USSR)**, **राउरकेला (जर्मनी)** और **दुर्गापुर (ब्रिटेन)** — जबकि **बोकारो (3rd योजना)** भी USSR के सहयोग से बना।',
        confusedB: 'प्रच्छन्न बेरोजगारी (Disguised Unemployment) में सीमांत उत्पादकता कितनी होती है?',
        factB: 'आवश्यकता से अधिक श्रमिक कृषि में लगे होने से अतिरिक्त श्रमिक की सीमांत उत्पादकता **शून्य (0)** होती है।',
      },
    ],
    timelines: [
      { marker: '15 Mar 1950', title: 'योजना आयोग स्थापना', fact: 'गैर-संवैधानिक सलाहकार निकाय; पदेन अध्यक्ष प्रधानमंत्री (नेहरू प्रथम)।' },
      { marker: '1991 (LPG)', title: 'नई आर्थिक नीति सुधार', fact: 'वित्त मंत्री डॉ. मनमोहन सिंह व PM पी.वी. नरसिम्हा राव के नेतृत्व में उदारीकरण।' },
      { marker: '01 Jan 2015', title: 'नीति (NITI) आयोग गठन', fact: 'National Institution for Transforming India — बॉटम-अप सहकारी संघवाद मॉडल।' },
    ],
  },
  comp_hardware_memory_os: {
    branches: [
      {
        id: 'b1',
        title: '5 पीढ़ियाँ व CPU आर्किटेक्चर',
        emoji: '🖥️',
        color: '#0E7490',
        summary: 'वैक्यूम ट्यूब से AI, ALU व Control Unit',
        wikiQuery: 'Central processing unit',
        leaves: [
          { id: 'l1', emoji: '🕰️', hook: 'बैबेज, ENIAC व Mark I', detail: 'चार्ल्स बैबेज जनक; Mark I प्रथम विद्युत-यांत्रिक; ENIAC प्रथम इलेक्ट्रॉनिक', subBlockOrder: 1 },
          { id: 'l2', emoji: '⚙️', hook: '5 पीढ़ियाँ (VT ➔ TR ➔ IC ➔ MP ➔ AI)', detail: '1st वैक्यूम, 2nd ट्रांजिस्टर, 3rd IC चिप, 4th माइक्रोप्रोसेसर, 5th ULSI', subBlockOrder: 1 },
          { id: 'l3', emoji: '🧠', hook: 'CPU (ALU + CU + रजिस्टर)', detail: 'ALU गणितीय-तार्किक गणना करे; Control Unit सभी निर्देश समन्वित करे', subBlockOrder: 1 },
        ],
      },
      {
        id: 'b2',
        title: 'मेमोरी पदानुक्रम व डेटा इकाइयाँ',
        emoji: '💾',
        color: '#0284C7',
        summary: 'रजिस्टर, कैश, RAM, ROM व 1024 इकाइयाँ',
        wikiQuery: 'Random-access memory',
        leaves: [
          { id: 'l4', emoji: '⚡', hook: 'गति क्रम: रजिस्टर > कैश > RAM', detail: 'कैश मेमोरी CPU व RAM के बीच सबसे तेज बफर है', subBlockOrder: 2 },
          { id: 'l5', emoji: '🔋', hook: 'RAM (Volatile) vs ROM (Non-Volatile)', detail: 'बिजली जाने पर RAM डेटा मिटे; ROM में BIOS सुरक्षित रहता', subBlockOrder: 2 },
          { id: 'l6', emoji: '🔢', hook: '4 बिट = निबल, 8 बिट = बाइट', detail: '1024 Byte = 1 KB, 1024 KB = 1 MB, 1024 MB = 1 GB', subBlockOrder: 2 },
        ],
      },
      {
        id: 'b3',
        title: 'इनपुट-आउटपुट, OS व अनुवादक',
        emoji: '🖨️',
        color: '#0369A1',
        summary: 'डिवाइस ड्राइवर, Linux, BIOS व कम्पाइलर',
        wikiQuery: 'Operating system',
        leaves: [
          { id: 'l7', emoji: '🖱️', hook: 'इनपुट vs आउटपुट उपकरण', detail: 'स्कैनर/MICR/OCR/बारकोड इनपुट; प्रिंटर/प्लॉटर/मॉनिटर आउटपुट', subBlockOrder: 3 },
          { id: 'l8', emoji: '🐧', hook: 'OS, डिवाइस ड्राइवर & बूटिंग', detail: 'डिवाइस ड्राइवर OS-हार्डवेयर जोड़े; Linux ओपन-सोर्स; BIOS POST जांचे', subBlockOrder: 3 },
          { id: 'l9', emoji: '🔄', hook: 'कम्पाइलर vs इंटरप्रेटर & EBCDIC', detail: 'कम्पाइलर पूरा प्रोग्राम एक साथ; इंटरप्रेटर पंक्ति-दर-पंक्ति बदले', subBlockOrder: 3 },
        ],
      },
    ],
    mnemonic: {
      code: 'मेमोरी स्पीड पिरामिड: "र-कै-रै-रो-हा" (Register > Cache > RAM > ROM > Hard Disk)',
      expanded: [
        'सबसे तेज और महंगी (छोटी): **रजिस्टर** (CPU के भीतर) ➔ **कैश (SRAM)**',
        'मुख्य अस्थायी: **RAM** (DRAM/SRAM — बिजली बंद तो डेटा गायब)',
        'स्थायी (Non-Volatile): **ROM / PROM / EPROM / EEPROM** तथा **SSD / HDD**',
      ],
    },
    comparison: {
      leftTitle: 'RAM (Random Access Memory)',
      rightTitle: 'ROM / Secondary Storage',
      rows: [
        { label: 'अस्थिरता (Volatility)', left: '**वोलेटाइल (अस्थायी)** — कंप्यूटर बंद होने पर डेटा नष्ट', right: '**नॉन-वोलेटाइल (स्थायी)** — डेटा सुरक्षित रहता है (BIOS/HDD)', revealMask: true },
        { label: 'SRAM बनाम DRAM', left: 'SRAM (फ्लिप-फ्लॉप, तेज, कैश में प्रयुक्त, रिफ्रेश नहीं)', right: 'DRAM (कैपेसिटर, बार-बार रिफ्रेश की जरूरत)', revealMask: true },
        { label: 'कम्पाइलर बनाम इंटरप्रेटर', left: 'कम्पाइलर: पूरे कोड को एक साथ मशीन भाषा (.exe) में बदलता', right: 'इंटरप्रेटर: कोड को एक-एक लाइन (Line-by-Line) चलाता (Python)' },
      ],
    },
    traps: [
      {
        confusedA: 'कौन-सा इनपुट व आउटपुट दोनों की तरह काम करता है?',
        factA: '**टचस्क्रीन, मॉडेम (Modem), हेडसेट व फैक्स मशीन** दोनों (I/O) के रूप में काम करते हैं; **प्लॉटर** केवल आउटपुट है।',
        confusedB: 'कंप्यूटर बूटिंग के समय Cold Boot और Warm Boot में क्या अंतर है?',
        factB: 'बंद कंप्यूटर को पावर बटन से चालू करना **Cold Boot**; चलते हुए सिस्टम को Restart (Ctrl+Alt+Del) करना **Warm Boot** है।',
      },
    ],
    timelines: [
      { marker: 'Gen 1–2', title: '1940–63: वैक्यूम ट्यूब ➔ ट्रांजिस्टर', fact: 'ENIAC/UNIVAC मशीनी भाषा (0/1) से असेंबली व COBOL/FORTRAN की ओर बढ़े।' },
      { marker: 'Gen 3–4', title: '1964–90: IC चिप ➔ माइक्रोप्रोसेसर', fact: 'जैक किल्बी की सिलिकॉन IC चिप व Intel 4004 माइक्रोप्रोसेसर ने PC क्रांति लाई।' },
      { marker: 'Gen 5', title: 'ULSI, क्वांटम व AI युग', fact: 'समानांतर प्रोसेसिंग, प्राकृतिक भाषा (NLP) व सुपरकंप्यूटर (PARAM/ऐरावत)।' },
    ],
  },
  comp_network_office_cyber: {
    branches: [
      {
        id: 'b1',
        title: 'नेटवर्क, टोपोलॉजी, OSI व प्रोटोकॉल',
        emoji: '🌐',
        color: '#0E7490',
        summary: 'LAN/WAN, OSI 7 परतें, HTTP, SMTP, DNS',
        wikiQuery: 'OSI model',
        leaves: [
          { id: 'l1', emoji: '🕸️', hook: 'LAN, MAN, WAN & टोपोलॉजी', detail: 'LAN भवन सीमित (ईथरनेट); स्टार टोपोलॉजी में केंद्रीय हब/स्विच', subBlockOrder: 1 },
          { id: 'l2', emoji: '🍰', hook: 'OSI 7 परतें व राउटर/IP', detail: 'राउटर नेटवर्क परत (Layer 3) पर; IPv4 32-बिट व IPv6 128-बिट', subBlockOrder: 1 },
          { id: 'l3', emoji: '📬', hook: 'HTTP, SMTP, POP3, FTP, DNS', detail: 'SMTP (25) ईमेल भेजे; POP3/IMAP प्राप्त करे; DNS डोमेन को IP बदले', subBlockOrder: 1 },
        ],
      },
      {
        id: 'b2',
        title: 'MS Word, Excel व शॉर्टकट कुंजियाँ',
        emoji: '⌨️',
        color: '#0284C7',
        summary: 'Ctrl शॉर्टकट, F1–F12 व Excel सूत्र',
        wikiQuery: 'Microsoft Excel',
        leaves: [
          { id: 'l4', emoji: '✂️', hook: 'Ctrl+Z, Y, H, K, F व P', detail: 'Z Undo, Y Redo, H Replace, K Hyperlink, X Cut, V Paste', subBlockOrder: 2 },
          { id: 'l5', emoji: '🔑', hook: 'फंक्शन कुंजियाँ (F1–F12)', detail: 'F1 Help, F2 Rename/Cell Edit, F5 Slide Show/Refresh, F7 Spell Check', subBlockOrder: 2 },
          { id: 'l6', emoji: '📊', hook: 'MS Excel सूत्र (=, SUM, COUNT)', detail: 'हर फॉर्मूला "=" चिह्न से शुरू; Ctrl+; आज की तारीख डाले', subBlockOrder: 2 },
        ],
      },
      {
        id: 'b3',
        title: 'साइबर सुरक्षा व डिजिटल खतरा',
        emoji: '🛡️',
        color: '#0369A1',
        summary: 'ट्रोजन, रैंसमवेयर, फिशिंग, फ़ायरवॉल व कुकीज़',
        wikiQuery: 'Firewall (computing)',
        leaves: [
          { id: 'l7', emoji: '🐴', hook: 'ट्रोजन, वॉर्म & रैंसमवेयर', detail: 'ट्रोजन वैध ऐप बन छिपे; वॉर्म स्व-प्रतिकृति बनाए; रैंसमवेयर फिरौती माँगे', subBlockOrder: 3 },
          { id: 'l8', emoji: '🎣', hook: 'फिशिंग, स्पूफिंग & कुकीज़', detail: 'फिशिंग नकली ईमेल से पासवर्ड चुराए; कुकीज़ ब्राउज़र सत्र डेटा रखें', subBlockOrder: 3 },
          { id: 'l9', emoji: '🧱', hook: 'फ़ायरवॉल व डिस्क डीफ़्रेग्मेंटर', detail: 'फ़ायरवॉल अनधिकृत ट्रैफिक रोके; डीफ़्रेग्मेंटर स्टोरेज ऑप्टिमाइज़ करे', subBlockOrder: 3 },
        ],
      },
    ],
    mnemonic: {
      code: 'OSI 7 परत ट्रिक (नीचे से ऊपर): "प्यारे दोस्त ने तुम से प्यार किया" (Physical ➔ Data ➔ Network ➔ Transport ➔ Session ➔ Presentation ➔ Application)',
      expanded: [
        '1. **P**hysical (केबल/हब) ➔ 2. **D**ata Link (MAC/स्विच) ➔ 3. **N**etwork (IP/राउटर)',
        '4. **T**ransport (TCP/UDP) ➔ 5. **S**ession ➔ 6. **P**resentation (SSL) ➔ 7. **A**pplication (HTTP/SMTP)',
      ],
    },
    comparison: {
      leftTitle: 'इंटरनेट प्रोटोकॉल (पोर्ट सहित)',
      rightTitle: 'MS Office शॉर्टकट कीज़ (अति महत्वपूर्ण)',
      rows: [
        { label: 'वेब व फाइल ट्रांसफर', left: 'HTTP (80) / HTTPS (443, SSL सुरक्षित) | FTP (20/21)', right: 'Ctrl + K = **हाइपरलिंक** | Ctrl + H = **Find & Replace**', revealMask: true },
        { label: 'ईमेल प्रोटोकॉल', left: 'भेजने हेतु: **SMTP (25)** | प्राप्त करने हेतु: **POP3 / IMAP**', right: 'Ctrl + Shift + N = नया फोल्डर/Incognito | Alt + F4 = विंडो बंद', revealMask: true },
        { label: 'पता पहचान (IP vs MAC)', left: 'IP पता = तार्किक पता (32-बिट IPv4); MAC = 48-बिट भौतिक पता', right: 'F2 = सेल/फाइल एडिट | F5 = स्लाइड शो | F12 = Save As' },
      ],
    },
    traps: [
      {
        confusedA: 'ब्राउज़र के एड्रेस बार में लिखा "https://" और "http://" में "S" का क्या अर्थ है?',
        factA: '"S" का अर्थ **Secure** (SSL/TLS एन्क्रिप्शन) है; यह डेटा को एन्क्रिप्ट करके सुरक्षित रखता है।',
        confusedB: 'MS Word में Shift + F3 तथा Ctrl + Y का क्या कार्य है?',
        factB: '**Shift + F3** अक्षरों का Case (UPPER/lower/Title) बदलता है और **Ctrl + Y** Redo (पिछला कार्य दोहराना) करता है।',
      },
    ],
    timelines: [
      { marker: '1969 (ARPANET)', title: 'इंटरनेट की शुरुआत', fact: 'अमेरिकी रक्षा विभाग द्वारा पैकेट स्विचिंग नेटवर्क ARPANET शुरू (TCP/IP विंट सर्फ)।' },
      { marker: '1989 (WWW)', title: 'टिम बर्नर्स-ली द्वारा WWW', fact: 'CERN में HTML, HTTP और पहला वेब ब्राउज़र WorldWideWeb विकसित।' },
      { marker: 'IT Act 2000', title: 'भारत का साइबर कानून', fact: 'गृह मंत्रालय के अधीन I4C (भारतीय साइबर अपराध समन्वय केंद्र) डिजिटल सुरक्षा संभालता है।' },
    ],
  },

  // ======================== STATIC GK (3 MISSING CURATED PACKS) ========================
  stat_awards_books_sports: {
    branches: [
      {
        id: 'b1',
        title: 'भारत रत्न, पद्म, ज्ञानपीठ व नोबेल',
        emoji: '🏅',
        color: '#B45309',
        summary: 'सर्वोच्च नागरिक व साहित्य-विज्ञान सम्मान',
        wikiQuery: 'Bharat Ratna',
        leaves: [
          { id: 'l1', emoji: '🇮🇳', hook: 'भारत रत्न (1954 से शुरू)', detail: 'प्रथम: राजगोपालाचारी, राधाकृष्णन, सी.वी. रमन; 2024: 5 विभूतियाँ', subBlockOrder: 1 },
          { id: 'l2', emoji: '🌍', hook: 'नोबेल पुरस्कार (1901, 6 क्षेत्र)', detail: 'टैगोर (1913 गीतांजलि), रमन (1930), अमर्त्य सेन (1998 अर्थशास्त्र)', subBlockOrder: 1 },
          { id: 'l3', emoji: '📚', hook: 'ज्ञानपीठ, बुकर व दादासाहब फाल्के', detail: 'ज्ञानपीठ 1965 (जी. शंकर कुरुप); प्रथम फाल्के देविका रानी (1969)', subBlockOrder: 1 },
        ],
      },
      {
        id: 'b2',
        title: 'प्रसिद्ध पुस्तकें, आत्मकथाएँ व भाषाएँ',
        emoji: '📖',
        color: '#D97706',
        summary: 'प्राचीन ग्रंथ, राष्ट्रीय गीत व आधुनिक उपन्यास',
        wikiQuery: 'Gitanjali',
        leaves: [
          { id: 'l4', emoji: '📜', hook: 'प्राचीन व ऐतिहासिक पुस्तकें', detail: 'अर्थशास्त्र (चाणक्य), राजतरंगिणी (कल्हण), अष्टाध्यायी (पाणिनि), पंचतंत्र', subBlockOrder: 2 },
          { id: 'l5', emoji: '✍️', hook: 'आत्मकथाएँ व स्वतंत्रता ग्रंथ', detail: 'डिस्कवरी ऑफ इंडिया (नेहरू), विंग्स ऑफ फायर (कलाम), गीता रहस्य (तिलक)', subBlockOrder: 2 },
          { id: 'l6', emoji: '🗣️', hook: 'शास्त्रीय भाषाएँ (11 भाषाएँ)', detail: '2004 तमिल पहली; 2024 में मराठी, पाली, प्राकृत, असमिया व बंगाली जुड़ीं', subBlockOrder: 2 },
        ],
      },
      {
        id: 'b3',
        title: 'खेल ट्रॉफी, शब्दावली व खिलाड़ी संख्या',
        emoji: '🏆',
        color: '#92400E',
        summary: 'फुटबॉल-हॉकी-बैडमिंटन कप व प्रमुख शब्दावली',
        wikiQuery: 'Durand Cup',
        leaves: [
          { id: 'l7', emoji: '⚽', hook: 'डूरंड, संतोष, थॉमस व उबेर कप', detail: 'डूरंड/संतोष फुटबॉल; थॉमस (पुरुष)/उबेर (महिला) बैडमिंटन; डेविस टेनिस', subBlockOrder: 3 },
          { id: 'l8', emoji: '🏑', hook: 'रंगास्वामी, अजलान शाह व रणजी', detail: 'रंगास्वामी/आगा खां हॉकी; रणजी/दिलीप/ईरानी ट्रॉफी क्रिकेट से', subBlockOrder: 3 },
          { id: 'l9', emoji: '♟️', hook: 'खिलाड़ी संख्या व खेल शब्द', detail: 'बास्केटबॉल 5, वॉलीबॉल 6, कबड्डी 7, बेसबॉल 9; गैम्बिट शतरंज से', subBlockOrder: 3 },
        ],
      },
    ],
    mnemonic: {
      code: 'कप-ट्रॉफी ट्रिक: "फुटबॉल = संतोष में डूरंड-रोवर्स" | "बैडमिंटन = थॉमस उबेर की सुदीरमन"',
      expanded: [
        '**फुटबॉल:** डूरंड कप (एशिया का सबसे पुराना 1888), संतोष ट्रॉफी, रोवर्स कप, सुब्रतो कप',
        '**बैडमिंटन:** थॉमस कप (पुरुष), उबेर कप (महिला), सुदीरमन कप (मिश्रित)',
        '**हॉकी:** मेजर ध्यानचंद ट्रॉफी, अजलान शाह कप, रंगास्वामी, बेगम रसूल ट्रॉफी',
      ],
    },
    comparison: {
      leftTitle: 'भारत के प्रमुख नोबेल विजेता',
      rightTitle: 'प्रसिद्ध खिलाड़ियों की आत्मकथाएँ',
      rows: [
        { label: 'साहित्य व भौतिकी', left: 'रवींद्रनाथ टैगोर (1913 साहित्य), सी.वी. रमन (1930 भौतिकी)', right: 'सचिन तेंदुलकर: **Playing It My Way**', revealMask: true },
        { label: 'चिकित्सा, शांति व अर्थशास्त्र', left: 'खुराना (1968), मदर टेरेसा (1979), अमर्त्य सेन (1998), सत्यार्थी (2014)', right: 'मिल्खा सिंह: **The Race of My Life** | मैरी कॉम: **Unbreakable**', revealMask: true },
        { label: 'खेल रत्न (1991–92)', left: 'प्रथम: **विश्वनाथन आनंद**; 2024–25 में मनु भाकर, डी. गुकेश आदि', right: 'सौरव गांगुली: **A Century Is Not Enough** | रैना: **Believe**' },
      ],
    },
    traps: [
      {
        confusedA: 'भारत की 11 शास्त्रीय भाषाएँ कौन-सी हैं?',
        factA: 'तमिल (2004), संस्कृत, कन्नड़, तेलुगु, मलयालम, ओडिया के बाद अक्तूबर 2024 में **मराठी, पाली, प्राकृत, असमिया, बंगाली** जुड़कर कुल **11** हो गईं (संवर्धन: CIIL मैसूर)।',
        confusedB: 'ग्रैमी पुरस्कार और पुलित्जर पुरस्कार किस क्षेत्र में मिलते हैं?',
        factB: '**ग्रैमी = संगीत** (रिकी केज, तन्वी शाह) तथा **पुलित्जर = पत्रकारिता व साहित्य**।',
      },
    ],
    timelines: [
      { marker: '1901', title: 'नोबेल पुरस्कार प्रारंभ', fact: 'अल्फ्रेड नोबेल की वसीयत से स्टॉकहोम (शांति ओस्लो में); अर्थशास्त्र 1969 में जुड़ा।' },
      { marker: '1954', title: 'भारत रत्न व पद्म पुरस्कार', fact: 'पद्म विभूषण > पद्म भूषण > पद्म श्री; मरणोपरांत प्रथम भारत रत्न लाल बहादुर शास्त्री (1966)।' },
      { marker: '2024–25 Nobel', title: 'साहित्य नोबेल (हान कांग 2024)', fact: '2024 साहित्य हान कांग (दक्षिण कोरिया) व 2025 लास्ज़लो क्रास्ज़नाहोरकाई (हंगरी) से जुड़े प्रश्न।' },
    ],
  },
  stat_orgs_unesco_monuments: {
    branches: [
      {
        id: 'b1',
        title: 'UN व प्रमुख अंतर्राष्ट्रीय मुख्यालय',
        emoji: '🇺🇳',
        color: '#B45309',
        summary: 'जिनेवा, न्यूयॉर्क, पेरिस, वाशिंगटन व BRICS/SCO',
        wikiQuery: 'United Nations',
        leaves: [
          { id: 'l1', emoji: '🕊️', hook: 'संयुक्त राष्ट्र (24 अक्टू 1945)', detail: '6 अंग (ICJ द हेग में, शेष 5 न्यूयॉर्क); 6 आधिकारिक भाषाएँ', subBlockOrder: 1 },
          { id: 'l2', emoji: '🇨🇭', hook: 'जिनेवा बनाम वाशिंगटन मुख्यालय', detail: 'जिनेवा: WHO/WTO/ILO; वाशिंगटन DC: IMF और World Bank', subBlockOrder: 1 },
          { id: 'l3', emoji: '🤝', hook: 'UNESCO, SAARC, ASEAN, SCO', detail: 'UNESCO पेरिस; SAARC काठमांडू; ASEAN जकार्ता; SCO बीजिंग', subBlockOrder: 1 },
        ],
      },
      {
        id: 'b2',
        title: 'भारत के 43+ UNESCO स्थल व मंदिर',
        emoji: '🏛️',
        color: '#D97706',
        summary: '1983 से मोइदाम (असम) तक विश्व धरोहरें',
        wikiQuery: 'List of World Heritage Sites in India',
        leaves: [
          { id: 'l4', emoji: '🕌', hook: 'प्रथम 4 UNESCO स्थल (1983)', detail: 'अजंता, एलोरा (महाराष्ट्र), ताजमहल व आगरा किला (UP) एक साथ जुड़े', subBlockOrder: 2 },
          { id: 'l5', emoji: '🛕', hook: 'नवीनतम (40–43वें) धरोहर स्थल', detail: 'धोलावीरा, रामप्पा, शांतिनिकेतन, होयसला मंदिर, 43वाँ मोइदाम (असम)', subBlockOrder: 2 },
          { id: 'l6', emoji: '🔔', hook: 'प्रसिद्ध मंदिर (कोणार्क/मीनाक्षी)', detail: 'कोणार्क सूर्य मंदिर (ब्लैक पैगोडा), मीनाक्षी (मदुरै), कामाख्या (गुवाहाटी)', subBlockOrder: 2 },
        ],
      },
      {
        id: 'b3',
        title: 'भारतीय अनुसंधान व ऐतिहासिक संस्थान',
        emoji: '🔭',
        color: '#92400E',
        summary: 'BARC, ISRO, कटक-शिमला-करनाल संस्थान',
        wikiQuery: 'Bhabha Atomic Research Centre',
        leaves: [
          { id: 'l7', emoji: '⚛️', hook: 'BARC, ISRO, DRDO & RBI', detail: 'BARC ट्रॉम्बे (मुंबई); ISRO बेंगलुरु; DRDO नई दिल्ली; NEERI नागपुर', subBlockOrder: 3 },
          { id: 'l8', emoji: '🌾', hook: 'कृषि संस्थान जोड़ी (कटक/शिमला)', detail: 'चावल कटक; आलू शिमला; डेयरी करनाल; गन्ना लखनऊ; वन देहरादून', subBlockOrder: 3 },
          { id: 'l9', emoji: '📜', hook: 'सर्वेंट्स ऑफ इंडिया सोसाइटी', detail: '1905 में गोपाल कृष्ण गोखले ने द्रविड़, देवधर, पटवर्धन संग बनाई', subBlockOrder: 3 },
        ],
      },
    ],
    mnemonic: {
      code: 'मुख्यालय शॉर्टकट: "पैसे = वाशिंगटन (IMF/WB)" | "स्वास्थ्य-श्रम-व्यापार = जिनेवा (WHO/ILO/WTO)" | "संस्कृति = पेरिस (UNESCO)"',
      expanded: [
        '**न्यूयॉर्क:** UN मुख्य भवन, UNICEF, UNDP, UN-Women',
        '**वियना (ऑस्ट्रिया):** IAEA (परमाणु ऊर्जा), OPEC (पेट्रोलियम देश)',
        '**रोम (इटली):** FAO (खाद्य एवं कृषि संगठन) | **द हेग:** अंतरराष्ट्रीय न्यायालय (ICJ — 15 न्यायाधीश, 9 वर्ष कार्यकाल)',
      ],
    },
    comparison: {
      leftTitle: 'सांस्कृतिक बनाम प्राकृतिक UNESCO स्थल',
      rightTitle: 'प्रमुख कृषि/वैज्ञानिक अनुसंधान केंद्र',
      rows: [
        { label: 'मिश्रित व प्राकृतिक स्थल', left: 'एकमात्र **मिश्रित**: कंचनजंघा (सिक्किम); **प्राकृतिक**: काजीरंगा, केवलादेव, मानस, नंदादेवी', right: 'चावल अनुसंधान = कटक | वन अनुसंधान = देहरादून', revealMask: true },
        { label: 'नवीनतम शामिल (2021–24)', left: '39वाँ रामप्पा (तेलंगाना), 40वाँ धोलावीरा, 41वाँ शांतिनिकेतन, 42वाँ होयसला, 43वाँ मोइदाम', right: 'आलू = शिमला | डेयरी = करनाल | गन्ना = लखनऊ | तम्बाकू = राजमुंदरी', revealMask: true },
        { label: 'एशियाई बैंक मुख्यालय', left: 'ADB = मनीला (फिलीपींस); NDB (BRICS) = शंघाई', right: 'AIIB = बीजिंग; SAARC = काठमांडू; BIMSTEC = ढाका' },
      ],
    },
    traps: [
      {
        confusedA: 'अंतरराष्ट्रीय न्यायालय (ICJ) न्यूयॉर्क में है या द हेग में?',
        factA: 'UN के 6 अंगों में से केवल **ICJ (International Court of Justice)** का मुख्यालय **द हेग (नीदरलैंड)** में है, बाकी 5 न्यूयॉर्क में।',
        confusedB: 'कोणार्क का सूर्य मंदिर किस राजवंश ने बनवाया?',
        factB: '13वीं सदी में पूर्वी गंग वंश के राजा **नरसिंहदेव प्रथम** ने पुरी (ओडिशा) में बनवाया ("ब्लैक पैगोडा")।',
      },
    ],
    timelines: [
      { marker: '24 Oct 1945', title: 'संयुक्त राष्ट्र (UN) की स्थापना', fact: '51 संस्थापक देशों (भारत सहित) द्वारा सैन फ्रांसिस्को चार्टर से गठन; वर्तमान 193 सदस्य।' },
      { marker: '1983 (India)', title: 'भारत की प्रथम UNESCO प्रविष्टि', fact: 'ताजमहल, आगरा किला, अजंता व एलोरा गुफाएँ एक ही वर्ष विश्व धरोहर बनीं।' },
      { marker: 'Jul 2024', title: '43वाँ UNESCO स्थल — चराईदेव मोइदाम', fact: 'असम के अहोम राजवंश के शाही टीला कब्रिस्तान "मोइदाम" को विश्व धरोहर दर्जा मिला।' },
    ],
  },
  stat_days_first_misc: {
    branches: [
      {
        id: 'b1',
        title: 'जनगणना 2011 व जनसांख्यिकी',
        emoji: '📊',
        color: '#B45309',
        summary: 'साक्षरता 74.04%, लिंगानुपात 943 व घनत्व 382',
        wikiQuery: '2011 census of India',
        leaves: [
          { id: 'l1', emoji: '📖', hook: 'साक्षरता 74.04% (केरल vs बिहार)', detail: 'पुरुष 82.14%, महिला 65.46%; केरल सर्वोच्च (94%), बिहार न्यूनतम', subBlockOrder: 1 },
          { id: 'l2', emoji: '⚖️', hook: 'लिंगानुपात 943 व घनत्व 382', detail: 'केरल 1084 सर्वोच्च, हरियाणा 879 न्यूनतम; बिहार घनत्व 1106/वर्ग किमी', subBlockOrder: 1 },
          { id: 'l3', emoji: '👶', hook: 'जनसांख्यिकीय संक्रमण चरण', detail: '1921 महान विभाजक वर्ष; चरण III में निम्न जन्म व निम्न मृत्यु दर', subBlockOrder: 1 },
        ],
      },
      {
        id: 'b2',
        title: 'महत्वपूर्ण दिवस व वैज्ञानिक खोजें',
        emoji: '📅',
        color: '#D97706',
        summary: 'प्रवासी, विज्ञान, पर्यावरण, योग व संविधान दिवस',
        wikiQuery: 'International Day of Yoga',
        leaves: [
          { id: 'l4', emoji: '🗓️', hook: 'प्रमुख राष्ट्रीय दिवस जोड़ी', detail: '9 जन प्रवासी, 12 जन युवा, 25 जन मतदाता, 28 फर विज्ञान, 26 नव संविधान', subBlockOrder: 2 },
          { id: 'l5', emoji: '🌍', hook: 'विश्व पर्यावरण, जल, पृथ्वी, योग', detail: '22 मार्च जल, 22 अप्रैल पृथ्वी, 5 जून पर्यावरण, 21 जून योग, 16 सित ओजोन', subBlockOrder: 2 },
          { id: 'l6', emoji: '🔬', hook: 'आविष्कार व खोजकर्ता जोड़ी', detail: 'डायनामाइट नोबेल, एक्स-रे रॉन्टजन, रेडियम क्यूरी, पेनिसिलिन फ्लेमिंग', subBlockOrder: 2 },
        ],
      },
      {
        id: 'b3',
        title: 'प्रथम भारतीय, समाधि स्थल व प्रतीक',
        emoji: '🇮🇳',
        color: '#92400E',
        summary: 'समाधि स्थलों, उपनाम व देश-मुद्रा का संग्रह',
        wikiQuery: 'Raj Ghat and associated memorials',
        leaves: [
          { id: 'l7', emoji: '🕊️', hook: 'प्रमुख समाधि स्थल (दिल्ली)', detail: 'राजघाट (गांधी), शांतिवन (नेहरू), विजयघाट (शास्त्री), शक्तिस्थल (इंदिरा)', subBlockOrder: 3 },
          { id: 'l8', emoji: '👩', hook: 'प्रथम भारतीय महिलाएँ', detail: 'एवरेस्ट बछेंद्री पाल; इंग्लिश चैनल आरती साहा; CJI नहीं बल्कि SC फातिमा बीबी', subBlockOrder: 3 },
          { id: 'l9', emoji: '💴', hook: 'प्रमुख देश-राजधानी-मुद्रा व फसल', detail: 'जापान टोक्यो-येन; बांग्लादेश ढाका-टका; बंगाल में धान औस-अमन-बोरो', subBlockOrder: 3 },
        ],
      },
    ],
    mnemonic: {
      code: '22 तारीख के 3 पर्यावरण दिवस: "22 मार्च को जल पिया ➔ 22 अप्रैल को पृथ्वी पर चले ➔ 22 मई को जैव विविधता बचाई"',
      expanded: [
        '22 मार्च = **विश्व जल दिवस** | 22 अप्रैल = **पृथ्वी दिवस** | 22 मई = **अंतरराष्ट्रीय जैव विविधता दिवस**',
        'जनगणना 2011 के 4 रटने योग्य नंबर: **74.04%** साक्षरता · **943** लिंगानुपात · **382** घनत्व · **17.7%** दशकीय वृद्धि',
      ],
    },
    comparison: {
      leftTitle: 'जनगणना 2011 — सर्वाधिक (Top)',
      rightTitle: 'जनगणना 2011 — न्यूनतम (Bottom)',
      rows: [
        { label: 'जनसंख्या व घनत्व', left: 'जनसंख्या: **उत्तर प्रदेश** (~19.98 Cr) | घनत्व: **बिहार (1106)**', right: 'न्यूनतम जनसंख्या: **सिक्किम** | न्यूनतम घनत्व: **अरुणाचल (17)**', revealMask: true },
        { label: 'साक्षरता व लिंगानुपात', left: 'साक्षरता: **केरल (94%)** | लिंगानुपात: **केरल (1084)**', right: 'साक्षरता: **बिहार (61.8%)** | लिंगानुपात: **हरियाणा (879)**', revealMask: true },
        { label: 'राष्ट्रीय दिवस बनाम विश्व दिवस', left: 'राष्ट्रीय मतदाता: 25 जन | राष्ट्रीय अंतरिक्ष: **23 अगस्त**', right: 'विश्व स्वास्थ्य: 7 अप्रैल | मानवाधिकार: **10 दिसम्बर**' },
      ],
    },
    traps: [
      {
        confusedA: '2011 जनगणना में सर्वाधिक जनसंख्या घनत्व (Density) बिहार का है या दिल्ली का?',
        factA: 'राज्यों में **बिहार (1106/वर्ग किमी)** पहले स्थान पर है, जबकि राज्यों + केंद्र शासित प्रदेशों सहित **दिल्ली (11,320)** सर्वोच्च है।',
        confusedB: 'संसद की सबसे बड़ी वित्तीय समिति कौन-सी है?',
        factB: '**प्राक्कलन समिति (30 सदस्य — सभी लोकसभा से)**; लोक लेखा समिति में 22 (15+7) सदस्य होते हैं।',
      },
    ],
    timelines: [
      { marker: '1872 & 1881', title: 'भारत में जनगणना प्रारंभ', fact: 'लॉर्ड मेयो (1872 पहली अनियमित) व लॉर्ड रिपन (1881 पहली नियमित दशकीय जनगणना)।' },
      { marker: '1921', title: 'महान विभाजक वर्ष (Great Divide)', fact: '1911–21 दशक में भारत की जनसंख्या पहली व एकमात्र बार ऋणात्मक (-0.31%) हुई।' },
      { marker: '2011 (15वीं)', title: 'स्वतंत्र भारत की 7वीं जनगणना', fact: 'आयुक्त सी. चंद्रमौली; नारा: "हमारी जनगणना, हमारा भविष्य"।' },
    ],
  },

  // ======================== CURRENT AFFAIRS (CURATED ZERO-LEVEL PACKS) ========================
  ca_schemes_polity_econ: {
    branches: [
      {
        id: 'b1',
        title: 'प्रमुख केंद्र व राज्य योजनाएँ',
        emoji: '🏠',
        color: '#BE185D',
        summary: 'सूर्य घर, विश्वकर्मा, जनमन, ड्रोन व वय वंदना',
        wikiQuery: 'PM Vishwakarma Yojana',
        leaves: [
          { id: 'l1', emoji: '☀️', hook: 'पीएम सूर्य घर (300 यूनिट मुफ्त)', detail: '1 करोड़ घरों पर रूफटॉप सोलर व ₹78,000 तक सब्सिडी', subBlockOrder: 1 },
          { id: 'l2', emoji: '🛠️', hook: 'पीएम विश्वकर्मा व पीएम जनमन', detail: '18 पारंपरिक कारीगरों को ऋण; 75 PVTG जनजातियों हेतु जनमन', subBlockOrder: 1 },
          { id: 'l3', emoji: '👵', hook: 'आयुष्मान वय वंदना व लखपति दीदी', detail: '70+ वर्ष वरिष्ठों को ₹5 लाख बीमा; 3 करोड़ महिला उद्यमी लक्ष्य', subBlockOrder: 1 },
        ],
      },
      {
        id: 'b2',
        title: 'वैश्विक सूचकांक व भारत रैंक',
        emoji: '📊',
        color: '#DB2777',
        summary: 'HDI, हंगर, प्रेस, नवाचार व जारीकर्ता संस्था',
        wikiQuery: 'Human Development Index',
        leaves: [
          { id: 'l4', emoji: '📈', hook: 'HDI (UNDP) & ग्लोबल इनोवेशन (WIPO)', detail: 'HDI शिक्षा-स्वास्थ्य-आय पर; इनोवेशन इंडेक्स में भारत शीर्ष 40 में', subBlockOrder: 2 },
          { id: 'l5', emoji: '📰', hook: 'प्रेस स्वतंत्रता (RSF) व शांति (IEP)', detail: 'रिपोर्टर्स विदाउट बॉर्डर्स प्रेस इंडेक्स जारी करती; आइसलैंड शीर्ष पर', subBlockOrder: 2 },
          { id: 'l6', emoji: '🌐', hook: '11 शास्त्रीय भाषाएँ व केंसिंग्टन संधि', detail: 'अक्तू 2025 तक 11 शास्त्रीय भाषाएँ; UK-जर्मनी केंसिंग्टन संधि 2025', subBlockOrder: 2 },
        ],
      },
      {
        id: 'b3',
        title: 'बजट 2024–26, UPI व वित्त आयोग',
        emoji: '💳',
        color: '#9D174D',
        summary: '16वाँ वित्त आयोग, कर सुधार व डिजिटल इंडिया',
        wikiQuery: 'Unified Payments Interface',
        leaves: [
          { id: 'l7', emoji: '🏛️', hook: '16वाँ वित्त आयोग (अरविंद पनगढ़िया)', detail: 'अवधि 2026–31; अनुच्छेद 280 तहत केंद्र-राज्य कर बँटवारा सिफारिश', subBlockOrder: 3 },
          { id: 'l8', emoji: '📱', hook: 'UPI वैश्विक विस्तार (NPCI)', detail: 'फ्रांस (एफिल टावर), UAE, सिंगापुर, श्रीलंका, मॉरीशस में UPI लाइव', subBlockOrder: 3 },
          { id: 'l9', emoji: '📜', hook: 'नारी शक्ति वंदन व वन नेशन इलेक्शन', detail: '106वाँ संशोधन लोकसभा-विधानसभा में महिलाओं को 33% आरक्षण देता', subBlockOrder: 3 },
        ],
      },
    ],
    mnemonic: {
      code: 'प्रमुख सूचकांक जारीकर्ता ट्रिक: "HDI = UNDP" | "GII = WIPO" | "प्रेस = RSF" | "जेंडर गैप = WEF"',
      expanded: [
        '**UNDP:** मानव विकास सूचकांक (HDI) — 3 स्तंभ (जीवन प्रत्याशा, शिक्षा, प्रति व्यक्ति आय)',
        '**WEF:** ग्लोबल जेंडर गैप व यात्रा-पर्यटन सूचकांक | **WIPO:** ग्लोबल इनोवेशन इंडेक्स',
        '**RSF (पेरिस):** विश्व प्रेस स्वतंत्रता सूचकांक | **ट्रांसपेरेंसी इंटरनेशनल:** भ्रष्टाचार बोध सूचकांक',
      ],
    },
    comparison: {
      leftTitle: 'प्रमुख केंद्रीय योजनाएँ (2023–25)',
      rightTitle: 'प्रमुख विधेयक, संधि व वित्तीय अपडेट',
      rows: [
        { label: 'सौर ऊर्जा व कारीगर', left: 'पीएम सूर्य घर: 300 यूनिट/माह मुफ्त बिजली लक्ष्य; विश्वकर्मा: 18 शिल्प', right: '16वाँ वित्त आयोग: अध्यक्ष **डॉ. अरविंद पनगढ़िया** (2026–31)', revealMask: true },
        { label: 'जनजाति व वरिष्ठ स्वास्थ्य', left: 'पीएम जनमन: 75 PVTG समुदाय; वय वंदना: सभी 70+ आयु को ₹5 लाख बीमा', right: 'UPI ग्लोबल: फ्रांस, UAE, श्रीलंका, मॉरीशस, नेपाल, सिंगापुर में स्वीकृत', revealMask: true },
        { label: 'बजट व कर स्लैब', left: 'नमो ड्रोन दीदी: महिला SHG को कृषि ड्रोन सहायता', right: 'निर्मला सीतारमण लगातार सर्वाधिक बजट पेश करने वाली वित्त मंत्री' },
      ],
    },
    traps: [
      {
        confusedA: 'आयुष्मान वय वंदना कार्ड में आय सीमा क्या है?',
        factA: '70 वर्ष और उससे अधिक आयु के **सभी वरिष्ठ नागरिक (चाहे आय कुछ भी हो)** ₹5 लाख तक के निःशुल्क स्वास्थ्य कवर के पात्र हैं।',
        confusedB: '16वें वित्त आयोग की सिफारिशें किस अवधि के लिए लागू होंगी?',
        factB: '**1 अप्रैल 2026 से 31 मार्च 2031** (5 वर्ष) तक — पूर्व 15वें के अध्यक्ष एन.के. सिंह थे।',
      },
    ],
    timelines: [
      { marker: 'Sep 2023', title: 'पीएम विश्वकर्मा व नारी शक्ति वंदन', fact: '106वें संशोधन से 33% महिला आरक्षण व पारंपरिक कारीगरों हेतु ₹13,000 करोड़ योजना।' },
      { marker: 'Feb 2024', title: 'पीएम सूर्य घर मुफ्त बिजली योजना', fact: '1 करोड़ घरों पर रूफटॉप सोलर पैनल लगाने हेतु ₹75,021 करोड़ का परिव्यय।' },
      { marker: '2025–26', title: '11 शास्त्रीय भाषाएँ व डिजिटल भारत', fact: 'अक्तूबर 2024–25 के बीच 5 नई भाषाएँ जुड़ने से कुल 11 शास्त्रीय भाषाएँ हो गईं।' },
    ],
  },
  ca_appointments_awards: {
    branches: [
      {
        id: 'b1',
        title: 'भारत व विश्व की प्रमुख नियुक्तियाँ',
        emoji: '👔',
        color: '#BE185D',
        summary: 'RBI, CJI, ECI, SEBI व प्रथम महिला PM',
        wikiQuery: 'Reserve Bank of India',
        leaves: [
          { id: 'l1', emoji: '🏦', hook: 'RBI गवर्नर व डिप्टी गवर्नर', detail: 'संजय मल्होत्रा RBI गवर्नर; डॉ. पूनम गुप्ता डिप्टी गवर्नर नियुक्त', subBlockOrder: 1 },
          { id: 'l2', emoji: '⚖️', hook: 'प्रमुख संवैधानिक व रक्षा प्रमुख', detail: 'CJI, मुख्य चुनाव आयुक्त व CAG नियुक्ति अनुच्छेद परीक्षा में प्रमुख', subBlockOrder: 1 },
          { id: 'l3', emoji: '🇯🇵', hook: 'जापान प्रथम महिला PM (साने ताकाइची)', detail: '2025 में साने ताकाइची जापान की पहली महिला प्रधानमंत्री बनीं', subBlockOrder: 1 },
        ],
      },
      {
        id: 'b2',
        title: 'पद्म पुरस्कार, भारत रत्न व फिल्म',
        emoji: '🏅',
        color: '#DB2777',
        summary: '2024–25 के भारत रत्न, पद्म व नोबेल विजेता',
        wikiQuery: 'Padma Awards',
        leaves: [
          { id: 'l4', emoji: '🌟', hook: 'भारत रत्न 2024 (5 विभूतियाँ)', detail: 'कर्पूरी ठाकुर, एल.के. आडवाणी, चौधरी चरण सिंह, पी.वी. नरसिम्हा राव, स्वामीनाथन', subBlockOrder: 2 },
          { id: 'l5', emoji: '🎬', hook: 'दादासाहब फाल्के, बुकर व नोबेल', detail: 'मिथुन चक्रवर्ती फाल्के (2022/2024); 2024–25 साहित्य नोबेल विजेता', subBlockOrder: 2 },
          { id: 'l6', emoji: '🎭', hook: 'सांस्कृतिक परियोजना व कॉमेडी अवार्ड', detail: 'PMJVK अल्पसंख्यक विरासत भाषा संवर्धन; मकाऊ में आमिर खान सम्मानित', subBlockOrder: 2 },
        ],
      },
      {
        id: 'b3',
        title: 'G20, BRICS, COP29 व BIMSTEC',
        emoji: '🌐',
        color: '#9D174D',
        summary: 'वैश्विक शिखर सम्मेलन मेजबान व थीम 2024–25',
        wikiQuery: 'BRICS',
        leaves: [
          { id: 'l7', emoji: '🤝', hook: 'G20 (ब्राजील/द.अफ्रीका) & BRICS+', detail: 'BRICS 2024 कजान (रूस) व नए सदस्य; 2025 COP30 बेलेम (ब्राजील)', subBlockOrder: 3 },
          { id: 'l8', emoji: '🌊', hook: 'BIMSTEC बैंकॉक विजन & UN महासागर', detail: '6ठा BIMSTEC बैंकॉक विजन 2030; 2025 UN महासागर सम्मेलन फ्रांस में', subBlockOrder: 3 },
          { id: 'l9', emoji: '🐅', hook: 'काजीरंगा AI ध्वनिक निगरानी 2025', detail: 'असम के काजीरंगा में AI व निष्क्रिय ध्वनिक प्रणाली से पक्षी सर्वे', subBlockOrder: 3 },
        ],
      },
    ],
    mnemonic: {
      code: '2024 भारत रत्न 5 नाम ट्रिक: "क-अ-च-न-स्वा" (कर्पूरी · आडवाणी · चरण सिंह · नरसिम्हा राव · स्वामीनाथन)',
      expanded: [
        '**क**र्पूरी ठाकुर (बिहार जननायक) · लालकृष्ण **अ**डवाणी (वरिष्ठ नेता)',
        'चौधरी **च**रण सिंह (किसान नेता) · पी.वी. **न**रसिम्हा राव (आर्थिक सुधार PM)',
        'डॉ. एम.एस. **स्वा**मीनाथन (भारतीय हरित क्रांति के जनक)',
      ],
    },
    comparison: {
      leftTitle: 'प्रमुख शिखर सम्मेलन 2024–25',
      rightTitle: 'प्रमुख पुरस्कार एवं सम्मान',
      rows: [
        { label: 'G20 व COP सम्मेलन', left: 'G20 2024: रियो (ब्राजील) ➔ 2025: जोहान्सबर्ग (द. अफ्रीका)', right: 'COP29 (2024): **बाकू (अजरबैजान)** ➔ COP30 (2025): बेलेम (ब्राजील)', revealMask: true },
        { label: 'SCO व BRICS सम्मेलन', left: '2025 SCO शिखर सम्मेलन: **तिआनजिन (चीन)**', right: '2024 BRICS: कजान (रूस) ➔ इंडोनेशिया 10वाँ पूर्ण सदस्य', revealMask: true },
        { label: 'संयुक्त राष्ट्र व भाषा', left: '69वाँ UN CSW सत्र मार्च 2025: **न्यूयॉर्क (USA)**', right: 'विश्व सतत विकास शिखर सम्मेलन (TERI) नई दिल्ली में आयोजित' },
      ],
    },
    traps: [
      {
        confusedA: 'भारत रत्न पुरस्कार एक वर्ष में अधिकतम कितने लोगों को दिया जा सकता है?',
        factA: 'सामान्य नियम अधिकतम 3 का था, पर 1999 (4) और **2024 में 5 विभूतियों** को दिया गया (अतः नियम में विशेष अपवाद संभव)।',
        confusedB: 'COP29 और COP30 किस देश में आयोजित हुए?',
        factB: '**COP29 (2024) = बाकू, अजरबैजान** (जलवायु वित्त सम्मेलन), जबकि **COP30 (2025) = बेलेम, ब्राजील**।',
      },
    ],
    timelines: [
      { marker: 'Jan–Mar 2024', title: 'भारत रत्न 2024 (5 विभूतियाँ)', fact: 'अब तक कुल 53 व्यक्तियों को भारत रत्न दिया जा चुका है (प्रथम 1954 में 3)।' },
      { marker: 'Oct–Nov 2024', title: 'कजान BRICS व बाकू COP29', fact: 'BRICS विस्तार (मिस्र, इथियोपिया, ईरान, UAE, इंडोनेशिया) व जलवायु वित्त समझौता।' },
      { marker: '2025 Summits', title: 'बैंकॉक BIMSTEC, तिआनजिन SCO व फ्रांस UNOC', fact: 'बैंकॉक विजन 2030, फ्रांस में UN महासागर सम्मेलन व 60वाँ DGP-IGP सम्मेलन रायपुर में।' },
    ],
  },
  ca_science_space_defence: {
    branches: [
      {
        id: 'b1',
        title: 'ISRO अंतरिक्ष मिशन (2023–26)',
        emoji: '🚀',
        color: '#BE185D',
        summary: 'चंद्रयान-3, आदित्य-L1, SpaDeX, CE20 व गगनयान',
        wikiQuery: 'Chandrayaan-3',
        leaves: [
          { id: 'l1', emoji: '🌕', hook: 'चंद्रयान-3 (23 अगस्त 2023)', detail: 'दक्षिणी ध्रुव पर प्रथम; शिव शक्ति बिंदु (राष्ट्रीय अंतरिक्ष दिवस)', subBlockOrder: 1 },
          { id: 'l2', emoji: '☀️', hook: 'आदित्य-L1, XPoSat व SpaDeX', detail: 'L1 बिंदु पर सौर वेधशाला; SpaDeX से अंतरिक्ष डॉकिंग में भारत 4था देश', subBlockOrder: 1 },
          { id: 'l3', emoji: '🔥', hook: 'CE20 क्रायोजेनिक व गगनयान', detail: 'मार्च 2025 CE20 हॉट टेस्टिंग; 10-टन प्लैनेटरी मिक्सर; NISAR NASA संग', subBlockOrder: 1 },
        ],
      },
      {
        id: 'b2',
        title: 'सैन्य अभ्यास व DRDO रक्षा',
        emoji: '🛡️',
        color: '#DB2777',
        summary: 'द्विपक्षीय युद्धाभ्यास, मिसाइलें व BDL/PSU',
        wikiQuery: 'Exercise Malabar',
        leaves: [
          { id: 'l4', emoji: '⚔️', hook: 'प्रमुख द्विपक्षीय अभ्यास जोड़ी', detail: 'वज्र प्रहार/युद्ध अभ्यास (USA), सूर्य किरण (नेपाल), संप्रिति (बांग्लादेश)', subBlockOrder: 2 },
          { id: 'l5', emoji: '⚓', hook: 'मालाबार (QUAD) व फ्रांस-जापान', detail: 'मालाबार में भारत-USA-जापान-ऑस्ट्रेलिया; वरुण/गरुड़/शक्ति फ्रांस संग', subBlockOrder: 2 },
          { id: 'l6', emoji: '🎯', hook: 'DRDO मिसाइलें व रेलवे पहल', detail: 'अग्नि/ब्रह्मोस/प्रलय मिसाइल; रेलवे "ऑपरेशन नन्हे फरिश्ते" (बाल बचाव)', subBlockOrder: 2 },
        ],
      },
      {
        id: 'b3',
        title: 'AI, सुपरकंप्यूटर व हरित तकनीक',
        emoji: '🤖',
        color: '#9D174D',
        summary: 'ऐरावत, PARAM, Bhashini व SDG/ग्रीन पहल',
        wikiQuery: 'ISRO',
        leaves: [
          { id: 'l7', emoji: '💻', hook: 'ऐरावत (AI) व PARAM सुपरकंप्यूटर', detail: 'C-DAC पुणे ने ऐरावत बनाया; भाषिनी AI भारतीय भाषा अनुवाद पोर्टल', subBlockOrder: 3 },
          { id: 'l8', emoji: '🌱', hook: 'ग्रीन हाइड्रोजन व SDG NIF 2025', detail: '2070 नेट-जीरो लक्ष्य; SDG NIF 2025 सूचकांक प्रगति व स्वच्छ ऊर्जा', subBlockOrder: 3 },
          { id: 'l9', emoji: '🛰️', hook: 'दिव्यांग अंतरिक्ष यात्री व CUG पहल', detail: 'UK के जॉन मैकफॉल (प्रथम दिव्यांग यात्री); लखनऊ पुलिस CUG प्रणाली', subBlockOrder: 3 },
        ],
      },
    ],
    mnemonic: {
      code: 'सैन्य अभ्यास देश ट्रिक: "वरुण-गरुड़-शक्ति = फ्रांस" | "धर्म-वीर-जीमैक्स = जापान" | "सूर्य किरण = नेपाल"',
      expanded: [
        '**USA:** युद्ध अभ्यास, वज्र प्रहार, कोप इंडिया, टाइगर ट्रायम्फ',
        '**फ्रांस:** शक्ति (थल), वरुण (नौसेना), गरुड़ (वायु) | **ब्रिटेन:** अजेय वॉरियर, कोंकण',
        '**जापान:** धर्म गार्जियन, वीर गार्जियन, JIMEX | **इंडोनेशिया:** गरुड़ शक्ति, समुद्र शक्ति',
      ],
    },
    comparison: {
      leftTitle: 'ISRO प्रमुख ऐतिहासिक मिशन',
      rightTitle: 'प्रक्षेपण यान (रॉकेट) क्षमता',
      rows: [
        { label: 'चंद्रयान-3 vs आदित्य-L1', left: 'चंद्रयान-3: LVM3-M4 रॉकेट (14 जुलाई लॉन्च ➔ 23 अगस्त लैंडिंग)', right: 'आदित्य-L1: PSLV-C57 द्वारा 15 लाख किमी दूर L1 बिंदु पर स्थापित', revealMask: true },
        { label: 'SpaDeX (2024–25)', left: 'PSLV-C60 द्वारा दो उपग्रहों की स्वदेशी अंतरिक्ष डॉकिंग सफल', right: 'भारत डॉकिंग करने वाला **4था देश** बना (USA, रूस, चीन के बाद)', revealMask: true },
        { label: 'PSLV vs LVM3', left: 'PSLV (Workhorse): 4-चरण वाला सटीक ध्रुवीय प्रक्षेपक', right: 'LVM3 (बाहुबली): 3-चरण, **CE20 क्रायोजेनिक** ऊपरी चरण (गगनयान हेतु)' },
      ],
    },
    traps: [
      {
        confusedA: '"गरुड़" बनाम "गरुड़ शक्ति" सैन्य अभ्यास में क्या अंतर है?',
        factA: '**गरुड़** = भारत और **फ्रांस** (वायुसेना), जबकि **गरुड़ शक्ति** = भारत और **इंडोनेशिया** (थलसेना)!',
        confusedB: 'राष्ट्रीय अंतरिक्ष दिवस कब व किस उपलक्ष्य में मनाया जाता है?',
        factB: '**23 अगस्त** को — 23 अगस्त 2023 को चंद्रयान-3 के विक्रम लैंडर की सफल चंद्र लैंडिंग (शिव शक्ति बिंदु) के सम्मान में।',
      },
    ],
    timelines: [
      { marker: '23 Aug 2023', title: 'चंद्रयान-3 दक्षिणी ध्रुव विजय', fact: 'भारत चंद्रमा के दक्षिणी ध्रुव क्षेत्र में सॉफ्ट लैंडिंग करने वाला विश्व का पहला देश।' },
      { marker: '06 Jan 2024', title: 'आदित्य-L1 हेलो ऑर्बिट प्रवेश', fact: 'सूर्य-पृथ्वी के लैग्रेंज बिंदु-1 (L1) पर भारत की पहली सौर वेधशाला स्थापित।' },
      { marker: '2025 ISRO', title: 'SpaDeX डॉकिंग व CE20 हॉट टेस्ट', fact: 'अंतरिक्ष में स्वदेशी डॉकिंग व गगनयान क्रायोजेनिक इंजन CE20 की उड़ान स्वीकृति।' },
    ],
  },
  ca_sports_events: {
    branches: [
      {
        id: 'b1',
        title: 'पेरिस ओलंपिक & पैरालंपिक 2024',
        emoji: '🥇',
        color: '#BE185D',
        summary: '6 ओलंपिक व 29 रिकॉर्ड पैरालंपिक पदक',
        wikiQuery: 'India at the 2024 Summer Olympics',
        leaves: [
          { id: 'l1', emoji: '🎯', hook: 'पेरिस 2024 (6 पदक — 1 रजत, 5 कांस्य)', detail: 'नीरज चोपड़ा रजत (89.45m); मनु भाकर 2 कांस्य (प्रथम महिला रिकॉर्ड)', subBlockOrder: 1 },
          { id: 'l2', emoji: '🥉', hook: 'स्वप्निल, अमन व पुरुष हॉकी', detail: 'अमन सहरावत कुश्ती सबसे युवा पदक; हॉकी टीम ने लगातार 2रा कांस्य जीता', subBlockOrder: 1 },
          { id: 'l3', emoji: '🏆', hook: 'पैरालंपिक 2024 (रिकॉर्ड 29 पदक)', detail: '7 स्वर्ण, 9 रजत, 13 कांस्य — अवनी लेखरा, सुमित अंतिल, हरविंदर सिंह स्वर्ण', subBlockOrder: 1 },
        ],
      },
      {
        id: 'b2',
        title: 'क्रिकेट (T20 WC, चैंपियंस ट्रॉफी) व युवा खेल',
        emoji: '🏏',
        color: '#DB2777',
        summary: '2024 T20 WC, 2025 चैंपियंस ट्रॉफी व खेलो इंडिया',
        wikiQuery: "2024 ICC Men's T20 World Cup",
        leaves: [
          { id: 'l4', emoji: '🏆', hook: '2024 T20 विश्व कप विजेता भारत', detail: 'बारबाडोस में द. अफ्रीका को 7 रन से हराया; रोहित कप्तान, बुमराह POT', subBlockOrder: 2 },
          { id: 'l5', emoji: '🏟️', hook: '2025 चैंपियंस ट्रॉफी व 350 मैच', detail: 'भारत ने दुबई में न्यूजीलैंड को हराकर जीती; सूजी बेट्स 350 मैच', subBlockOrder: 2 },
          { id: 'l6', emoji: '🦁', hook: 'खेलो इंडिया व बस्तर ओलंपिक 2025', detail: 'बस्तर ओलंपिक छत्तीसगढ़; KIYG 2025 शुभंकर गजसिंह; KIUG राजस्थान 5वां', subBlockOrder: 2 },
        ],
      },
      {
        id: 'b3',
        title: 'शतरंज (डी. गुकेश), टेनिस व खेल रत्न',
        emoji: '♟️',
        color: '#9D174D',
        summary: '18-वर्षीय विश्व चैंपियन गुकेश व ग्रैंड स्लैम',
        wikiQuery: 'Gukesh Dommaraju',
        leaves: [
          { id: 'l7', emoji: '👑', hook: 'डी. गुकेश (18वें विश्व शतरंज चैंपियन)', detail: 'सिंगापुर में डिंग लिरेन को हराकर 18 वर्ष में सबसे युवा चैंपियन बने', subBlockOrder: 3 },
          { id: 'l8', emoji: '🎾', hook: 'ग्रैंड स्लैम व फॉर्मूला-1/पद्म', detail: 'रोहन बोपन्ना (सबसे उम्रदराज #1); अल्काराज, सिनर, सबालेंका ग्रैंड स्लैम', subBlockOrder: 3 },
          { id: 'l9', emoji: '🥇', hook: 'मेजर ध्यानचंद खेल रत्न व अवार्ड', detail: 'मनु भाकर, डी. गुकेश, हरमनप्रीत, प्रवीण कुमार; 2025 CNN अवार्ड जय शाह', subBlockOrder: 3 },
        ],
      },
    ],
    mnemonic: {
      code: 'पेरिस ओलंपिक 6 भारतीय पदक ट्रिक: "नी-म-म-स्व-अ-हॉ" (नीरज · मनु×2 · स्वप्निल · अमन · हॉकी)',
      expanded: [
        '1. **नीरज चोपड़ा** — रजत (भाला फेंक 89.45m) | 2 & 3. **मनु भाकर** — 2 कांस्य (10m एयर पिस्टल एकल + सरबजोत मिश्रित)',
        '4. **स्वप्निल कुसाले** — कांस्य (50m राइफल 3P) | 5. **अमन सहरावत** — कांस्य (57 kg कुश्ती)',
        '6. **भारतीय पुरुष हॉकी टीम** — कांस्य (कप्तान हरमनप्रीत सिंह, स्पेन को हराया)',
      ],
    },
    comparison: {
      leftTitle: 'पेरिस ओलंपिक बनाम पैरालंपिक 2024',
      rightTitle: '4 टेनिस ग्रैंड स्लैम (कोर्ट क्रम)',
      rows: [
        { label: 'भारत के पदक व रैंक', left: 'ओलंपिक: **6 पदक (71वाँ स्थान)**; शीर्ष: USA (126 कुल / 40 स्वर्ण)', right: 'ऑस्ट्रेलियन & US ओपन = **हार्ड कोर्ट**', revealMask: true },
        { label: 'पैरालंपिक 2024 उपलब्धि', left: 'पैरालंपिक: **29 पदक (7 स्वर्ण, 18वाँ स्थान)** — सर्वकालीन रिकॉर्ड', right: 'फ्रेंच ओपन (रोलां गैरोस) = **क्ले (लाल मिट्टी)**; विंबलडन = **घास (Grass)**', revealMask: true },
        { label: 'ICC ट्रॉफी 2024–25', left: '2024 T20 WC विजेता: भारत (रोहित शर्मा)', right: '2025 चैंपियंस ट्रॉफी विजेता: भारत (न्यूजीलैंड को हराया)' },
      ],
    },
    traps: [
      {
        confusedA: 'पेरिस ओलंपिक 2024 में सर्वाधिक कुल पदक और स्वर्ण किस देश ने जीते?',
        factA: '**संयुक्त राज्य अमेरिका (USA)** 40 स्वर्ण व 126 कुल पदकों के साथ शीर्ष पर रहा (चीन के भी 40 स्वर्ण पर 91 कुल पदक)।',
        confusedB: 'एक ही ओलंपिक संस्करण में 2 पदक जीतने वाली पहली स्वतंत्र भारतीय कौन बनीं?',
        factB: '**मनु भाकर** (निशानेबाजी — व्यक्तिगत 10m एयर पिस्टल व मिश्रित टीम सरबजोत सिंह संग)।',
      },
    ],
    timelines: [
      { marker: '29 Jun 2024', title: 'भारत T20 विश्व चैंपियन', fact: '11 वर्षों के ICC खिताब सूखे का अंत; विराट कोहली फाइनल के सर्वश्रेष्ठ खिलाड़ी।' },
      { marker: 'Jul–Sep 2024', title: 'पेरिस ओलंपिक (6) व पैरालंपिक (29)', fact: 'भारत ने पैरालंपिक इतिहास के सर्वाधिक 29 पदक (7 स्वर्ण सहित) जीते।' },
      { marker: 'Dec 2024 – 2025', title: 'डी. गुकेश विश्व चैंपियन & चैंपियंस ट्रॉफी', fact: '18 वर्ष की आयु में गुकेश सबसे कम उम्र के विश्व शतरंज चैंपियन व भारत चैंपियंस ट्रॉफी विजेता।' },
    ],
  },
};

export function buildVisualVaultForTopic(topic: TopicMeta, accentColor: string): VisualVaultTopic {
  const curated = CURATED_PACKS[topic.id];
  const sub1 = topic.subBlocks[0];
  const sub2 = topic.subBlocks[1] || topic.subBlocks[0];
  const sub3 = topic.subBlocks[2] || topic.subBlocks[1] || topic.subBlocks[0];

  const branches: MindMapBranch[] = curated
    ? curated.branches
    : topic.subBlocks.map((sb, idx) => ({
        id: `${topic.id}_b${idx + 1}`,
        title: sb.title.split('—')[0].trim().slice(0, 38),
        emoji: idx === 0 ? '🎯' : idx === 1 ? '📌' : '⚡',
        color: accentColor,
        summary: sb.primerSummary.slice(0, 88),
        wikiQuery: topic.wikiQueries[idx] || topic.wikiQueries[0],
        leaves: sb.primerSummary
          .split(/[।;.]/)
          .map((s) => s.trim())
          .filter((s) => s.length > 8)
          .slice(0, 3)
          .map((chunk, lIdx) => {
            const parts = chunk.split(/[:—(]/);
            return {
              id: `${topic.id}_b${idx + 1}_l${lIdx + 1}`,
              emoji: ['🔹', '🔸', '⭐'][lIdx % 3],
              hook: (parts[0] || chunk).slice(0, 32).trim(),
              detail: chunk,
              wikiQuery: topic.wikiQueries[lIdx % Math.max(1, topic.wikiQueries.length)],
              subBlockOrder: sb.order,
            };
          }),
      }));

  const mnemonic = curated
    ? curated.mnemonic
    : {
        code: `${topic.titleHi.split('—')[0].trim()} — 3-Step High-ROI Anchor`,
        expanded: topic.subBlocks.map(
          (sb) => `**चरण ${sb.order} (${sb.title.split('—')[0].trim()}):** ${sb.primerSummary.split('।')[0]}।`
        ),
      };

  const comparison = curated
    ? curated.comparison
    : {
        leftTitle: sub1.title.split('—')[0].trim(),
        rightTitle: sub2.title.split('—')[0].trim(),
        rows: [
          {
            label: 'मुख्य आधार',
            left: sub1.primerSummary.split('।')[0],
            right: sub2.primerSummary.split('।')[0],
            revealMask: true,
          },
          {
            label: 'परीक्षा फोकस',
            left: sub1.primerSummary.split('।')[1] || sub1.primerSummary,
            right: sub2.primerSummary.split('।')[1] || sub2.primerSummary,
            revealMask: true,
          },
          {
            label: 'सिस्टम लिंक',
            left: topic.storyArc,
            right: sub3.primerSummary.split('।')[0],
          },
        ],
      };

  const traps = curated
    ? curated.traps
    : [
        {
          confusedA: `${sub1.title.split('—')[0].trim()} (सामान्य भ्रम)`,
          factA: sub1.primerSummary,
          confusedB: `${sub2.title.split('—')[0].trim()} (सटीक तथ्य)`,
          factB: sub2.primerSummary,
        },
      ];

  const timelinesRaw = curated
    ? curated.timelines
    : topic.subBlocks.map((sb, i) => ({
        marker: `Phase ${i + 1}`,
        title: sb.title.split('—')[0].trim(),
        fact: sb.primerSummary,
      }));

  const timelineFacts: TimelineFactItem[] = timelinesRaw.map((t, idx) => ({
    id: `${topic.id}_tl_${idx + 1}`,
    topicId: topic.id,
    subjectId: topic.subjectId,
    marker: t.marker,
    title: t.title,
    fact: t.fact,
  }));

  const diagramIds = TOPIC_DEFAULT_DIAGRAM[topic.id] || ['indus_sites'];
  const primaryDiagramId = diagramIds[0];
  const primaryDiagram = DIAGRAMS[primaryDiagramId];

  const pptDeck: PptSlide[] = [
    {
      id: `${topic.id}_s1`,
      layout: 'hero',
      badge: `ROI #${topic.roiPriority} · ZERO-TO-HERO BRIEF`,
      title: topic.titleHi,
      subtitle: topic.storyArc,
      wikiQuery: topic.wikiQueries[0],
      bullets: topic.subBlocks.map((sb) => ({
        trigger: sb.title.split('—')[0].trim(),
        fact: sb.primerSummary.split('।')[0] + '।',
      })),
    },
    {
      id: `${topic.id}_s2`,
      layout: 'timeline',
      badge: 'CHRONOLOGY & FLOW',
      title: `${topic.titleHi} — क्रमिक चरण`,
      subtitle: 'कहानी के क्रम में याद रखें (रटने की जरूरत नहीं)',
      timelineSteps: timelinesRaw.map((t) => ({
        yearOrStep: t.marker,
        label: t.title,
        note: t.fact,
      })),
    },
    {
      id: `${topic.id}_s3`,
      layout: 'anatomy',
      badge: 'INTERACTIVE HOTSPOT BLUEPRINT',
      title: primaryDiagram.title,
      subtitle: primaryDiagram.subtitle,
      diagramId: primaryDiagramId,
      wikiQuery: topic.wikiQueries[1] || topic.wikiQueries[0],
    },
    {
      id: `${topic.id}_s4`,
      layout: 'comparison',
      badge: 'SIDE-BY-SIDE COMPARISON',
      title: `${topic.titleHi} — प्रमुख तुलना चार्ट`,
      subtitle: 'अंतर्निहित अंतर को एक नज़र में पकड़ें',
      compareCols: comparison,
    },
    {
      id: `${topic.id}_s5`,
      layout: 'mnemonic',
      badge: 'MEMORY PALACE & MNEMONIC',
      title: `शॉर्टकट ट्रिक: ${topic.titleEn}`,
      mnemonicBox: mnemonic,
      bullets: branches[0]?.leaves.slice(0, 3).map((l) => ({
        trigger: l.hook,
        fact: l.detail,
        revealMask: true,
      })),
    },
    {
      id: `${topic.id}_s6`,
      layout: 'trap',
      badge: 'EXAMINER TRAP ALERT',
      title: 'सबसे ज़्यादा गलत होने वाले कन्फ्यूजन बिंदु',
      subtitle: 'एक जैसे दिखने वाले विकल्पों में अंतर पहचानें',
      trapPairs: traps,
    },
    {
      id: `${topic.id}_s7`,
      layout: 'hero',
      badge: 'MICRO-BLOCK DRILL — PART 1',
      title: sub1.title,
      subtitle: sub1.primerSummary,
      wikiQuery: topic.wikiQueries[2] || topic.wikiQueries[0],
      bullets: (branches[0]?.leaves || []).map((l) => ({
        trigger: l.hook,
        fact: l.detail,
        revealMask: true,
      })),
    },
    {
      id: `${topic.id}_s8`,
      layout: 'hero',
      badge: 'MICRO-BLOCK DRILL — PART 2',
      title: sub2.title,
      subtitle: sub2.primerSummary,
      wikiQuery: topic.wikiQueries[3] || topic.wikiQueries[0],
      bullets: (branches[1]?.leaves || branches[0]?.leaves || []).map((l) => ({
        trigger: l.hook,
        fact: l.detail,
        revealMask: true,
      })),
    },
  ];

  const microTopics: MicroTopicCard[] = topic.subBlocks.map((sb, idx) => {
    const branch = branches[idx] || branches[0];
    const bulletsFromLeaves = (branch?.leaves || []).map((l) => ({
      trigger: l.hook,
      anchor: l.detail,
    }));
    const fallbackBullets = sb.primerSummary
      .split(/[।;]/)
      .map((s) => s.trim())
      .filter((s) => s.length > 8)
      .map((s, bIdx) => ({
        trigger: `मुख्य बिंदु ${bIdx + 1}`,
        anchor: s,
      }));
    return {
      id: `${topic.id}_mt_${sb.order}`,
      order: sb.order,
      title: sb.title,
      wikiQuery: topic.wikiQueries[idx] || topic.wikiQueries[0],
      bullets: bulletsFromLeaves.length > 0 ? bulletsFromLeaves : fallbackBullets,
    };
  });

  return {
    topicId: topic.id,
    mindMap: {
      centerTopic: topic.titleHi,
      centerEmoji:
        topic.subjectId === 'history'
          ? '🏺'
          : topic.subjectId === 'polity'
          ? '⚖️'
          : topic.subjectId === 'geography'
          ? '🗺️'
          : topic.subjectId === 'biology'
          ? '🧬'
          : topic.subjectId === 'physics_chem'
          ? '⚛️'
          : topic.subjectId === 'economy_comp'
          ? '💻'
          : topic.subjectId === 'static_gk'
          ? '🏛️'
          : '🚀',
      branches,
    },
    pptDeck,
    diagrams: diagramIds.map((id) => DIAGRAMS[id]).filter(Boolean),
    microTopics,
    timelineFacts,
  };
}
