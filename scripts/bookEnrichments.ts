import type {
  GkQuestion,
  MicroTopicCard,
  PptSlide,
  TopicMeta,
  VisualVaultTopic,
} from '../src/types/gk';

export interface BookInfographicSpec {
  sourceRef: string;
  titleHi: string;
  wikiQuery?: string;
  pinCallouts: { num: number; x: number; y: number; label: string; fact: string }[];
}

export const BOOK_CITATIONS_BY_TOPIC: Record<string, string> = {
  hist_indus_vedic: 'प्राचीन भारत (The Repeaters Official & Test RanKING) · Ch 2–5',
  hist_jain_buddha_maurya: 'प्राचीन भारत (NCERT Based · The Repeaters Official) · Ch 7–8',
  hist_gupta_south_dynasties: 'प्राचीन भारत (The Repeaters Official & Test RanKING) · Ch 9–16',
  hist_delhi_mughal: 'मध्यकालीन इतिहास 2.0 (Repeaters & Test RanKING) · Ch 3–20',
  hist_revolt_socio: 'आधुनिक भारत (NCERT Error-Free · Repeaters) · Ch 1–9',
  hist_national_movement: 'आधुनिक भारत का इतिहास (Repeaters & Test RanKING) · Ch 10–18',
  pol_making_preamble: 'Polity 2.0 (The Repeaters Official & Test RanKING) · Ch 1–8',
  pol_rights_dpsp: 'Polity 2.0 (The Repeaters Official) · भाग-2, 3, 4 & 4A (Ch 9–12)',
  pol_union_exec: 'Polity 2.0 (The Repeaters Official) · भाग-5 कार्यपालिका (Ch 13–16)',
  pol_parliament_state: 'Polity 2.0 & Test RanKING · संसद, बजट व निधियाँ (Ch 17–22)',
  pol_judiciary_bodies: 'Polity 2.0 & Test RanKING · SC/HC, ECI, CAG & आयोग (Ch 23–35)',
  pol_panchayat_federal: 'Polity 2.0 (Repeaters) · पंचायत, आपातकाल & संशोधन (Ch 29–40)',
  geo_universe_earth: 'विश्व एवं भारत भूगोल (Test RanKING) · सौरमंडल व भू-आकृति Ch 1–3',
  geo_india_physiography: 'भारत का भूगोल (The Repeaters Official) · स्थिति, हिमालय & दर्रे Ch 1–2',
  geo_rivers_lakes: 'भारत का भूगोल (The Repeaters Official) · सिंधु-गंगा तंत्र & झीलें Ch 3',
  geo_climate_soil_forest: 'भारत का भूगोल (The Repeaters Official) · मानसून, वन & मृदा Ch 4–6',
  geo_agri_minerals_transport: 'भारत का भूगोल (The Repeaters Official) · कृषि, खनिज & परिवहन Ch 7–8',
  geo_world_geo: 'विश्व एवं भारत भूगोल (Test RanKING) · वायुमंडल, पवन & चट्टानें Ch 2–12',
  // Overlapping Book Coverage in Economy, Static GK & General Science
  eco_basics_gdp_planning: 'Polity 2.0 (Ch 35 NITI आयोग) & भारत का भूगोल (Ch 7 कृषि योजना)',
  eco_rbi_banking_budget: 'Polity 2.0 (Ch 21–22 बजट/निधि, Ch 32 वित्त आयोग, Ch 37 GST)',
  stat_orgs_unesco_monuments: 'प्राचीन भारत (Ch 16 चोल मंदिर) & मध्यकालीन 2.0 (Ch 15 मुगल स्थापत्य)',
  stat_awards_books_sports: 'प्राचीन भारत (Ch 1, 8, 11 साहित्य) & मध्यकालीन 2.0 (भक्ति रचनाएँ)',
  stat_dance_music_fest: 'प्राचीन भारत (सामवेद संगीत) & मध्यकालीन 2.0 (Ch 20 भक्ति-सूफ़ी)',
  stat_days_first_misc: 'आधुनिक भारत (Ch 5, 10, 13 कांग्रेस/गांधी) & भारत का भूगोल (Ch 1)',
  chem_periodic_acids_metals: 'भारत का भूगोल (The Repeaters Official) · Ch 8 खनिज एवं अयस्क बेल्ट',
  phy_optics_sound_heat: 'विश्व एवं भारत भूगोल (Test RanKING) · Ch 12 वायुमंडल दाब व किरणें',
};

export const BOOK_INFOGRAPHICS_BY_TOPIC: Record<string, BookInfographicSpec[]> = {
  hist_indus_vedic: [
    {
      sourceRef: 'प्राचीन भारत (Test RanKING) · Ch 3 सिंधु घाटी (पृष्ठ 17)',
      titleHi: 'सिंधु घाटी स्थल, नदी व चार सीमा बिंदु चार्ट',
      pinCallouts: [
        { num: 1, x: 25, y: 45, label: 'हड़प्पा (रावी, 1921)', fact: 'दयाराम साहनी द्वारा खोज; 6-6 अन्नागार पंक्तियाँ' },
        { num: 2, x: 25, y: 58, label: 'मोहनजोदड़ो (सिंधु, 1922)', fact: 'राखालदास बनर्जी; विशाल स्नानागार व कांस्य नर्तकी' },
        { num: 3, x: 70, y: 55, label: 'लोथल (भोगवा नदी)', fact: 'गुजरात में प्राचीन बंदरगाह (गोदीबाड़ा/Dockyard)' },
        { num: 4, x: 35, y: 80, label: 'चार सीमांत स्थल', fact: 'उत्तर मांडा (चिनाब) · दक्षिण दैमाबाद (गोदावरी)' },
      ],
    },
    {
      sourceRef: 'प्राचीन भारत (Test RanKING) · Ch 1 वैदिक साहित्य (पृष्ठ 3)',
      titleHi: 'चार वेद, उपवेद व ब्राह्मण ग्रंथ तालिका',
      pinCallouts: [
        { num: 1, x: 30, y: 30, label: 'ऋग्वेद (आयुर्वेद)', fact: '10 मंडल, 1028 सूक्त, गायत्री मंत्र (तीसरा मंडल)' },
        { num: 2, x: 65, y: 30, label: 'सामवेद (गंधर्ववेद)', fact: 'भारतीय संगीत का जनक, 7 स्वरों का उल्लेख' },
      ],
    },
  ],
  hist_jain_buddha_maurya: [
    {
      sourceRef: 'प्राचीन भारत (The Repeaters Official) · Ch 7 बौद्ध/जैन संगीति (पृष्ठ 40)',
      titleHi: 'बौद्ध संगीतियाँ, स्थान व शासक सारणी (NCERT)',
      pinCallouts: [
        { num: 1, x: 30, y: 30, label: 'प्रथम संगीति (483 ई.पू.)', fact: 'राजगृह · अजातशत्रु · महाकस्सप (सुत्त/विनय पिटक)' },
        { num: 2, x: 30, y: 55, label: 'तृतीय संगीति (250 ई.पू.)', fact: 'पाटलिपुत्र · सम्राट अशोक · मोग्गलिपुत्त तिस्स' },
        { num: 3, x: 30, y: 75, label: 'चतुर्थ संगीति (72 ई.)', fact: 'कुंडलवन (कश्मीर) · कनिष्क · हीनयान-महायान विभाजन' },
      ],
    },
  ],
  hist_gupta_south_dynasties: [
    {
      sourceRef: 'प्राचीन भारत (The Repeaters Official) · Ch 11 गुप्त वंश (पृष्ठ 70)',
      titleHi: 'गुप्त साम्राज्य (स्वर्ण युग) — प्रमुख शासक, साहित्य व कला',
      pinCallouts: [
        { num: 1, x: 30, y: 30, label: 'समुद्रगुप्त (प्रयाग प्रशस्ति)', fact: 'हरिषेण द्वारा रचित इलाहाबाद स्तंभ अभिलेख; भारत का नेपोलियन' },
        { num: 2, x: 30, y: 60, label: 'चंद्रगुप्त II (विक्रमादित्य)', fact: 'नवरत्न (कालिदास/वराहमिहिर), चीनी यात्री फाह्यान का आगमन' },
      ],
    },
    {
      sourceRef: 'प्राचीन भारत (Test RanKING) · Ch 8 मौर्योत्तर-गुप्त वंश (पृष्ठ 56)',
      titleHi: 'शुंग, कण्व, सातवाहन व गुप्त वंश तालिका',
      pinCallouts: [
        { num: 1, x: 30, y: 35, label: 'शुंग व सातवाहन', fact: 'पुष्यमित्र शुंग (185 ई.पू.) व सिमुक (शीशे के सिक्के)' },
        { num: 2, x: 30, y: 65, label: 'गुप्त स्वर्ण युग', fact: 'समुद्रगुप्त (प्रयाग प्रशस्ति) व विक्रमादित्य (नवरत्न)' },
      ],
    },
    {
      sourceRef: 'प्राचीन भारत (The Repeaters Official) · Ch 16 शाही चोल (पृष्ठ 101)',
      titleHi: 'शाही चोल वंश, बृहदेश्वर मंदिर व ग्राम स्वशासन',
      pinCallouts: [
        { num: 1, x: 30, y: 35, label: 'राजराज चोल I', fact: 'तंजौर में ग्रेनाइट निर्मित बृहदेश्वर (राजराजेश्वर) शिव मंदिर' },
        { num: 2, x: 30, y: 65, label: 'राजेंद्र चोल I', fact: 'गंगैकोंडचोलपुरम स्थापना व शक्तिशाली नौसेना अभियान' },
      ],
    },
  ],
  hist_delhi_mughal: [
    {
      sourceRef: 'मध्यकालीन इतिहास (Test RanKING) · Ch 1 गुलाम वंश (पृष्ठ 4)',
      titleHi: 'दिल्ली सल्तनत व गुलाम वंश कालक्रम प्लेट',
      pinCallouts: [
        { num: 1, x: 30, y: 30, label: '5 सल्तनत वंश (1206–1526)', fact: 'गुलाम ➔ खिलजी ➔ तुगलक ➔ सैय्यद ➔ लोदी' },
        { num: 2, x: 30, y: 60, label: 'ऐबक व इल्तुतमिश', fact: 'लाखबख्श ऐबक; इक्ता प्रणाली व चालीसा दल इल्तुतमिश' },
      ],
    },
    {
      sourceRef: 'मध्यकालीन इतिहास 2.0 (The Repeaters Official) · Ch 13 अकबर (पृष्ठ 39)',
      titleHi: 'अकबर शासन — मनसबदारी, सुलह-ए-कुल व नवरत्न',
      pinCallouts: [
        { num: 1, x: 30, y: 35, label: 'पानीपत II (1556) व हल्दीघाटी (1576)', fact: 'बैरम खाँ संरक्षण; टोडरमल दहसाला व मनसबदारी व्यवस्था' },
        { num: 2, x: 30, y: 65, label: 'धार्मिक व स्थापत्य नीति', fact: '1564 जजिया समाप्त, फतेहपुर सीकरी व इबादतखाना (1575)' },
      ],
    },
    {
      sourceRef: 'मध्यकालीन इतिहास (Test RanKING) · Ch 4 विजयनगर-बहमनी (पृष्ठ 22)',
      titleHi: 'विजयनगर व बहमनी साम्राज्य तुलनात्मक तालिका',
      pinCallouts: [
        { num: 1, x: 30, y: 35, label: 'विजयनगर (1336, तुंगभद्रा)', fact: 'हरिहर-बुक्का संस्थापक; कृष्णदेवराय (अष्टदिग्गज)' },
        { num: 2, x: 30, y: 65, label: 'बहमनी (1347, गुलबर्गा)', fact: 'अलाउद्दीन हसन गंगू; 1565 तालीकोटा युद्ध' },
      ],
    },
    {
      sourceRef: 'मध्यकालीन इतिहास 2.0 (The Repeaters Official) · Ch 18 मराठा (पृष्ठ 58)',
      titleHi: 'छत्रपति शिवाजी महाराज, अष्टप्रधान व चौथ-सरदेशमुखी',
      pinCallouts: [
        { num: 1, x: 30, y: 35, label: 'राज्याभिषेक (1674 रायगढ़)', fact: 'अष्टप्रधान मंत्रिपरिषद (पेशवा प्रमुख) व पुरंदर संधि (1665)' },
        { num: 2, x: 30, y: 65, label: 'राजस्व प्रणाली', fact: 'चौथ (1/4 उपज कर) व सरदेशमुखी (1/10 वंशानुगत कर)' },
      ],
    },
    {
      sourceRef: 'मध्यकालीन इतिहास (Test RanKING) · Ch 8 भक्ति आंदोलन (पृष्ठ 41)',
      titleHi: 'प्रमुख भक्ति संत, दर्शन व रचनाएँ चार्ट',
      pinCallouts: [
        { num: 1, x: 30, y: 35, label: 'रामानंद व कबीर', fact: 'कबीर (बीजक, निर्गुण), नानक (सिख धर्म 1469)' },
        { num: 2, x: 30, y: 65, label: 'दर्शन संस्थापक', fact: 'शंकराचार्य (अद्वैत), रामानुज (विशिष्टाद्वैत), माधव (द्वैत)' },
      ],
    },
    {
      sourceRef: 'मध्यकालीन इतिहास 2.0 (The Repeaters Official) · Ch 15 शाहजहाँ (पृष्ठ 49)',
      titleHi: 'शाहजहाँ स्थापत्य स्वर्ण युग (ताजमहल/लाल किला)',
      pinCallouts: [
        { num: 1, x: 30, y: 35, label: 'ताजमहल व लाल किला', fact: 'पिएत्रा ड्यूरा तकनीक (उस्ताद अहमद लाहौरी), जामा मस्जिद दिल्ली' },
        { num: 2, x: 30, y: 65, label: 'मयूर सिंहासन', fact: 'बेबादल खान द्वारा निर्मित — 1739 में नादिर शाह ले गया' },
      ],
    },
  ],
  hist_revolt_socio: [
    {
      sourceRef: 'आधुनिक इतिहास (Test RanKING) · Ch 1 समाज सुधार (पृष्ठ 6)',
      titleHi: '19वीं सदी समाज सुधार संगठन व संस्थापक चार्ट',
      pinCallouts: [
        { num: 1, x: 30, y: 30, label: 'ब्रह्म व आर्य समाज', fact: 'राजा राममोहन राय (1828) व दयानंद सरस्वती (1875)' },
        { num: 2, x: 30, y: 65, label: 'सत्यशोधक व रामकृष्ण', fact: 'ज्योतिबा फुले (1873) व विवेकानंद (1897)' },
      ],
    },
    {
      sourceRef: 'आधुनिक भारत (The Repeaters Official) · Ch 7 (पृष्ठ 33)',
      titleHi: '1857 क्रांति — प्रमुख केंद्र, भारतीय नेतृत्व व दमनकर्ता',
      pinCallouts: [
        { num: 1, x: 30, y: 30, label: 'प्रारंभ: 10 मई 1857 मेरठ', fact: 'मंगल पांडे (बैरकपुर, 34वीं नेटिव इन्फैंट्री)' },
        { num: 2, x: 30, y: 65, label: 'प्रमुख केंद्र जोड़ी', fact: 'कानपुर नाना साहेब · लखनऊ बेगम हजरत · आरा कुंवर सिंह' },
      ],
    },
  ],
  hist_national_movement: [
    {
      sourceRef: 'आधुनिक भारत (The Repeaters Official) · Ch 10 कांग्रेस (पृष्ठ 46)',
      titleHi: 'भारतीय राष्ट्रीय कांग्रेस (1885) व प्रमुख अधिवेशन',
      pinCallouts: [
        { num: 1, x: 30, y: 30, label: '1885 बॉम्बे प्रथम अधिवेशन', fact: 'संस्थापक ए.ओ. ह्यूम · अध्यक्ष व्योमेश चंद्र बनर्जी (72 प्रतिनिधि)' },
        { num: 2, x: 30, y: 65, label: 'प्रमुख अध्यक्ष परीक्षा जोड़ी', fact: '1917 एनी बेसेंट · 1924 गांधी (बेलगाम) · 1925 सरोजिनी नायडू' },
      ],
    },
    {
      sourceRef: 'आधुनिक भारत (The Repeaters Official) · Ch 13 गांधीजी (पृष्ठ 63)',
      titleHi: 'गांधीजी भारत आगमन (1915) व प्रारंभिक तीन सत्याग्रह',
      pinCallouts: [
        { num: 1, x: 30, y: 30, label: '9 जनवरी 1915 वापसी', fact: 'प्रवासी भारतीय दिवस; राजनैतिक गुरु गोपाल कृष्ण गोखले' },
        { num: 2, x: 30, y: 65, label: 'चंपारण-अहमदाबाद-खेड़ा', fact: '1917 तिनकठिया, 1918 प्रथम भूख हड़ताल व खेड़ा कर माफी' },
      ],
    },
    {
      sourceRef: 'आधुनिक इतिहास (Test RanKING) · Ch 9 गांधी युग (पृष्ठ 72)',
      titleHi: 'दांडी मार्च, गांधी-इर्विन समझौता व गोलमेज सम्मेलन',
      pinCallouts: [
        { num: 1, x: 30, y: 30, label: 'दांडी मार्च (12 मार–6 अप्र 1930)', fact: 'साबरमती से दांडी 385 किमी (78 अनुयायी)' },
        { num: 2, x: 30, y: 65, label: 'द्वितीय गोलमेज (1931)', fact: 'गांधीजी एकमात्र द्वितीय गोलमेज में शामिल; आंबेडकर तीनों में' },
      ],
    },
  ],
  geo_universe_earth: [
    {
      sourceRef: 'विश्व एवं भारत भूगोल (Test RanKING) · Ch 1 सौरमंडल (पृष्ठ 4)',
      titleHi: 'सौरमंडल के 8 ग्रह — दूरी, घूर्णन व उपग्रह प्लेट',
      pinCallouts: [
        { num: 1, x: 30, y: 30, label: 'आंतरिक vs बाह्य ग्रह', fact: 'क्षुद्रग्रह पट्टी मंगल और बृहस्पति के बीच स्थित है' },
        { num: 2, x: 30, y: 65, label: 'पूर्व से पश्चिम घूर्णन', fact: 'शुक्र (सबसे गर्म, भोर तारा) व अरुण उल्टी दिशा में घूमते' },
      ],
    },
    {
      sourceRef: 'विश्व एवं भारत भूगोल (Test RanKING) · Ch 2 पृथ्वी संरचना (पृष्ठ 12)',
      titleHi: 'पृथ्वी की आंतरिक असंबद्धताएँ व सूर्य/चंद्र ग्रहण',
      pinCallouts: [
        { num: 1, x: 30, y: 35, label: 'असंबद्धता क्रम (CMRGLL)', fact: 'कोनार्ड · मोहो (Crust-Mantle) · रेपेटी · गुटेनबर्ग · लेहमैन' },
        { num: 2, x: 30, y: 65, label: 'ग्रहण नियम', fact: 'सूर्य ग्रहण अमावस्या को, चंद्र ग्रहण पूर्णिमा को होता है' },
      ],
    },
    {
      sourceRef: 'विश्व एवं भारत भूगोल (Test RanKING) · Ch 2 चट्टानें (पृष्ठ 15)',
      titleHi: 'आग्नेय, अवसादी एवं कायांतरित चट्टानें वर्गीकरण प्लेट',
      pinCallouts: [
        { num: 1, x: 30, y: 35, label: 'आग्नेय (प्राथमिक) चट्टान', fact: 'मैग्मा/लावा से निर्मित (ग्रेनाइट, बेसाल्ट) — जीवाश्म रहित' },
        { num: 2, x: 30, y: 65, label: 'अवसादी व कायांतरित', fact: 'अवसादी में कोयला/चूना पत्थर; संगमरमर चूना पत्थर का रूपांतरण' },
      ],
    },
  ],
  geo_india_physiography: [
    {
      sourceRef: 'भारत का भूगोल (The Repeaters Official) · Ch 1 समय रेखा (पृष्ठ 7)',
      titleHi: '82.5°E भारतीय मानक समय (IST) व 5 राज्यों का मानचित्र',
      pinCallouts: [
        { num: 1, x: 60, y: 40, label: '82.5° पूर्वी देशांतर (IST)', fact: 'मिर्जापुर (नैनी) से गुजरती · GMT से +5:30 घंटे आगे' },
        { num: 2, x: 25, y: 55, label: '5 IST राज्य (UMCOA)', fact: 'UP, MP, छत्तीसगढ़, ओडिशा व आंध्र प्रदेश' },
      ],
    },
    {
      sourceRef: 'भारत का भूगोल (The Repeaters Official) · Ch 1 सीमाएँ (पृष्ठ 10)',
      titleHi: 'भारत के 7 स्थलीय पड़ोसी देश व सीमावर्ती राज्य',
      pinCallouts: [
        { num: 1, x: 40, y: 35, label: 'बांग्लादेश (4096.7 km)', fact: 'सर्वाधिक लंबी सीमा (5 राज्य: WB, असोम, मेघालय, त्रिपुरा, मिजोरम)' },
        { num: 2, x: 40, y: 65, label: 'अफगानिस्तान (106 km)', fact: 'सबसे छोटी सीमा (लद्दाख डूरंड रेखा भाग)' },
      ],
    },
    {
      sourceRef: 'भारत का भूगोल (The Repeaters Official) · Ch 2 हिमालय (पृष्ठ 22)',
      titleHi: 'ट्रांस-हिमालय, काराकोरम व हिमालय श्रेणियाँ विभाजन',
      pinCallouts: [
        { num: 1, x: 30, y: 35, label: 'ट्रांस-हिमालय (कलजा)', fact: 'काराकोरम (K2-8611m) · लद्दाख · जास्कर · कैलाश' },
        { num: 2, x: 30, y: 65, label: 'महान से शिवालिक', fact: 'हिमाद्रि (एवरेस्ट/कंचनजंघा) · मध्य · शिवालिक (सबसे नवीन)' },
      ],
    },
    {
      sourceRef: 'विश्व एवं भारत भूगोल (Test RanKING) · Ch 5 प्रायद्वीपीय पठार (पृष्ठ 42)',
      titleHi: 'पश्चिमी-पूर्वी घाट व भारत की सर्वोच्च चोटियाँ',
      pinCallouts: [
        { num: 1, x: 30, y: 35, label: 'अनाईमुडी (2695m, केरल)', fact: 'अन्नामलाई में दक्षिण भारत की सर्वोच्च चोटी' },
        { num: 2, x: 30, y: 65, label: 'नीलगिरि संगम', fact: 'पश्चिमी और पूर्वी घाट का मिलन बिंदु (दोदाबेट्टा 2637m)' },
      ],
    },
  ],
  geo_rivers_lakes: [
    {
      sourceRef: 'भारत का भूगोल (The Repeaters Official) · Ch 3 अपवाह तंत्र (पृष्ठ 73)',
      titleHi: 'गंगा नदी प्रणाली, पंच प्रयाग व सहायक नदियाँ मानचित्र',
      pinCallouts: [
        { num: 1, x: 35, y: 30, label: 'देवप्रयाग (गंगा उद्गम)', fact: 'अलकनंदा + भागीरथी संगम (गंगोत्री गोमुख से)' },
        { num: 2, x: 65, y: 60, label: 'बायाँ vs दायाँ तट', fact: 'बायाँ: गोमती-घाघरा-गंडक-कोसी · दायाँ: यमुना-सोन' },
      ],
    },
    {
      sourceRef: 'भारत का भूगोल (The Repeaters Official) · Ch 3 सिंधु प्रणाली (पृष्ठ 80)',
      titleHi: 'सिंधु नदी प्रणाली, पंचनद सहायक नदियाँ व जल संधि',
      pinCallouts: [
        { num: 1, x: 30, y: 35, label: 'सिंधु उद्गम (बोखर चू)', fact: 'तिब्बत मानसरोवर से; सिंधु जल संधि 1960 (विश्व बैंक मध्यस्थ)' },
        { num: 2, x: 30, y: 65, label: 'उत्तर से दक्षिण क्रम', fact: 'सिंधु ➔ झेलम ➔ चिनाब ➔ रावी ➔ ब्यास ➔ सतलज' },
      ],
    },
  ],
  geo_climate_soil_forest: [
    {
      sourceRef: 'भारत का भूगोल (The Repeaters Official) · Ch 6 मृदा (पृष्ठ 140)',
      titleHi: 'भारत की 8 प्रमुख मिट्टियाँ (ICAR) व फसल संबंध',
      pinCallouts: [
        { num: 1, x: 30, y: 35, label: 'जलोढ़ (खादर-बांगर 43%)', fact: 'भारत में सर्वाधिक; पोटाश युक्त, नाइट्रोजन कम' },
        { num: 2, x: 30, y: 65, label: 'काली (रेगुर/कपास मिट्टी)', fact: 'दक्कन लावा से निर्मित; स्वतः जुताई गुण' },
      ],
    },
    {
      sourceRef: 'भारत का भूगोल (The Repeaters Official) · Ch 5 प्राकृतिक वन (पृष्ठ 133)',
      titleHi: 'भारत के प्राकृतिक वन, पर्णपाती व मैंग्रोव वनस्पति वर्ग',
      pinCallouts: [
        { num: 1, x: 30, y: 35, label: 'उष्णकटिबंधीय पर्णपाती', fact: 'भारत में सर्वाधिक क्षेत्रफल (सागौन, साल, चंदन)' },
        { num: 2, x: 30, y: 65, label: 'मैंग्रोव (सुंदरबन)', fact: 'सुंदरी वृक्ष; सर्वाधिक मैंग्रोव पश्चिम बंगाल फिर गुजरात में' },
      ],
    },
  ],
  geo_agri_minerals_transport: [
    {
      sourceRef: 'भारत का भूगोल (The Repeaters Official) · Ch 7 कृषि (पृष्ठ 145)',
      titleHi: 'रबी, खरीफ व जायद फसल चक्र तथा हरित क्रांति',
      pinCallouts: [
        { num: 1, x: 30, y: 35, label: 'खरीफ vs रबी फसल', fact: 'खरीफ (जून–अक्टू: धान, मक्का) · रबी (अक्टू–मार्च: गेहूँ, सरसों)' },
        { num: 2, x: 30, y: 65, label: 'हरित क्रांति (1966–67)', fact: 'भारत में एम.एस. स्वामीनाथन व विश्व में नॉर्मन बोरलॉग' },
      ],
    },
    {
      sourceRef: 'भारत का भूगोल (The Repeaters Official) · Ch 8 खनिज (पृष्ठ 154)',
      titleHi: 'भारत के प्रमुख खनिज अयस्क, कोयला व ऊर्जा संसाधन बेल्ट',
      pinCallouts: [
        { num: 1, x: 30, y: 35, label: 'छोटानागपुर व प्रमुख खानें', fact: 'झरिया (कोयला), खेतड़ी (तांबा), कोडरमा (अभ्रक), कोलार (सोना)' },
        { num: 2, x: 30, y: 65, label: 'परमाणु व तेल क्षेत्र', fact: 'तारापुर (प्रथम, MH), कुडनकुलम (TN), डिगबोई (असम 1901)' },
      ],
    },
  ],
  geo_world_geo: [
    {
      sourceRef: 'विश्व एवं भारत भूगोल (Test RanKING) · Ch 12 वायुमंडल (पृष्ठ 122)',
      titleHi: 'वायुमंडल की 5 परतें, दाब पेटियाँ व ग्रहीय पवनें',
      pinCallouts: [
        { num: 1, x: 30, y: 35, label: 'क्षोभ व समताप मंडल', fact: 'मौसम घटनाएँ क्षोभमंडल में; ओजोन परत व जेट समतापमंडल में' },
        { num: 2, x: 30, y: 65, label: 'व्यापारिक व पछुआ पवन', fact: 'कोरिओलिस बल से उत्तरी गोलार्ध में दाईं ओर विक्षेपण' },
      ],
    },
    {
      sourceRef: 'विश्व एवं भारत भूगोल (Test RanKING) · Ch 2 शैल चक्र (पृष्ठ 15)',
      titleHi: 'विश्व भू-आकृति — आग्नेय, अवसादी व कायांतरित शैल चक्र',
      pinCallouts: [
        { num: 1, x: 30, y: 35, label: 'वलित पर्वत (Fold Mtns)', fact: 'हिमालय, एंडीज, रॉकीज़, आल्प्स — प्लेट अभिसरण से निर्मित' },
        { num: 2, x: 30, y: 65, label: 'भ्रंश घाटी व ब्लॉक पर्वत', fact: 'सतपुड़ा, विंध्य व यूरोप का ब्लैक फॉरेस्ट प्रमुख ब्लॉक पर्वत' },
      ],
    },
  ],
  pol_making_preamble: [
    {
      sourceRef: 'भारतीय राजव्यवस्था (Test RanKING) · Ch 2 समितियाँ (पृष्ठ 8)',
      titleHi: 'संविधान सभा की 8 प्रमुख समितियाँ व अध्यक्ष सारणी',
      pinCallouts: [
        { num: 1, x: 30, y: 35, label: 'प्रारूप समिति (7 सदस्य)', fact: '29 अगस्त 1947 गठन · अध्यक्ष डॉ. बी.आर. आंबेडकर' },
        { num: 2, x: 30, y: 65, label: 'संघ vs प्रांतीय समिति', fact: 'संघ शक्ति (नेहरू) · प्रांतीय व मूल अधिकार (पटेल)' },
      ],
    },
    {
      sourceRef: 'भारतीय राजव्यवस्था (Test RanKING) · Ch 3 भाग व अनुसूची (पृष्ठ 10)',
      titleHi: 'संविधान के 22 भाग व अनुच्छेद सीमा पूर्ण चार्ट',
      pinCallouts: [
        { num: 1, x: 30, y: 30, label: 'भाग I–IVA (Art 1–51A)', fact: 'संघ, नागरिकता, मूल अधिकार, DPSP व मूल कर्तव्य' },
        { num: 2, x: 30, y: 70, label: 'भाग XV, XVIII, XX', fact: 'XV निर्वाचन (324), XVIII आपातकाल (352), XX संशोधन (368)' },
      ],
    },
    {
      sourceRef: 'भारतीय राजव्यवस्था (Test RanKING) · Ch 4 प्रस्तावना (पृष्ठ 11)',
      titleHi: 'प्रस्तावना के 5 स्तंभ, न्याय व 42वाँ संशोधन (1976)',
      pinCallouts: [
        { num: 1, x: 30, y: 35, label: 'केवल 1 बार संशोधन (1976)', fact: 'समाजवादी, पंथनिरपेक्ष व अखंडता तीन नए शब्द जुड़े' },
        { num: 2, x: 30, y: 65, label: 'केशवानंद भारती (1973)', fact: 'प्रस्तावना संविधान का भाग है (मूल ढांचा सिद्धांत)' },
      ],
    },
  ],
  pol_rights_dpsp: [
    {
      sourceRef: 'Polity 2.0 (The Repeaters Official) · Ch 10 मूल अधिकार (पृष्ठ 34)',
      titleHi: 'मौलिक अधिकार (भाग-3, Art 12–35) व वर्गीकरण',
      pinCallouts: [
        { num: 1, x: 30, y: 35, label: 'केवल नागरिकों को प्राप्त (15,16,19,29,30)', fact: 'ये 5 अनुच्छेद विदेशियों को प्राप्त नहीं हैं!' },
        { num: 2, x: 30, y: 65, label: 'आपातकाल में भी सुरक्षित (20–21)', fact: '44वें संशोधन (1978) द्वारा Art 20 व 21 अटल' },
      ],
    },
    {
      sourceRef: 'Polity 2.0 (The Repeaters Official) · Ch 36–37 संशोधन (पृष्ठ 149)',
      titleHi: 'मौलिक अधिकार निलंबन नियम व प्रमुख संशोधन',
      pinCallouts: [
        { num: 1, x: 30, y: 35, label: '86वाँ संशोधन (2002)', fact: 'Art 21A (6–14 वर्ष शिक्षा), Art 45 व 51A(k) जोड़ा गया' },
        { num: 2, x: 30, y: 65, label: '42वाँ सं. (भाग IVA)', fact: 'स्वर्ण सिंह समिति पर 10 मौलिक कर्तव्य (वर्तमान में 11)' },
      ],
    },
  ],
  pol_parliament_state: [
    {
      sourceRef: 'भारतीय राजव्यवस्था (Test RanKING) · Ch 8 संसद व बैठक (पृष्ठ 31)',
      titleHi: 'संसद संयुक्त बैठक (Art 108) व धन विधेयक (Art 110)',
      pinCallouts: [
        { num: 1, x: 30, y: 35, label: 'संयुक्त बैठक (Art 108)', fact: 'राष्ट्रपति बुलाते हैं · अध्यक्षता लोकसभा अध्यक्ष करते हैं' },
        { num: 2, x: 30, y: 65, label: 'धन विधेयक (Art 110)', fact: 'केवल लोकसभा में पेश; राज्यसभा अधिकतम 14 दिन रोक सकती' },
      ],
    },
    {
      sourceRef: 'Polity 2.0 (The Repeaters Official) · Ch 21 बजट व निधि (पृष्ठ 95)',
      titleHi: 'वार्षिक वित्तीय विवरण (Art 112), संचित व आकस्मिक निधि',
      pinCallouts: [
        { num: 1, x: 30, y: 35, label: 'संचित निधि (Art 266)', fact: 'संसद की अनुमति बिना कोई व्यय नहीं; सभी कर जमा' },
        { num: 2, x: 30, y: 65, label: 'आकस्मिक निधि (Art 267)', fact: 'राष्ट्रपति के अधीन आपदा/आकस्मिक व्यय हेतु (₹30,000 करोड़)' },
      ],
    },
  ],
  pol_union_exec: [
    {
      sourceRef: 'Polity 2.0 (The Repeaters Official) · Ch 14–16 राष्ट्रपति व संसद',
      titleHi: 'राष्ट्रपति विधायी शक्तियाँ, वीटो व संयुक्त बैठक (Art 108/111)',
      pinCallouts: [
        { num: 1, x: 30, y: 35, label: 'अध्यादेश (Art 123 / 213)', fact: 'राष्ट्रपति Art 123 व राज्यपाल Art 213 से जारी करते' },
        { num: 2, x: 30, y: 65, label: 'धन विधेयक पर निर्णय', fact: 'राष्ट्रपति की पूर्व अनुमति अनिवार्य; पुनर्विचार को नहीं लौटा सकते' },
      ],
    },
    {
      sourceRef: 'Polity 2.0 (The Repeaters Official) · Ch 32–34 प्रमुख नियुक्तियाँ (पृष्ठ 136)',
      titleHi: 'राष्ट्रपति द्वारा नियुक्त प्रमुख पद (CAG, ECI, महान्यायवादी)',
      pinCallouts: [
        { num: 1, x: 30, y: 35, label: 'महान्यायवादी (Art 76)', fact: 'देश के सर्वोच्च विधि अधिकारी; संसद कार्यवाही में भाग, वोट नहीं' },
        { num: 2, x: 30, y: 65, label: 'नियुक्ति शक्तियाँ', fact: 'PM (Art 75), राज्यपाल (Art 155), CAG, UPSC, मुख्य निर्वाचन आयुक्त' },
      ],
    },
  ],
  pol_judiciary_bodies: [
    {
      sourceRef: 'भारतीय राजव्यवस्था (Test RanKING) · Ch 10 हाई कोर्ट (पृष्ठ 40)',
      titleHi: 'संयुक्त उच्च न्यायालय क्षेत्राधिकार व संवैधानिक निकाय',
      pinCallouts: [
        { num: 1, x: 30, y: 35, label: 'साझा हाई कोर्ट', fact: 'बॉम्बे (MH/गोवा/DNH), गुवाहाटी (4 राज्य), कलकत्ता (WB/A&N)' },
        { num: 2, x: 30, y: 65, label: 'रिट शक्ति तुलना', fact: 'SC Art 32 (केवल FR) · HC Art 226 (FR + कानूनी अधिकार)' },
      ],
    },
    {
      sourceRef: 'Polity 2.0 (The Repeaters Official) · Ch 32 संवैधानिक निकाय (पृष्ठ 136)',
      titleHi: 'निर्वाचन आयोग (324), CAG (148) व वित्त आयोग (280)',
      pinCallouts: [
        { num: 1, x: 30, y: 35, label: 'ECI (25 जन 1950)', fact: 'Art 324 — लोकसभा/विधानसभा/राष्ट्रपति चुनाव; 61वाँ सं. आयु 18' },
        { num: 2, x: 30, y: 65, label: 'CAG व वित्त आयोग', fact: 'CAG (Art 148) लेखा रक्षक; वित्त आयोग (Art 280) 16वें अध्यक्ष पनगढ़िया' },
      ],
    },
    {
      sourceRef: 'Polity 2.0 (The Repeaters Official) · Ch 35 गैर-संवैधानिक (पृष्ठ 148)',
      titleHi: 'गैर-संवैधानिक निकाय — NHRC, CVC, CBI, लोकपाल व NITI',
      pinCallouts: [
        { num: 1, x: 30, y: 35, label: 'NHRC (1993 सांविधिक)', fact: 'मानवाधिकार संरक्षण अधिनियम 1993; कार्यकाल 3 वर्ष/70 आयु' },
        { num: 2, x: 30, y: 65, label: 'CVC व लोकपाल', fact: 'CVC (1964 संथानम समिति); लोकपाल अधिनियम 2013' },
      ],
    },
  ],
  pol_panchayat_federal: [
    {
      sourceRef: 'Polity 2.0 (The Repeaters Official) · Ch 29 पंचायतें (पृष्ठ 131)',
      titleHi: 'त्रि-स्तरीय पंचायती राज (भाग IX, Art 243) व समितियाँ',
      pinCallouts: [
        { num: 1, x: 30, y: 35, label: 'नागौर (2 अक्टू 1959)', fact: 'बलवंत राय मेहता (त्रि-स्तरीय); अशोक मेहता (द्वि-स्तरीय 1977)' },
        { num: 2, x: 30, y: 65, label: '73वाँ-74वाँ संशोधन (1992)', fact: '11वीं अनुसूची (29 विषय पंचायत) व 12वीं अनुसूची (18 विषय नगर)' },
      ],
    },
    {
      sourceRef: 'Polity 2.0 (The Repeaters Official) · Ch 36 आपातकाल (पृष्ठ 149)',
      titleHi: 'भाग XVIII आपातकालीन प्रावधान (Art 352, 356, 360)',
      pinCallouts: [
        { num: 1, x: 30, y: 35, label: 'राष्ट्रीय आपात (Art 352)', fact: '3 बार लागू (1962, 1971, 1975); 44वें सं. से "सशस्त्र विद्रोह" जुड़ा' },
        { num: 2, x: 30, y: 65, label: 'राष्ट्रपति शासन व वित्तीय', fact: 'Art 356 राज्य संकट; Art 360 वित्तीय आपात (भारत में 0 बार)' },
      ],
    },
    {
      sourceRef: 'Polity 2.0 (The Repeaters Official) · भाग IX, XVII, XVIII',
      titleHi: 'राजभाषा (Art 343), आठवीं अनुसूची (22 भाषाएँ) व सूचियाँ',
      pinCallouts: [
        { num: 1, x: 30, y: 45, label: 'भाग XVII राजभाषा (343–351)', fact: '14 सितम्बर 1949 हिंदी राजभाषा; 8वीं अनुसूची में 22 भाषाएँ' },
        { num: 2, x: 30, y: 70, label: '7वीं अनुसूची सूचियाँ', fact: 'संघ (100), राज्य (61) व समवर्ती सूची (52 विषय)' },
      ],
    },
  ],
  // Overlapping Book Plates for Economy, Heritage/Culture & Geo-Chem/Atmosphere
  eco_basics_gdp_planning: [
    {
      sourceRef: 'Polity 2.0 (The Repeaters Official) · Ch 35 नीति आयोग (पृष्ठ 148)',
      titleHi: 'नीति आयोग (1 जन 2015) व गैर-संवैधानिक संस्था ढांचा',
      pinCallouts: [
        { num: 1, x: 30, y: 35, label: 'NITI आयोग (थिंक टैंक)', fact: 'योजना आयोग (1950) के स्थान पर; अध्यक्ष प्रधानमंत्री, सहकारी संघवाद' },
        { num: 2, x: 30, y: 65, label: 'पंचवर्षीय योजना विरासत', fact: '1st हैरोड-डोमर (कृषि), 2nd महालनोबिस (उद्योग), नीति 2015 से' },
      ],
    },
    {
      sourceRef: 'भारत का भूगोल (The Repeaters Official) · Ch 7 कृषि अर्थशास्त्र (पृष्ठ 145)',
      titleHi: 'प्राथमिक क्षेत्र — भारतीय कृषि, MSP व हरित क्रांति उत्पादन',
      pinCallouts: [
        { num: 1, x: 30, y: 35, label: 'प्राथमिक क्षेत्र आधार', fact: 'कृषि, मत्स्य, वानिकी — सर्वाधिक रोजगार; तृतीयक (सेवा) सर्वाधिक GDP' },
        { num: 2, x: 30, y: 65, label: 'प्रमुख क्रांतियाँ', fact: 'हरित (अनाज), श्वेत (दुग्ध — कुरियन), नीली (मत्स्य), पीली (तिलहन)' },
      ],
    },
  ],
  eco_rbi_banking_budget: [
    {
      sourceRef: 'Polity 2.0 (The Repeaters Official) · Ch 21–22 बजट व निधियाँ (पृष्ठ 95)',
      titleHi: 'केंद्रीय बजट (Art 112), संचित निधि (266) व वित्तीय समितियाँ',
      pinCallouts: [
        { num: 1, x: 30, y: 35, label: 'वार्षिक वित्तीय विवरण (112)', fact: 'राजस्व व पूंजीगत बजट, राजकोषीय घाटा = कुल व्यय - (राजस्व + गैर-ऋण)' },
        { num: 2, x: 30, y: 65, label: 'लोक लेखा समिति (PAC)', fact: '22 सदस्य (15 LS + 7 RS); CAG रिपोर्ट की जाँच करती है' },
      ],
    },
    {
      sourceRef: 'Polity 2.0 (The Repeaters Official) · Ch 32 वित्त आयोग (पृष्ठ 142)',
      titleHi: 'वित्त आयोग (Art 280), CAG (Art 148) व कर वितरण संरचना',
      pinCallouts: [
        { num: 1, x: 30, y: 35, label: 'वित्त आयोग (Art 280)', fact: 'केंद्र-राज्य कर बँटवारा; 15वें एन.के. सिंह, 16वें अरविंद पनगढ़िया' },
        { num: 2, x: 30, y: 65, label: 'GST (101वाँ सं. 2017)', fact: 'Art 279A GST परिषद (वित्त मंत्री अध्यक्ष); अप्रत्यक्ष कर एकीकरण' },
      ],
    },
  ],
  stat_orgs_unesco_monuments: [
    {
      sourceRef: 'प्राचीन भारत (The Repeaters Official) · Ch 16 चोल स्थापत्य (पृष्ठ 101)',
      titleHi: 'UNESCO धरोहर — बृहदेश्वर मंदिर (तंजौर) व द्रविड़ शैली',
      pinCallouts: [
        { num: 1, x: 30, y: 35, label: 'ग्रेट लिविंग चोल मंदिर', fact: 'तंजौर (राजराज I), गंगैकोंडचोलपुरम व ऐरावतेश्वर (UNESCO सूची)' },
        { num: 2, x: 30, y: 65, label: 'मंदिर वास्तुकला', fact: 'उत्तर में नागर (खजुराहो/कोणार्क) · दक्षिण में द्रविड़ (गोपुरम/विमान)' },
      ],
    },
    {
      sourceRef: 'मध्यकालीन इतिहास 2.0 (The Repeaters Official) · Ch 15 स्थापत्य (पृष्ठ 49)',
      titleHi: 'UNESCO विश्व धरोहर — ताजमहल, लाल किला व हुमायूँ मकबरा',
      pinCallouts: [
        { num: 1, x: 30, y: 35, label: 'ताजमहल (1983 UNESCO)', fact: 'आगरा में 1632–53 निर्मित चारबाग व संगमरमर शैली (उस्ताद लाहौरी)' },
        { num: 2, x: 30, y: 65, label: 'लाल किला व फतेहपुर सीकरी', fact: 'दिल्ली लाल किला (शाहजहाँ), बुलंद दरवाजा (अकबर), हम्पी (विजयनगर)' },
      ],
    },
  ],
  stat_awards_books_sports: [
    {
      sourceRef: 'प्राचीन भारत (The Repeaters Official) · Ch 11 शास्त्रीय साहित्य (पृष्ठ 70)',
      titleHi: 'प्राचीन भारतीय क्लासिक ग्रंथ — कालिदास, कौटिल्य व आर्यभट्ट',
      pinCallouts: [
        { num: 1, x: 30, y: 35, label: 'कालिदास व विष्णु शर्मा', fact: 'अभिज्ञानशाकुंतलम्, मेघदूत, रघुवंश (कालिदास); पंचतंत्र (विष्णु शर्मा)' },
        { num: 2, x: 30, y: 65, label: 'अन्य कालजयी रचनाएँ', fact: 'अर्थशास्त्र (चाणक्य), इंडिका (मेगस्थनीज), राजतरंगिणी (कल्हण)' },
      ],
    },
  ],
  stat_dance_music_fest: [
    {
      sourceRef: 'मध्यकालीन इतिहास (Test RanKING) · Ch 8 भक्ति-संगीत विरासत (पृष्ठ 41)',
      titleHi: 'भक्ति संत, सूफी संगीत (अमीर खुसरो) व शास्त्रीय संस्कृति जड़ें',
      pinCallouts: [
        { num: 1, x: 30, y: 35, label: 'असम-बंगाल भक्ति नृत्य', fact: 'श्रीमंत शंकरदेव (सत्रिया नृत्य, असम) व चैतन्य महाप्रभु (कीर्तन)' },
        { num: 2, x: 30, y: 65, label: 'सामवेद व वाद्य जड़ें', fact: 'सामवेद संगीत आधार; अमीर खुसरो (तबला/सितार आविष्कार श्रेय)' },
      ],
    },
  ],
  stat_days_first_misc: [
    {
      sourceRef: 'आधुनिक भारत (The Repeaters Official) · Ch 10 प्रथम भारतीय सूची (पृष्ठ 46)',
      titleHi: 'प्रथम भारतीय व प्रमुख राष्ट्रीय दिवस (INC, प्रवासी दिवस)',
      pinCallouts: [
        { num: 1, x: 30, y: 35, label: 'कांग्रेस प्रथम तथ्य', fact: 'प्रथम अध्यक्ष डब्ल्यू.सी. बनर्जी · प्रथम महिला एनी बेसेंट · प्रथम भारतीय सरोजिनी' },
        { num: 2, x: 30, y: 65, label: 'प्रमुख दिवस कड़ी', fact: '9 जन (प्रवासी दिवस 1915), 25 जन (मतदाता 1950), 26 नव (संविधान 1949)' },
      ],
    },
    {
      sourceRef: 'आधुनिक भारत (The Repeaters Official) · Ch 13 दिवस व प्रतीक (पृष्ठ 63)',
      titleHi: 'राष्ट्रीय आंदोलन आधारित दिवस (प्रवासी, अहिंसा, शहीद दिवस)',
      pinCallouts: [
        { num: 1, x: 30, y: 35, label: '9 जन / 30 जन / 2 अक्टू', fact: '9 जन प्रवासी दिवस · 30 जन शहीद दिवस · 2 अक्टू अहिंसा दिवस' },
        { num: 2, x: 30, y: 65, label: 'राष्ट्रीय प्रतीक (भारत भूगोल)', fact: '82.5°E IST, 22 भाषाएँ व जनगणना/लोक उपनाम त्वरित संदर्भ' },
      ],
    },
  ],
  chem_periodic_acids_metals: [
    {
      sourceRef: 'भारत का भूगोल (The Repeaters Official) · Ch 8 धातु एवं अयस्क (पृष्ठ 154)',
      titleHi: 'धातु अयस्क एवं प्रमुख यौगिक स्रोत (बॉक्साइट, हेमेटाइट, सिनेबार)',
      pinCallouts: [
        { num: 1, x: 30, y: 35, label: 'प्रमुख अयस्क जोड़ी', fact: 'अल्युमिनियम ➔ बॉक्साइट · लोहा ➔ हेमेटाइट · पारा ➔ सिनेबार' },
        { num: 2, x: 30, y: 65, label: 'धातु व मिश्रधातु उपयोग', fact: 'तांबा (खेतड़ी), जस्ता-सीसा (जावर); पीतल = Cu+Zn, कांसा = Cu+Sn' },
      ],
    },
  ],
  phy_optics_sound_heat: [
    {
      sourceRef: 'विश्व एवं भारत भूगोल (Test RanKING) · Ch 12 वायुमंडल किरणें (पृष्ठ 122)',
      titleHi: 'वायुमंडलीय अपवर्तन, रेले प्रकीर्णन व पराबैंगनी (UV/O₃)',
      pinCallouts: [
        { num: 1, x: 30, y: 35, label: 'नीला आकाश व टिमटिमाना', fact: 'नीला आकाश = रेले प्रकीर्णन · तारों का टिमटिमाना = वायुमंडलीय अपवर्तन' },
        { num: 2, x: 30, y: 65, label: 'ओजोन व ग्रीनहाउस', fact: 'समतापमंडल में O₃ (UV रोकती) · IR विकिरण से ग्रीनहाउस प्रभाव' },
      ],
    },
  ],
};

// Domain pyramid hierarchies per subject/chapter for Archetype 6 (Hierarchy / Pyramid Visual Card)
const SUBJECT_PYRAMIDS: Record<string, { level: string; title: string; detail: string }[]> = {
  history: [
    { level: 'शिखर (Apex)', title: 'प्रमुख शासक / संस्थापक', detail: 'स्रोत ग्रंथ व प्रारंभिक कालानुक्रमिक नींव' },
    { level: 'प्रशासन (Admin)', title: 'केंद्रीय शासन व कर व्यवस्था', detail: 'मंत्रिपरिषद, प्रांत, भूमि राजस्व व मुद्रा प्रणाली' },
    { level: 'विरासत (Legacy)', title: 'स्थापत्य, साहित्य व यात्री', detail: 'अभिलेख, मंदिर शैली, पुस्तकें व विदेशी यात्री' },
    { level: 'आधार (Base)', title: 'PYQ परीक्षा ट्रेंड', detail: 'वर्ष, मिलान जोड़ी व संस्थापक डायरेक्ट प्रश्न' },
  ],
  polity: [
    { level: 'सर्वोच्च (Supreme)', title: 'भारतीय संविधान (मूल ढांचा)', detail: 'हम भारत के लोग — संप्रभु, लोकतांत्रिक गणराज्य' },
    { level: 'केंद्र (Union)', title: 'संसद, राष्ट्रपति व सुप्रीम कोर्ट', detail: 'विधायिका (79), कार्यपालिका (52–78) व न्यायपालिका (124)' },
    { level: 'राज्य (State)', title: 'राज्यपाल, विधानसभा व हाई कोर्ट', detail: 'भाग-6 (Art 152–237): राज्य कार्यपालिका व विधानमंडल' },
    { level: 'स्थानीय (Local)', title: 'पंचायती राज व नगरपालिका', detail: 'भाग IX & IXA (73वाँ-74वाँ संशोधन) — जमीनी लोकतंत्र' },
  ],
  geography: [
    { level: 'शिखर (Zone 1)', title: 'हिमालय / उच्चावच / स्रोत', detail: 'उद्गम, सर्वोच्च चोटियाँ व अक्षांशीय स्थिति' },
    { level: 'मध्य (Zone 2)', title: 'प्रमुख नदियाँ, दर्रे व जलवायु', detail: 'सहायक नदियाँ, मानसूनी हवाएँ व पर्वतीय मार्ग' },
    { level: 'मैदान (Zone 3)', title: 'मृदा, फसल, बांध व अभयारण्य', detail: 'संसाधन, राष्ट्रीय उद्यान व रामसर आर्द्रभूमि' },
    { level: 'आधार (Zone 4)', title: 'परिवहन, बंदरगाह व मानचित्र', detail: 'NH-44, रेलवे जोन, सीमाएँ व 8°/9°/10° चैनल' },
  ],
  biology: [
    { level: 'स्तर 1 (Micro)', title: 'कोशिका व अणु (Cell / DNA)', detail: 'कोशिकांग, ATP, जीन व क्रोमोसोम आधार' },
    { level: 'स्तर 2 (Tissue)', title: 'ऊतक व एंजाइम/हार्मोन', detail: 'जाइलम-फ्लोएम, पाचक एंजाइम व ग्रंथियाँ' },
    { level: 'स्तर 3 (Organ)', title: 'हृदय, मस्तिष्क, यकृत व वृक्क', detail: 'मानव तंत्र की कार्यप्रणाली व मुख्य इकाइयाँ' },
    { level: 'स्तर 4 (Health)', title: 'रोग, टीके व विटामिन', detail: 'रोगजनक (जीवाणु/विषाणु), परीक्षण व कमी जनित रोग' },
  ],
  physics_chem: [
    { level: 'नियम (Law)', title: 'मूल सिद्धांत व सूत्र', detail: 'SI मात्रक, गति नियम, ओम नियम व pH पैमाना' },
    { level: 'गुण (Property)', title: 'परमाणु व भौतिक व्यवहार', detail: 'TIR, लेंस, प्रतिरोध संयोजन व आवर्त गुण' },
    { level: 'यौगिक (Material)', title: 'लवण, अयस्क व बहुलक', detail: 'रासायनिक सूत्र, मिश्रधातु व अम्ल स्रोत' },
    { level: 'अनुप्रयोग (App)', title: 'दैनिक जीवन व उपकरण', detail: 'फ्यूज, बल्ब, LPG/CNG, दर्पण व मापक यंत्र' },
  ],
  economy_comp: [
    { level: 'शीर्ष (Core)', title: 'नियामक संस्थाएँ व CPU', detail: 'RBI, NITI आयोग, SEBI, GST परिषद / ALU+CU' },
    { level: 'प्रणाली (Layer)', title: 'नीति उपकरण व मेमोरी क्रम', detail: 'रेपो, CRR, SLR, बजट / रजिस्टर ➔ कैश ➔ RAM' },
    { level: 'प्रोटोकॉल (Flow)', title: 'बाजार/कर व OSI नेटवर्किंग', detail: 'प्रत्यक्ष-अप्रत्यक्ष कर / TCP-IP, HTTP, SMTP' },
    { level: 'कौशल (Skill)', title: 'शॉर्टकट कीज़ व साइबर सुरक्षा', detail: 'MS Excel सूत्र, Ctrl शॉर्टकट व वायरस सुरक्षा' },
  ],
  static_gk: [
    { level: 'विरासत (Heritage)', title: 'UNESCO स्थल व शास्त्रीय नृत्य', detail: '8 शास्त्रीय नृत्य व 43+ विश्व धरोहर स्थल' },
    { level: 'व्यक्तित्व (Icon)', title: 'प्रसिद्ध वादक, लेखक व विजेता', detail: 'भारत रत्न, नोबेल, घराने व आत्मकथाएँ' },
    { level: 'संस्था (Org)', title: 'मुख्यालय, अनुसंधान व खेल कप', detail: 'UN, WHO, ISRO, BARC व प्रमुख ट्रॉफियाँ' },
    { level: 'आँकड़े (Data)', title: 'जनगणना 2011 व महत्वपूर्ण दिवस', detail: 'साक्षरता 74.04%, लिंगानुपात 943 व राष्ट्रीय दिवस' },
  ],
  current_affairs: [
    { level: 'राष्ट्रीय (National)', title: 'योजनाएँ, बजट व संवैधानिक नियुक्तियाँ', detail: 'सरकारी मिशन, प्रमुख अध्यक्ष व सूचकांक रैंक' },
    { level: 'विज्ञान (Tech)', title: 'ISRO मिशन व रक्षा अभ्यास', detail: 'चंद्रयान-3, आदित्य-L1, SpaDeX व युद्धाभ्यास' },
    { level: 'खेल (Sports)', title: 'ओलंपिक, क्रिकेट व शतरंज', detail: 'पेरिस 2024 पदक, ICC ट्रॉफी व डी. गुकेश' },
    { level: 'वैश्विक (Global)', title: 'शिखर सम्मेलन व प्रमुख पुरस्कार', detail: 'G20, BRICS, COP, पद्म व नोबेल 2024–25' },
  ],
};

/** Strictly clamps any revision bullet anchor to crisp 6–10 word scannable trigger format */
export function clampShortAnchor(raw: string): string {
  const clean = raw
    .replace(/\s+/g, ' ')
    .replace(/[।]+$/g, '')
    .trim();
  const words = clean.split(/\s+/);
  if (words.length <= 10 && clean.length <= 68) {
    return clean;
  }
  const sliced = words.slice(0, 10).join(' ');
  if (sliced.length <= 72) {
    return sliced.replace(/[,;:\-–]+$/, '').trim();
  }
  return sliced.slice(0, 68).replace(/\s+\S*$/, '').trim();
}

export function buildLiveMcqsForTopic(
  topic: TopicMeta,
  topicQuestions: GkQuestion[]
): { q: string; options: string[]; answerIndex: number; tip: string }[] {
  const sorted = [...topicQuestions].sort((a, b) => b.repeatCount - a.repeatCount || b.examYear.localeCompare(a.examYear));
  const picks: { q: string; options: string[]; answerIndex: number; tip: string }[] = [];
  const seen = new Set<string>();
  for (const q of sorted) {
    const key = q.question.slice(0, 42);
    if (seen.has(key) || q.options.length < 4) continue;
    seen.add(key);
    const ans = q.options[q.answerIndex]?.text || '';
    picks.push({
      q: q.question.length > 105 ? q.question.slice(0, 102) + '...' : q.question,
      options: q.options.slice(0, 4).map((o) => o.text),
      answerIndex: q.answerIndex,
      tip: `${q.examYear} S${q.setNum} · सही उत्तर: ${ans} (${q.subBlockTitle.split('—')[0].trim()})`,
    });
    if (picks.length >= 3) break;
  }
  return picks;
}

export function enhanceVaultWithBooks(
  topic: TopicMeta,
  baseVault: VisualVaultTopic,
  topicQuestions: GkQuestion[],
  subjectNameHi: string
): VisualVaultTopic {
  const citation = BOOK_CITATIONS_BY_TOPIC[topic.id];
  const plates = BOOK_INFOGRAPHICS_BY_TOPIC[topic.id] || [];
  const topRepeatCount = topicQuestions.filter((q) => q.repeatCount >= 2).length;
  const sub1 = topic.subBlocks[0];
  const sub2 = topic.subBlocks[1] || topic.subBlocks[0];
  const sub3 = topic.subBlocks[2] || topic.subBlocks[1] || topic.subBlocks[0];

  const baseSlides = baseVault.pptDeck;
  const cmpSlide = baseSlides.find((s) => s.layout === 'comparison');
  const tlSlide = baseSlides.find((s) => s.layout === 'timeline');
  const anatSlide = baseSlides.find((s) => s.layout === 'anatomy');
  const mnSlide = baseSlides.find((s) => s.layout === 'mnemonic');
  const trapSlide = baseSlides.find((s) => s.layout === 'trap');
  const s7 = baseSlides[6];
  const s8 = baseSlides[7];

  const primaryPlate = plates[0];
  const secondaryPlate = plates[1] || plates[0];
  const liveMcqs = buildLiveMcqsForTopic(topic, topicQuestions);

  const toInfographicBlocks = (
    spec?: BookInfographicSpec
  ): { label: string; value: string; note?: string }[] | undefined => {
    if (!spec) return undefined;
    return spec.pinCallouts.map((pc) => ({
      label: `PIN ${pc.num} · ${pc.label}`,
      value: pc.fact,
    }));
  };

  // Build 11-14 Slide Infographic Deck spanning ALL 8 Visual Archetypes
  const deck: PptSlide[] = [
    // 1. Archetype 1: Chapter Blueprint & Weightage Slide
    {
      id: `${topic.id}_s1_blueprint`,
      layout: 'blueprint',
      archetype: 'blueprint',
      badge: `ARCHETYPE 1 · CHAPTER BLUEPRINT · ROI #${topic.roiPriority}`,
      title: `${topic.titleHi} — परीक्षा ब्लूप्रिंट`,
      subtitle: clampShortAnchor(topic.storyArc),
      sourceRef: citation,
      blueprintStats: [
        { label: 'कुल PYQs (2024–25)', value: `${topicQuestions.length} प्रश्न`, note: `${topRepeatCount} बार-बार दोहराए गए` },
        { label: 'प्रमुख उप-अध्याय', value: `${topic.subBlocks.length} खंड`, note: sub1.title.split('—')[0].trim() },
        { label: 'प्राथमिकता (ROI)', value: `Rank #${topic.roiPriority}`, note: subjectNameHi },
        { label: 'अध्ययन माध्यम', value: primaryPlate ? 'Infographic + PYQ' : 'Atlas + PYQ', note: citation ? 'पुस्तक प्रमाणित' : 'NCERT/PYQ आधारित' },
      ],
      bullets: topic.subBlocks.map((sb) => ({
        trigger: sb.title.split('—')[0].trim(),
        fact: clampShortAnchor(sb.primerSummary.split('।')[0]),
      })),
    },
    // 2. Archetype 2: Interactive Book Master Table Matrix
    {
      id: `${topic.id}_s2_master_table`,
      layout: 'comparison',
      archetype: 'master_table',
      badge: 'ARCHETYPE 2 · INTERACTIVE MASTER TABLE (TAP-TO-REVEAL)',
      title: cmpSlide?.title || `${topic.titleHi} — मास्टर तुलना तालिका`,
      subtitle: 'प्रत्येक सेल पर टैप कर सक्रिय स्मरण (Active Recall) करें',
      sourceRef: citation,
      compareCols: cmpSlide?.compareCols,
    },
    // 3. Archetype 3: Native Infographic + Studio Photo + Numbered Pin Callouts Slide
    {
      id: `${topic.id}_s3_visual_pins`,
      layout: 'hero',
      archetype: 'visual_pins',
      badge: primaryPlate ? 'ARCHETYPE 3 · REFERENCE INFOGRAPHIC + PIN CALLOUTS' : 'ARCHETYPE 3 · VISUAL REFERENCE + CALLOUTS',
      title: primaryPlate?.titleHi || `${topic.titleHi} — दृश्य मानचित्र व मुख्य बिंदु`,
      subtitle: clampShortAnchor(sub1.title),
      sourceRef: primaryPlate?.sourceRef || citation,
      infographicBlocks: toInfographicBlocks(primaryPlate),
      wikiQuery: primaryPlate?.wikiQuery || topic.wikiQueries[0],
      pinCallouts: primaryPlate?.pinCallouts || [
        { num: 1, x: 25, y: 30, label: sub1.title.split('—')[0].trim(), fact: clampShortAnchor(sub1.primerSummary) },
        { num: 2, x: 55, y: 50, label: sub2.title.split('—')[0].trim(), fact: clampShortAnchor(sub2.primerSummary) },
        { num: 3, x: 75, y: 70, label: sub3.title.split('—')[0].trim(), fact: clampShortAnchor(sub3.primerSummary) },
      ],
    },
    // 4. Archetype 3B: Interactive Diagram Canvas
    {
      id: `${topic.id}_s4_diagram`,
      layout: 'anatomy',
      archetype: 'visual_pins',
      badge: 'INTERACTIVE HOTSPOT PLATE',
      title: anatSlide?.title || `${topic.titleHi} — इंटरैक्टिव पिन डायग्राम`,
      subtitle: anatSlide?.subtitle || 'प्रत्येक पिन पर क्लिक करके तथ्य खोलें',
      diagramId: anatSlide?.diagramId,
      wikiQuery: anatSlide?.wikiQuery || topic.wikiQueries[1] || topic.wikiQueries[0],
    },
    // 5. Archetype 4: Chronological Domino Timeline
    {
      id: `${topic.id}_s5_timeline`,
      layout: 'timeline',
      archetype: 'timeline',
      badge: 'ARCHETYPE 4 · CHRONOLOGICAL DOMINO TIMELINE',
      title: tlSlide?.title || `${topic.titleHi} — क्रमिक डोमिनो टाइमलाइन`,
      subtitle: 'कहानी के क्रम में जोड़कर याद रखें (दिनांक व चरण)',
      sourceRef: citation,
      timelineSteps: (tlSlide?.timelineSteps || []).map((st) => ({
        yearOrStep: st.yearOrStep,
        label: st.label,
        note: clampShortAnchor(st.note),
      })),
    },
    // 6. Archetype 5: Confusing Twins Split Contrast Card (Rose vs Gold)
    {
      id: `${topic.id}_s6_contrast`,
      layout: 'trap',
      archetype: 'contrast_twins',
      badge: 'ARCHETYPE 5 · CONFUSING TWINS (ROSE VS GOLD)',
      title: 'एक जैसे दिखने वाले दो भ्रामक तथ्य — अंतर पकड़ें',
      subtitle: 'परीक्षा में सबसे ज्यादा निगेटिव मार्किंग यहीं होती है',
      sourceRef: citation,
      trapPairs: trapSlide?.trapPairs,
    },
    // 7. Archetype 6: Hierarchy / Pyramid Visual Card
    {
      id: `${topic.id}_s7_pyramid`,
      layout: 'pyramid',
      archetype: 'pyramid',
      badge: 'ARCHETYPE 6 · HIERARCHY / PYRAMID VISUAL',
      title: `${topic.titleHi} — पदानुक्रम पिरामिड`,
      subtitle: 'ऊपर से नीचे या मूल से शिखर तक संरचनात्मक समझ',
      sourceRef: citation,
      pyramidLevels: SUBJECT_PYRAMIDS[topic.subjectId] || SUBJECT_PYRAMIDS.history,
    },
    // 8. Archetype 7: Super-Mnemonic & Story Hook Slide
    {
      id: `${topic.id}_s8_mnemonic`,
      layout: 'mnemonic',
      archetype: 'mnemonic',
      badge: 'ARCHETYPE 7 · SUPER-MNEMONIC & STORY HOOK',
      title: mnSlide?.title || `शॉर्टकट ट्रिक: ${topic.titleEn}`,
      sourceRef: citation,
      mnemonicBox: mnSlide?.mnemonicBox,
      bullets: mnSlide?.bullets?.map((b) => ({
        trigger: b.trigger,
        fact: clampShortAnchor(b.fact),
        revealMask: true,
      })),
    },
    // 9. Micro-Block 1 Compact Drill (with 2nd Infographic if available)
    {
      id: `${topic.id}_s9_block1`,
      layout: 'hero',
      archetype: 'master_table',
      badge: 'BOOK MICRO-BLOCK 1 DRILL',
      title: sub1.title,
      subtitle: clampShortAnchor(sub1.primerSummary),
      sourceRef: secondaryPlate?.sourceRef || citation,
      infographicBlocks: plates[1] ? toInfographicBlocks(plates[1]) : undefined,
      wikiQuery: topic.wikiQueries[2] || topic.wikiQueries[0],
      bullets: (s7?.bullets || []).slice(0, 4).map((b) => ({
        trigger: b.trigger,
        fact: clampShortAnchor(b.fact),
        revealMask: true,
      })),
    },
    // 10. Micro-Block 2 & 3 Compact Drill
    {
      id: `${topic.id}_s10_block2`,
      layout: 'hero',
      archetype: 'master_table',
      badge: 'MICRO-BLOCK 2 & 3 DRILL',
      title: sub2.title,
      subtitle: clampShortAnchor(sub2.primerSummary),
      sourceRef: plates[2]?.sourceRef || citation,
      wikiQuery: topic.wikiQueries[3] || topic.wikiQueries[0],
      bullets: [
        ...(s8?.bullets || []).slice(0, 3).map((b) => ({
          trigger: b.trigger,
          fact: clampShortAnchor(b.fact),
          revealMask: true,
        })),
        {
          trigger: sub3.title.split('—')[0].trim(),
          fact: clampShortAnchor(sub3.primerSummary),
          revealMask: true,
        },
      ],
    },
    // 11. Archetype 8: 2024-2025 Exam Trap & Live 3-MCQ Check
    {
      id: `${topic.id}_s11_exam_check`,
      layout: 'trap',
      archetype: 'exam_trap',
      badge: 'ARCHETYPE 8 · 2024–25 EXAM TRAP & LIVE 3-MCQ CHECK',
      title: `${topic.titleHi} — लाइव परीक्षा जाँच (3 PYQs)`,
      subtitle: 'बिना देखे तीनों वास्तविक रेलवे प्रश्नों पर क्लिक करके जांचें',
      trapPairs: trapSlide?.trapPairs,
      liveMcqs,
    },
  ];

  // Insert extra curated book infographics cleanly into the deck
  for (let pi = 2; pi < plates.length; pi++) {
    const extraPlate = plates[pi];
    deck.splice(Math.min(10 + (pi - 2), deck.length - 1), 0, {
      id: `${topic.id}_s10b_book_infographic_${pi}`,
      layout: 'hero',
      archetype: 'visual_pins',
      badge: 'BOOK INFOGRAPHIC CARD',
      title: extraPlate.titleHi,
      subtitle: 'संदर्भ पुस्तक से संकलित प्रमुख बिंदु व सक्रिय स्मरण चार्ट',
      sourceRef: extraPlate.sourceRef,
      infographicBlocks: toInfographicBlocks(extraPlate),
      pinCallouts: extraPlate.pinCallouts,
    });
  }

  // Strictly enforce 6-10 word micro-bullets + add Book sourceRef on book-backed MicroTopicCards
  const microTopics: MicroTopicCard[] = baseVault.microTopics.map((mt) => ({
    ...mt,
    sourceRef: citation,
    bullets: mt.bullets.map((b) => ({
      trigger: b.trigger.slice(0, 42).trim(),
      anchor: clampShortAnchor(b.anchor),
    })),
  }));

  return {
    ...baseVault,
    pptDeck: deck,
    microTopics,
  };
}
