import type { SubjectId } from '../types/gk';

export type AtlasMediaType =
  | '3d_globe'
  | 'terrain_map'
  | 'history_map'
  | '3d_science'
  | 'wikimedia_plate';

export type Science3DSceneId =
  | 'solar_system'
  | 'earth_interior'
  | 'atmosphere'
  | 'bohr_atom'
  | 'optics_bench'
  | 'dna_helix'
  | 'carbon_allotropes'
  | 'human_heart';

export type MapLayerKind =
  | 'india_frontiers'
  | 'himalaya_passes'
  | 'india_rivers_dams'
  | 'monsoon_currents'
  | 'tectonic_volcanoes'
  | 'parks_ramsar_soils'
  | 'history_sites'
  | 'unesco_static';

export interface AtlasHotspot {
  id: string;
  labelHi: string;
  labelEn: string;
  factHi: string;
  lat?: number;
  lng?: number;
  elevationM?: number;
  color?: string;
}

export interface MountainPassPin {
  id: string;
  nameHi: string;
  nameEn: string;
  lat: number;
  lng: number;
  elevationM: number;
  stateOrUt: string;
  connects: string;
  examFact: string;
}

export interface RiverPathSpec {
  id: string;
  nameHi: string;
  nameEn: string;
  basin: 'Himalayan' | 'Peninsular' | 'World';
  origin: string;
  mouth: string;
  lengthKm: number;
  majorDams: string[];
  tributaries: string[];
  coords: [number, number][]; // [lng, lat]
  examTrick: string;
}

export interface GlobeArcSpec {
  id: string;
  labelHi: string;
  category: 'monsoon' | 'current' | 'history_route' | 'flight';
  color: string;
  from: [number, number]; // [lat, lng]
  to: [number, number];
  factHi: string;
}

export interface HistoryRouteSpec {
  id: string;
  titleHi: string;
  titleEn: string;
  eraLabel: string;
  yearNumeric: number;
  color: string;
  waypoints: {
    nameHi: string;
    nameEn: string;
    lat: number;
    lng: number;
    year: string;
    noteHi: string;
  }[];
}

export interface VisualAtlasItem {
  id: string;
  subjectId: SubjectId;
  topicId: string;
  titleHi: string;
  titleEn: string;
  subtitleHi: string;
  mediaType: AtlasMediaType;
  eraOrRegion: string;
  yearNumeric?: number;
  coords?: { lat: number; lng: number; zoom?: number };
  wikiQuery: string;
  secondaryWikiQuery?: string; // For Before/After or Confusing Twin visual comparison
  memoryTrick: string;
  facts: { trigger: string; detail: string }[];
  twinComparison?: {
    twinTitle: string;
    leftLabel: string;
    leftFact: string;
    rightLabel: string;
    rightFact: string;
  };
  pyqKeywords: string[];
  scienceSceneId?: Science3DSceneId;
  mapLayer?: MapLayerKind;
  hotspots?: AtlasHotspot[];
  examHighYield?: boolean;
}

/* ==================== 30+ MOUNTAIN PASSES (EXACT COORDS & ELEVATION) ==================== */
export const MOUNTAIN_PASSES: MountainPassPin[] = [
  { id: 'pass_karakoram', nameHi: 'काराकोरम दर्रा', nameEn: 'Karakoram Pass', lat: 35.513, lng: 77.825, elevationM: 5540, stateOrUt: 'Ladakh', connects: 'Leh ↔ Yarkand (Xinjiang)', examFact: 'भारत का सर्वाधिक ऊँचाई पर स्थित प्रमुख व्यापारिक दर्रा (Karakoram Range)।' },
  { id: 'pass_khardung', nameHi: 'खारदुंग ला', nameEn: 'Khardung La', lat: 34.279, lng: 77.604, elevationM: 5359, stateOrUt: 'Ladakh', connects: 'Leh ↔ Shyok / Nubra Valley', examFact: 'सियाचिन ग्लेशियर का प्रवेश द्वार; विश्व के सर्वोच्च मोटरेबल दर्रों में।' },
  { id: 'pass_umling', nameHi: 'उमलिंग ला', nameEn: 'Umling La', lat: 32.695, lng: 79.286, elevationM: 5798, stateOrUt: 'Ladakh', connects: 'Chisumle ↔ Demchok', examFact: 'BRO द्वारा निर्मित विश्व की सबसे ऊँची मोटरेबल सड़क (19,024 ft)।' },
  { id: 'pass_chang', nameHi: 'चांग ला', nameEn: 'Chang La', lat: 34.047, lng: 77.931, elevationM: 5360, stateOrUt: 'Ladakh', connects: 'Leh ↔ Pangong Tso Lake', examFact: 'पैंगोंग झील जाने का मुख्य मार्ग; Changthang पठार।' },
  { id: 'pass_aghil', nameHi: 'अघिल दर्रा', nameEn: 'Aghil Pass', lat: 36.178, lng: 76.615, elevationM: 4805, stateOrUt: 'Ladakh', connects: 'Ladakh ↔ Shaksgam / Xinjiang', examFact: 'K2 के उत्तर में काराकोरम श्रेणी में स्थित।' },
  { id: 'pass_zojila', nameHi: 'ज़ोजिला दर्रा', nameEn: 'Zoji La', lat: 34.282, lng: 75.471, elevationM: 3528, stateOrUt: 'Ladakh / J&K', connects: 'Srinagar ↔ Kargil & Leh (NH-1)', examFact: 'महान हिमालय में स्थित; ज़ोजिला सुरंग (Asia की सबसे लंबी द्विदिश सुरंग)।' },
  { id: 'pass_banihal', nameHi: 'बनिहाल दर्रा (जवाहर सुरंग)', nameEn: 'Banihal Pass', lat: 33.495, lng: 75.197, elevationM: 2832, stateOrUt: 'Jammu & Kashmir', connects: 'Jammu ↔ Srinagar', examFact: 'पीर पंजाल श्रेणी में स्थित; जवाहर सुरंग इसी के नीचे से गुजरती है।' },
  { id: 'pass_pirpanjal', nameHi: 'पीर पंजाल दर्रा', nameEn: 'Pir Panjal Pass', lat: 33.628, lng: 74.519, elevationM: 3490, stateOrUt: 'Jammu & Kashmir', connects: 'Rajouri/Poonch ↔ Shopian (Mughal Road)', examFact: 'कश्मीर घाटी को पुंछ/राजौरी से जोड़ने वाला ऐतिहासिक मुगल मार्ग।' },
  { id: 'pass_burzil', nameHi: 'बुर्जिल दर्रा', nameEn: 'Burzil Pass', lat: 34.913, lng: 75.084, elevationM: 4100, stateOrUt: 'Gilgit-Baltistan / J&K', connects: 'Srinagar ↔ Gilgit / Deosai Plains', examFact: 'कश्मीर घाटी को गिलगित व मध्य एशिया से जोड़ने वाला प्राचीन मार्ग।' },
  { id: 'pass_rohtang', nameHi: 'रोहतांग दर्रा (अटल सुरंग)', nameEn: 'Rohtang Pass', lat: 32.372, lng: 77.246, elevationM: 3978, stateOrUt: 'Himachal Pradesh', connects: 'Kullu Valley ↔ Lahaul & Spiti', examFact: 'रावी व ब्यास नदियों का क्षेत्र; अटल सुरंग (9.02 km) इसके नीचे स्थित।' },
  { id: 'pass_baralacha', nameHi: 'बारालाचा ला', nameEn: 'Bara-lacha la', lat: 32.757, lng: 77.419, elevationM: 4850, stateOrUt: 'Himachal Pradesh', connects: 'Lahaul ↔ Leh (Manali–Leh Highway)', examFact: 'चिनाब नदी की दोनों धाराएँ (चंद्रा व भागा) इसके पास सूरज ताल से निकलती हैं।' },
  { id: 'pass_shipkila', nameHi: 'शिपकी ला', nameEn: 'Shipki La', lat: 31.825, lng: 78.737, elevationM: 3930, stateOrUt: 'Himachal Pradesh', connects: 'Kinnaur ↔ Tibet', examFact: 'सतलज नदी इसी दर्रे के माध्यम से तिब्बत से भारत में प्रवेश करती है।' },
  { id: 'pass_debsa', nameHi: 'देबसा दर्रा', nameEn: 'Debsa Pass', lat: 32.025, lng: 77.812, elevationM: 5360, stateOrUt: 'Himachal Pradesh', connects: 'Kullu ↔ Spiti (Parvati ↔ Pin Valley)', examFact: 'पिन-पार्वती दर्रे का छोटा व ऊँचा विकल्प।' },
  { id: 'pass_mana', nameHi: 'माना दर्रा', nameEn: 'Mana Pass', lat: 31.066, lng: 79.413, elevationM: 5545, stateOrUt: 'Uttarakhand', connects: 'Badrinath/Chamoli ↔ Tibet', examFact: 'नंदा देवी बायोस्फीयर क्षेत्र के पास; भारत का अंतिम ग्राम माना।' },
  { id: 'pass_niti', nameHi: 'नीति दर्रा', nameEn: 'Niti Pass', lat: 30.922, lng: 79.873, elevationM: 5070, stateOrUt: 'Uttarakhand', connects: 'Chamoli ↔ Tibet', examFact: 'प्राचीन भारत-तिब्बत व्यापार मार्ग; उत्तराखंड के चमोली में स्थित।' },
  { id: 'pass_lipulekh', nameHi: 'लिपुलेख दर्रा', nameEn: 'Lipulekh Pass', lat: 30.226, lng: 81.023, elevationM: 5334, stateOrUt: 'Uttarakhand', connects: 'Pithoragarh ↔ Taklakot (Tibet)', examFact: 'भारत–नेपाल–चीन त्रिसंगम; कैलाश मानसरोवर यात्रा मार्ग।' },
  { id: 'pass_muling', nameHi: 'मूलिंग ला', nameEn: 'Muling La', lat: 31.264, lng: 79.027, elevationM: 5669, stateOrUt: 'Uttarakhand', connects: 'Uttarakhand (Gangotri North) ↔ Tibet', examFact: 'गंगोत्री के उत्तर में ग्रेट हिमालय स्थित मौसमी दर्रा।' },
  { id: 'pass_nathula', nameHi: 'नाथू ला', nameEn: 'Nathu La', lat: 27.386, lng: 88.831, elevationM: 4310, stateOrUt: 'Sikkim', connects: 'Gangtok ↔ Chumbi Valley (Tibet)', examFact: '1962 युद्ध के बाद बंद; 2006 में पुनः खुला (प्राचीन सिल्क रोड शाखा)।' },
  { id: 'pass_jelepla', nameHi: 'जेलेप ला', nameEn: 'Jelep La', lat: 27.358, lng: 88.882, elevationM: 4267, stateOrUt: 'Sikkim', connects: 'Kalimpong/Sikkim ↔ Lhasa', examFact: 'तीस्ता नदी क्षेत्र से चुंबी घाटी को जोड़ता है।' },
  { id: 'pass_bomdila', nameHi: 'बोमडिला दर्रा', nameEn: 'Bomdi La', lat: 27.262, lng: 92.416, elevationM: 2217, stateOrUt: 'Arunachal Pradesh', connects: 'Tezpur (Assam) ↔ Tawang', examFact: 'पूर्वी हिमालय (वेस्ट कामेंग जिला) को तवांग से जोड़ता है।' },
  { id: 'pass_sela', nameHi: 'सेला दर्रा', nameEn: 'Sela Pass', lat: 27.504, lng: 92.104, elevationM: 4170, stateOrUt: 'Arunachal Pradesh', connects: 'Dirang ↔ Tawang', examFact: 'विश्व की सबसे लंबी बाइ-लेन सुरंगों में से एक (Sela Tunnel) यहाँ बनी है।' },
  { id: 'pass_yangyap', nameHi: 'यांग्याप दर्रा', nameEn: 'Yonggyap Pass', lat: 29.115, lng: 94.962, elevationM: 3960, stateOrUt: 'Arunachal Pradesh', connects: 'Upper Siang ↔ Tibet', examFact: 'ब्रह्मपुत्र (दिहांग/सियांग) नदी इसी दर्रे के पास भारत में प्रवेश करती है।' },
  { id: 'pass_diphu', nameHi: 'दिफू दर्रा', nameEn: 'Diphu Pass', lat: 28.148, lng: 97.335, elevationM: 4587, stateOrUt: 'Arunachal Pradesh', connects: 'India ↔ China ↔ Myanmar Tri-junction', examFact: 'मैकमोहन रेखा के पूर्वी छोर पर त्रिसंगम रणनीतिक दर्रा।' },
  { id: 'pass_pangsau', nameHi: 'पांगसाउ दर्रा', nameEn: 'Pangsau Pass', lat: 27.245, lng: 96.178, elevationM: 1136, stateOrUt: 'Arunachal Pradesh', connects: 'Assam/Arunachal ↔ Myanmar (Stilwell Road)', examFact: 'पटकाई बुम पर्वत श्रेणी में स्थित; द्वितीय विश्व युद्ध का लेडो/स्टिलवेल रोड।' },
  { id: 'pass_tuzu', nameHi: 'तुजू दर्रा', nameEn: 'Tuzu Pass', lat: 24.442, lng: 94.316, elevationM: 1500, stateOrUt: 'Manipur', connects: 'Imphal ↔ Tamu (Myanmar)', examFact: 'भारत–म्यांमार मैत्री राजमार्ग (India–Myanmar–Thailand Trilateral)।' },
  { id: 'pass_thalghat', nameHi: 'थाल घाट (कसार घाट)', nameEn: 'Thal Ghat', lat: 19.676, lng: 73.479, elevationM: 585, stateOrUt: 'Maharashtra (Western Ghats)', connects: 'Mumbai ↔ Nashik / Igatpuri', examFact: 'पश्चिमी घाट का उत्तरी दर्रा; मुंबई–आगरा रेल/सड़क मार्ग।' },
  { id: 'pass_bhorghat', nameHi: 'भोर घाट', nameEn: 'Bhor Ghat', lat: 18.758, lng: 73.368, elevationM: 630, stateOrUt: 'Maharashtra (Western Ghats)', connects: 'Mumbai ↔ Pune / Lonavala', examFact: 'सहाद्रि पर्वत में मुंबई-पुणे एक्सप्रेसवे व रेलवे का प्रमुख दर्रा।' },
  { id: 'pass_palghat', nameHi: 'पालघाट (पलक्कड़ गैप)', nameEn: 'Palakkad Gap', lat: 10.785, lng: 76.835, elevationM: 140, stateOrUt: 'Kerala / Tamil Nadu', connects: 'Kochi/Palakkad ↔ Coimbatore', examFact: 'नीलगिरि व अन्नामलाई पहाड़ियों के बीच 32 km चौड़ा गैप।' },
  { id: 'pass_shencottah', nameHi: 'शेनकोट्टा गैप', nameEn: 'Shencottah Gap', lat: 8.975, lng: 77.245, elevationM: 210, stateOrUt: 'Kerala / Tamil Nadu', connects: 'Kollam ↔ Madurai', examFact: 'कार्डमम (इलायची) पहाड़ियों को अलग करने वाला दक्षिणीतम दर्रा।' },
  { id: 'pass_khyber', nameHi: 'खैबर दर्रा (ऐतिहासिक)', nameEn: 'Khyber Pass', lat: 34.094, lng: 71.148, elevationM: 1070, stateOrUt: 'Hindu Kush (Pak-Afghan)', connects: 'Peshawar ↔ Kabul', examFact: 'आर्यों, सिकंदर, गजनवी व बाबर का ऐतिहासिक भारत प्रवेश द्वार।' },
];

/* ==================== MAJOR RIVER POLYLINES & EXAM DATA ==================== */
export const INDIA_RIVER_SYSTEMS: RiverPathSpec[] = [
  {
    id: 'riv_indus',
    nameHi: 'सिंधु नदी तंत्र',
    nameEn: 'Indus River System',
    basin: 'Himalayan',
    origin: 'बोखर चू ग्लेशियर (मानसरोवर, तिब्बत)',
    mouth: 'अरब सागर (कराची के पास)',
    lengthKm: 2880,
    majorDams: ['भाखड़ा नांगल (सतलज)', 'पोंग (ब्यास)', 'बगलिहार व सलाल (चिनाब)', 'किशनगंगा (झेलम)'],
    tributaries: ['झेलम', 'चिनाब', 'रावी', 'ब्यास', 'सतलज (Panjnad)'],
    coords: [[81.3, 31.3], [79.0, 32.9], [77.6, 34.1], [75.8, 35.4], [74.5, 35.8], [72.6, 34.0], [70.9, 31.8], [69.0, 28.4], [67.8, 24.1]],
    examTrick: 'उत्तर→दक्षिण क्रम: **स**िंधु – **झे**लम – **चि**नाब – **रा**वी – **ब्या**स – **स**तलज (सिंधु जल संधि 1960: ऊपर की 3 पाक 80%, नीचे की 3 भारत 80%)।',
  },
  {
    id: 'riv_ganga',
    nameHi: 'गंगा नदी तंत्र',
    nameEn: 'Ganga River System',
    basin: 'Himalayan',
    origin: 'गंगोत्री ग्लेशियर (गोमुख, भागीरथी + अलकनंदा देवप्रयाग में)',
    mouth: 'बंगाल की खाड़ी (सुंदरबन डेल्टा)',
    lengthKm: 2525,
    majorDams: ['टिहरी बाँध (भागीरथी — भारत का सबसे ऊँचा 260.5 m)', 'फरक्का बैराज'],
    tributaries: ['यमुना', 'सोन (दायाँ तट)', 'रामगंगा', 'गोमती', 'घाघरा', 'गंडक', 'कोसी (बायाँ तट)'],
    coords: [[78.94, 30.92], [78.6, 30.14], [78.16, 29.94], [80.35, 26.45], [81.85, 25.43], [83.01, 25.31], [85.13, 25.61], [87.91, 24.82], [88.36, 22.57], [89.6, 21.85]],
    examTrick: 'गंगा 5 राज्यों (UK → UP → BR → JH → WB) से बहती है; **सोन** एकमात्र बड़ी दक्षिण-से-उत्तर दाहिनी सहायक नदी जो सीधे पटना के पास मिलती है।',
  },
  {
    id: 'riv_brahmaputra',
    nameHi: 'ब्रह्मपुत्र नदी तंत्र',
    nameEn: 'Brahmaputra River',
    basin: 'Himalayan',
    origin: 'चेमायुंगडुंग / आंग्सी ग्लेशियर (तिब्बत में सांगपो)',
    mouth: 'बंगाल की खाड़ी (बांग्लादेश में जमुना → मेघना)',
    lengthKm: 2900,
    majorDams: ['लोअर सुबनसिरी', 'रंगानदी'],
    tributaries: ['दिबांग', 'लोहित', 'सुबनसिरी', 'मानस', 'तीस्ता', 'कोपिली'],
    coords: [[82.2, 30.2], [87.0, 29.2], [91.1, 29.6], [95.0, 29.5], [95.3, 28.1], [94.2, 26.9], [91.7, 26.18], [89.8, 25.9], [89.7, 23.8]],
    examTrick: 'तिब्बत = **सांगपो**, अरुणाचल = **दिहांग/सियांग**, असम = **ब्रह्मपुत्र** (माजुली द्वीप!), बांग्लादेश = **जमुना**।',
  },
  {
    id: 'riv_narmada',
    nameHi: 'नर्मदा (पश्चिम वाहिनी)',
    nameEn: 'Narmada River',
    basin: 'Peninsular',
    origin: 'अमरकंटक पठार (मध्य प्रदेश)',
    mouth: 'खंभात की खाड़ी (अरब सागर — एश्चुअरी)',
    lengthKm: 1312,
    majorDams: ['सरदार सरोवर (गुजरात)', 'इंदिरा सागर', 'ओंकारेश्वर'],
    tributaries: ['तवा', 'शक्कर', 'दूधी', 'हिरन'],
    coords: [[81.75, 22.67], [79.94, 23.16], [77.72, 22.75], [76.15, 22.24], [73.75, 21.83], [72.6, 21.65]],
    examTrick: 'विंध्य और सतपुड़ा के बीच **भ्रंश घाटी (Rift Valley)** में पश्चिम की ओर बहकर एश्चुअरी (डेल्टा नहीं) बनाती है।',
  },
  {
    id: 'riv_godavari',
    nameHi: 'गोदावरी (दक्षिण गंगा)',
    nameEn: 'Godavari River',
    basin: 'Peninsular',
    origin: 'त्र्यंबकेश्वर (नासिक, महाराष्ट्र)',
    mouth: 'बंगाल की खाड़ी (आंध्र प्रदेश)',
    lengthKm: 1465,
    majorDams: ['जायकवाड़ी', 'पोलावरम', 'श्रीराम सागर'],
    tributaries: ['प्राणहिता', 'इंद्रावती', 'मंजरा', 'पूर्णा', 'शबरी'],
    coords: [[73.53, 19.93], [75.3, 19.5], [77.9, 19.0], [79.9, 18.8], [81.6, 17.3], [82.3, 16.75]],
    examTrick: 'प्रायद्वीपीय भारत की **सबसे लंबी नदी (1465 km)** — इसे **वृद्ध गंगा / दक्षिण गंगा** कहते हैं।',
  },
  {
    id: 'riv_krishna',
    nameHi: 'कृष्णा नदी',
    nameEn: 'Krishna River',
    basin: 'Peninsular',
    origin: 'महाबलेश्वर (महाराष्ट्र)',
    mouth: 'बंगाल की खाड़ी (हंसलादेवी)',
    lengthKm: 1400,
    majorDams: ['नागार्जुन सागर', 'श्रीशैलम', 'अलमट्टी (कर्नाटक)'],
    tributaries: ['तुंगभद्रा', 'भीमा', 'कोयना', 'मूसी (हैदराबाद)'],
    coords: [[73.65, 17.92], [75.8, 16.5], [77.4, 16.2], [79.3, 16.57], [80.62, 16.5], [81.08, 15.72]],
    examTrick: 'विजयवाड़ा कृष्णा पर व हैदराबाद इसकी सहायक **मूसी** नदी पर बसा है।',
  },
  {
    id: 'riv_kaveri',
    nameHi: 'कावेरी नदी (दक्षिण की गंगा)',
    nameEn: 'Kaveri River',
    basin: 'Peninsular',
    origin: 'तालकावेरी (ब्रह्मगिरि पहाड़ी, कर्नाटक)',
    mouth: 'बंगाल की खाड़ी (पूम्पुहार)',
    lengthKm: 800,
    majorDams: ['कृष्णराज सागर', 'मेट्टूर बाँध (TN)', 'कल्लनाई (प्राचीन चोल बाँध)'],
    tributaries: ['हेमावती', 'काबिनी', 'भवानी', 'अमरावती'],
    coords: [[75.49, 12.38], [76.57, 12.42], [77.78, 11.79], [78.7, 10.82], [79.85, 11.14]],
    examTrick: 'सालभर जल वाली एकमात्र प्रायद्वीपीय नदी (दोनों मानसून से वर्षा — SW व NE)।',
  },
  {
    id: 'riv_mahanadi',
    nameHi: 'महानदी',
    nameEn: 'Mahanadi River',
    basin: 'Peninsular',
    origin: 'सिहावा पहाड़ी (धमतरी, छत्तीसगढ़)',
    mouth: 'बंगाल की खाड़ी (पारादीप/कटक डेल्टा)',
    lengthKm: 851,
    majorDams: ['हीराकुंड बाँध (विश्व का सबसे लंबा मिट्टी का बाँध ~25.8 km)'],
    tributaries: ['शिवनाथ', 'हसदेव', 'जोंक', 'तेल'],
    coords: [[81.94, 20.3], [82.6, 21.4], [83.87, 21.53], [85.88, 20.46], [86.65, 20.28]],
    examTrick: 'ओडिशा का शोक कहलाती थी; कटक शहर इसके डेल्टा शीर्ष पर स्थित है।',
  },
];

/* ==================== GLOBE ANIMATED ARCS (MONSOON, CURRENTS, ROUTES) ==================== */
export const GLOBE_ARCS: GlobeArcSpec[] = [
  { id: 'arc_sw_monsoon_1', labelHi: 'दक्षिण-पश्चिम मानसून (अरब सागर शाखा)', category: 'monsoon', color: '#22D3EE', from: [4.0, 58.0], to: [10.0, 76.2], factHi: '1 जून को केरल तट पर दस्तक — भारत की ~75% वर्षा SW मानसून से।' },
  { id: 'arc_sw_monsoon_2', labelHi: 'SW मानसून (बंगाल खाड़ी → मौसिनराम)', category: 'monsoon', color: '#38BDF8', from: [9.0, 86.0], to: [25.3, 91.58], factHi: 'गारो-खासी-जयंतिया कीप जैसी आकृति से मौसिनराम विश्व का सर्वाधिक वर्षा स्थल (~11,872 mm)।' },
  { id: 'arc_ne_monsoon', labelHi: 'लौटता मानसून (NE Monsoon → कोरोमंडल)', category: 'monsoon', color: '#F59E0B', from: [23.0, 88.0], to: [11.5, 79.8], factHi: 'अक्टूबर–दिसंबर में तमिलनाडु (चेन्नई/कोरोमंडल तट) में शीतकालीन वर्षा।' },
  { id: 'arc_gulf_stream', labelHi: 'गल्फ स्ट्रीम (गर्म महासागरीय धारा)', category: 'current', color: '#FB7185', from: [25.0, -80.0], to: [54.0, -10.0], factHi: 'अटलांटिक महासागर की गर्म धारा जो पश्चिमी यूरोप के बंदरगाहों को बर्फ-मुक्त रखती है।' },
  { id: 'arc_humboldt', labelHi: 'हम्बोल्ट / पेरू ठंडी धारा (El Niño क्षेत्र)', category: 'current', color: '#60A5FA', from: [-38.0, -74.0], to: [-4.0, -82.0], factHi: 'प्रशांत महासागर की ठंडी धारा; इसके गर्म होने से एल-नीनो (भारतीय मानसून कमजोर)।' },
  { id: 'arc_vasco', labelHi: 'वास्को द गामा समुद्री मार्ग (1498)', category: 'history_route', color: '#A78BFA', from: [38.72, -9.14], to: [11.25, 75.78], factHi: 'लिस्बन → केप ऑफ गुड होप → मालिंदी → कालीकट (1498, राजा ज़मोरिन)।' },
];

/* ==================== GEO-ANCHORED HISTORY CAMPAIGN ROUTES ==================== */
export const HISTORY_ROUTES: HistoryRouteSpec[] = [
  {
    id: 'route_buddha',
    titleHi: 'गौतम बुद्ध के 4 महा-तीर्थ (बौद्ध सर्किट)',
    titleEn: 'Gautama Buddha 4 Sacred Sites (Buddhist Circuit)',
    eraLabel: '563–483 BCE',
    yearNumeric: -500,
    color: '#F59E0B',
    waypoints: [
      { nameHi: 'लुम्बिनी (नेपाल)', nameEn: 'Lumbini (Nepal)', lat: 27.469, lng: 83.275, year: '563 BCE', noteHi: 'जन्म स्थान — अशोक का रुम्मिनदेई स्तंभ लेख।' },
      { nameHi: 'बोधगया (बिहार)', nameEn: 'Bodh Gaya (Bihar)', lat: 24.696, lng: 84.991, year: '528 BCE', noteHi: 'निरंजना/फल्गु नदी के तट पर पीपल वृक्ष के नीचे ज्ञान (संबोधि)।' },
      { nameHi: 'सारनाथ (UP)', nameEn: 'Sarnath (UP)', lat: 25.381, lng: 83.022, year: '528 BCE', noteHi: 'प्रथम उपदेश — धर्मचक्रप्रवर्तन (5 शिष्यों को)।' },
      { nameHi: 'कुशीनगर (UP)', nameEn: 'Kushinagar (UP)', lat: 26.741, lng: 83.889, year: '483 BCE', noteHi: 'महापरिनिर्वाण (80 वर्ष की आयु में)।' },
    ],
  },
  {
    id: 'route_1857',
    titleHi: '1857 क्रांति के प्रमुख केंद्र व प्रसार मार्ग',
    titleEn: '1857 Revolt Epicentres & Campaign Trail',
    eraLabel: '1857 CE',
    yearNumeric: 1857,
    color: '#EF4444',
    waypoints: [
      { nameHi: 'बैरकपुर (29 मार्च 1857)', nameEn: 'Barrackpore (29 Mar 1857)', lat: 22.76, lng: 88.37, year: 'Mar 1857', noteHi: 'मंगल पांडे (34वीं बंगाल नेटिव इन्फैंट्री) द्वारा प्रथम विद्रोह।' },
      { nameHi: 'मेरठ (10 मई 1857)', nameEn: 'Meerut (10 May 1857)', lat: 28.984, lng: 77.706, year: 'May 10', noteHi: 'सैनिकों का खुला विद्रोह व दिल्ली कूच।' },
      { nameHi: 'दिल्ली (बहादुर शाह ज़फर)', nameEn: 'Delhi (Bahadur Shah Zafar)', lat: 28.656, lng: 77.241, year: 'May 11', noteHi: 'जनरल बख्त खान ने सैन्य नेतृत्व संभाला।' },
      { nameHi: 'कानपुर व लखनऊ', nameEn: 'Kanpur & Lucknow', lat: 26.846, lng: 80.946, year: 'Jun 1857', noteHi: 'नाना साहेब/तात्या टोपे (कानपुर), बेगम हजरत महल (लखनऊ)।' },
      { nameHi: 'झाँसी व ग्वालियर', nameEn: 'Jhansi & Gwalior', lat: 25.448, lng: 78.568, year: '1858', noteHi: 'रानी लक्ष्मीबाई — ह्यूरोज़ ने कहा "यहाँ सोई औरत विद्रोहियों में अकेली मर्द थी"।' },
    ],
  },
  {
    id: 'route_gandhi',
    titleHi: 'गांधीजी के प्रमुख आंदोलन मार्ग (1917–1942)',
    titleEn: 'Gandhian National Movement Trail (1917–1942)',
    eraLabel: '1917–1942 CE',
    yearNumeric: 1930,
    color: '#10B981',
    waypoints: [
      { nameHi: 'चंपारण (बिहार, 1917)', nameEn: 'Champaran (Bihar, 1917)', lat: 26.65, lng: 84.91, year: '1917', noteHi: 'प्रथम सविनय अवज्ञा — तिनकठिया नील प्रणाली (3/20 भाग) समाप्त।' },
      { nameHi: 'खेड़ा व अहमदाबाद (1918)', nameEn: 'Kheda & Ahmedabad (1918)', lat: 23.022, lng: 72.571, year: '1918', noteHi: 'प्रथम भूख हड़ताल (अहमदाबाद मिल मज़दूर) व कर माफी (खेड़ा)।' },
      { nameHi: 'दांडी मार्च (12 Mar – 6 Apr 1930)', nameEn: 'Dandi Salt March (1930)', lat: 20.886, lng: 72.801, year: '1930', noteHi: 'साबरमती आश्रम से दांडी तक 24 दिन, 78 अनुयायी, 385 km नमक सत्याग्रह।' },
      { nameHi: 'बॉम्बे (ग्वालिया टैंक, 8 Aug 1942)', nameEn: 'Bombay Quit India (1942)', lat: 18.962, lng: 72.811, year: '1942', noteHi: 'भारत छोड़ो आंदोलन — "करो या मरो" का नारा।' },
    ],
  },
];

/* ==================== ALL-SUBJECT MUSEUM VISUAL ATLAS ITEMS ==================== */
export const VISUAL_ATLAS_CATALOG: VisualAtlasItem[] = [
  // ---------- GEOGRAPHY (3D GLOBE + REAL TERRAIN MAPS) ----------
  {
    id: 'atlas_india_frontiers',
    subjectId: 'geography',
    topicId: 'geo_india_physio',
    titleHi: 'भारत का अक्षांशीय विस्तार, कर्क रेखा व 82.5°E मानक समय',
    titleEn: 'India Frontiers, Tropic of Cancer & 82.5°E IST',
    subtitleHi: '28 राज्य + 8 केंद्र शासित प्रदेश, सीमा लंबाई व प्रमुख जलडमरूमध्य',
    mediaType: 'terrain_map',
    mapLayer: 'india_frontiers',
    eraOrRegion: 'भारत (8°4′N – 37°6′N)',
    coords: { lat: 22.5, lng: 80.5, zoom: 4.1 },
    wikiQuery: 'Geography of India',
    memoryTrick: 'कर्क रेखा (23.5°N) के 8 राज्य: **ग**र्म **छ**त्र **झा**ड़ **बं**दूक **त्रि**पुरा **मि**जोरम (गुजरात, राजस्थान, MP, छत्तीसगढ़, झारखंड, WB, त्रिपुरा, मिज़ोरम)। **IST (82.5°E)** 5 राज्यों से: **U-M-C-O-A** (UP, MP, Chhattisgarh, Odisha, Andhra)।',
    facts: [
      { trigger: 'सबसे लंबी अंतरराष्ट्रीय सीमा', detail: 'बांग्लादेश (**4,096.7 km**) | सबसे छोटी: अफगानिस्तान (106 km)' },
      { trigger: '8° / 9° / 10° चैनल', detail: '8° मालदीव–मिनिकॉय | 9° मिनिकॉय–लक्षद्वीप | 10° अंडमान–निकोबार' },
      { trigger: 'अंतिम बिंदु', detail: 'दक्षिणतम मुख्य भूमि: कन्याकुमारी (8°4′N) | दक्षिणतम भारत: **इंदिरा पॉइंट** (6°45′N, ग्रेट निकोबार)' },
    ],
    twinComparison: {
      twinTitle: 'रेखा व सीमा भ्रम तोड़ें',
      leftLabel: 'मैकमोहन vs डूरंड रेखा',
      leftFact: 'मैकमोहन (1914): भारत–चीन | डूरंड (1893): पाक–अफगानिस्तान (लद्दाख छोर)',
      rightLabel: 'रैडक्लिफ रेखा (1947)',
      rightFact: 'भारत–पाकिस्तान व भारत–बांग्लादेश के बीच (सर सिरिल रैडक्लिफ)।',
    },
    pyqKeywords: ['कर्क रेखा', '82.5', 'बांग्लादेश', 'चैनल', 'इंदिरा पॉइंट', 'मैकमोहन'],
    examHighYield: true,
  },
  {
    id: 'atlas_himalaya_passes',
    subjectId: 'geography',
    topicId: 'geo_india_physio',
    titleHi: 'हिमालय व प्रायद्वीपीय 30+ प्रमुख दर्रे (ऊँचाई प्रोफ़ाइल सहित)',
    titleEn: 'Himalayan & Western Ghats Passes (30+ Geo-Pins)',
    subtitleHi: 'ज़ोजिला, रोहतांग/अटल, नाथू ला, शिपकी ला, थाल/भोर/पालघाट',
    mediaType: 'terrain_map',
    mapLayer: 'himalaya_passes',
    eraOrRegion: 'ट्रांस, ग्रेट, पीर पंजाल व पश्चिमी घाट',
    coords: { lat: 31.5, lng: 79.5, zoom: 4.6 },
    wikiQuery: 'Mountain passes of India',
    memoryTrick: 'जम्मू-लद्दाख: **का**राकोरम **जो**जिला **पी**रपंजाल **ब**निहाल **बु**र्जिल। सिक्किम: **ना**थूला + **जे**लेपला। हिमाचल: **शि**पकी ला **रो**हतांग **बा**रालाचा।',
    facts: [
      { trigger: 'अटल सुरंग (Atal Tunnel)', detail: '9.02 km लंबी विश्व की सबसे लंबी हाईवे सुरंग (>10,000 ft) — **रोहतांग दर्रे** के नीचे।' },
      { trigger: 'सतलज व ब्रह्मपुत्र प्रवेश', detail: 'सतलज **शिपकी ला** से (HP) और ब्रह्मपुत्र **यांग्याप दर्रे** के पास (अरुणाचल) प्रवेश करती है।' },
      { trigger: 'पश्चिमी घाट क्रम (उत्तर→दक्षिण)', detail: '**थाल घाट** (मुंबई-नासिक) → **भोर घाट** (मुंबई-पुणे) → **पाल घाट** (कोच्चि-कोयंबटूर) → **शेनकोट्टा**।' },
    ],
    twinComparison: {
      twinTitle: 'उमलिंग ला vs खारदुंग ला',
      leftLabel: 'उमलिंग ला (5,798 m)',
      leftFact: 'लद्दाख में BRO द्वारा निर्मित विश्व की वर्तमान **सबसे ऊँची मोटरेबल सड़क**।',
      rightLabel: 'खारदुंग ला (5,359 m)',
      rightFact: 'लेह से नुब्रा घाटी व सियाचिन ग्लेशियर जाने का प्रसिद्ध दर्रा।',
    },
    pyqKeywords: ['दर्रा', 'रोहतांग', 'नाथू ला', 'शिपकी ला', 'पालघाट', 'जोजिला'],
    examHighYield: true,
  },
  {
    id: 'atlas_rivers_dams',
    subjectId: 'geography',
    topicId: 'geo_rivers_climate',
    titleHi: 'भारत के प्रमुख नदी तंत्र, ग्लेशियर व बहुउद्देशीय बाँध',
    titleEn: 'Indian River Systems, Glaciers & Dams',
    subtitleHi: 'सिंधु, गंगा, ब्रह्मपुत्र, नर्मदा, गोदावरी, कृष्णा, कावेरी, महानदी',
    mediaType: 'terrain_map',
    mapLayer: 'india_rivers_dams',
    eraOrRegion: 'हिमालयी बनाम प्रायद्वीपीय नदियाँ',
    coords: { lat: 23.0, lng: 81.5, zoom: 4.3 },
    wikiQuery: 'List of rivers of India',
    memoryTrick: 'पश्चिम की ओर बहने वाली 4 मुख्य नदियाँ (**समानता**): **स**ाबरमती, **मा**ही (कर्क रेखा को 2 बार काटती!), **न**र्मदा, **ता**प्ती।',
    facts: [
      { trigger: 'बाँध कीर्तिमान', detail: 'सबसे ऊँचा: **टिहरी (260.5 m, भागीरथी)** | सबसे लंबा: **हीराकुंड (25.8 km, महानदी)** | सबसे बड़ा गुरुत्वीय: **भाखड़ा (सतलज)**।' },
      { trigger: 'माजुली द्वीप', detail: 'असम में **ब्रह्मपुत्र** नदी पर विश्व का सबसे बड़ा नदी द्वीप।' },
      { trigger: 'वृद्ध गंगा vs दक्षिण की गंगा', detail: 'लंबाई से **गोदावरी** = दक्षिण गंगा; पवित्रता से **कावेरी** = दक्षिण की गंगा।' },
    ],
    twinComparison: {
      twinTitle: 'माही बनाम नर्मदा',
      leftLabel: 'माही नदी',
      leftFact: '**कर्क रेखा (23.5°N)** को **दो बार** काटने वाली विश्व की एकमात्र प्रमुख नदी (MP → राजस्थान → गुजरात)।',
      rightLabel: 'नर्मदा नदी',
      leftFactAlt: '',
      rightFact: 'विंध्य-सतपुड़ा की **भ्रंश घाटी** में बहती है और **धुआँधार जलप्रपात (जबलपुर)** बनाती है।',
    } as VisualAtlasItem['twinComparison'],
    pyqKeywords: ['नदी', 'गंगा', 'गोदावरी', 'नर्मदा', 'बाँध', 'टिहरी', 'हीराकुंड'],
    examHighYield: true,
  },
  {
    id: 'atlas_globe_timezone_monsoon',
    subjectId: 'geography',
    topicId: 'geo_rivers_climate',
    titleHi: '3D पृथ्वी ग्लोब: दिन-रात टर्मिनेटर, मानसून व महासागरीय धाराएँ',
    titleEn: '3D Earth Globe: Day/Night, IST Timezones & Ocean Currents',
    subtitleHi: 'NASA Blue Marble + GMT/IST टाइम कैलकुलेटर + El Niño/La Niña',
    mediaType: '3d_globe',
    eraOrRegion: 'वैश्विक भूगोल व जलवायु विज्ञान',
    coords: { lat: 15.0, lng: 75.0, zoom: 2.2 },
    wikiQuery: 'Monsoon of South Asia',
    memoryTrick: 'प्रत्येक **15° देशांतर = 1 घंटा (4 मिनट / 1°)**। भारत 82.5°E पर है ⇒ `82.5 × 4 = 330 मिनट` = **GMT + 5:30 घंटे**।',
    facts: [
      { trigger: 'भारतीय मानसून शाखाएँ', detail: 'अरब सागर शाखा (1 जून केरल) व बंगाल की खाड़ी शाखा (मौसिनराम विश्व सर्वाधिक वर्षा)।' },
      { trigger: 'गर्म vs ठंडी धाराएँ', detail: 'गर्म: **गल्फ स्ट्रीम, कुरोशियो, अगुलहास** | ठंडी: **हम्बोल्ट/पेरू, लेब्राडोर, बेंगुएला, ओयाशियो**।' },
      { trigger: 'कोरियोलिस बल (Ferrel नियम)', detail: 'उत्तरी गोलार्ध में हवाएँ/धाराएँ **दाईं ओर** तथा दक्षिणी गोलार्ध में **बाईं ओर** मुड़ती हैं।' },
    ],
    pyqKeywords: ['मानसून', 'जलधारा', 'देशांतर', 'GMT', 'अल नीनो', 'कोरियोलिस'],
    examHighYield: true,
  },
  {
    id: 'atlas_tectonic_volcanoes',
    subjectId: 'geography',
    topicId: 'geo_world_geo',
    titleHi: 'टेक्टोनिक प्लेट्स, रिंग ऑफ़ फ़ायर व विश्व के ज्वालामुखी',
    titleEn: 'Tectonic Plates, Ring of Fire & Volcanoes',
    subtitleHi: 'बैरन द्वीप (अंडमान), कोटोपैक्सी, स्ट्रोमबोली व प्रमुख पर्वत श्रेणियाँ',
    mediaType: '3d_globe',
    mapLayer: 'tectonic_volcanoes',
    eraOrRegion: 'प्रशांत रिंग ऑफ़ फ़ायर व हिमालय',
    coords: { lat: 12.27, lng: 93.85, zoom: 3.4 },
    wikiQuery: 'Barren Island (Andaman Islands)',
    memoryTrick: '**बैरन द्वीप** (अंडमान) भारत व दक्षिण एशिया का **एकमात्र सक्रिय ज्वालामुखी** है, जबकि **नारकोंडम** प्रसुप्त (Dormant) है।',
    facts: [
      { trigger: 'भूमध्य सागर का प्रकाश स्तंभ', detail: '**स्ट्रोमबोली (इटली)** सक्रिय ज्वालामुखी।' },
      { trigger: 'विश्व का सबसे ऊँचा सक्रिय ज्वालामुखी', detail: '**ओजोस डेल सलाडो** (चिली-अर्जेंटीना, एंडीज़) व **कोटोपैक्सी** (इक्वाडोर)।' },
      { trigger: 'प्रमुख मरुस्थल व घास के मैदान', detail: 'सहारा, अटाकामा (सबसे शुष्क) | प्रेयरी (N. अमेरिका), पम्पास (अर्जेंटीना), वेल्ड (S. अफ्रीका), डाउन्स (ऑस्ट्रेलिया)।' },
    ],
    pyqKeywords: ['ज्वालामुखी', 'बैरन', 'टेक्टोनिक', 'एंडीज़', 'घास', 'मरुस्थल'],
    examHighYield: true,
  },
  {
    id: 'atlas_parks_ramsar_soils',
    subjectId: 'geography',
    topicId: 'geo_ecology_parks',
    titleHi: 'राष्ट्रीय उद्यान, टाइगर रिज़र्व, रामसर आर्द्रभूमि व भारत की मिट्टियाँ',
    titleEn: 'National Parks, Ramsar Sites & Indian Soils',
    subtitleHi: 'जिम कॉर्बेट, काजीरंगा, केवलादेव, लोकटक, जलोढ़ व काली (रेगुर) मिट्टी',
    mediaType: 'terrain_map',
    mapLayer: 'parks_ramsar_soils',
    eraOrRegion: 'जैव-विविधता व पारिस्थितिकी',
    coords: { lat: 24.5, lng: 82.0, zoom: 4.3 },
    wikiQuery: 'Protected areas of India',
    memoryTrick: 'भारत का प्रथम राष्ट्रीय उद्यान **जिम कॉर्बेट (1936, हेली)**; पहला समुद्री पार्क **कच्छ की खाड़ी**; विश्व का एकमात्र तैरता पार्क **केबुल लामजाओ (लोकटक झील, मणिपुर)**।',
    facts: [
      { trigger: 'मिट्टियों का प्रतिशत व फसल', detail: 'सर्वाधिक **जलोढ़ (Alluvial ~40%)** → धान/गेहूँ; **काली/रेगुर मिट्टी** → कपास (स्व-जुताई वाली)।' },
      { trigger: 'प्रमुख वन्यजीव ठिकाने', detail: 'काजीरंगा (एक सींग गैंडा, असम), गिर (एशियाई शेर, गुजरात), पेरियार (हाथी, केरल), हेमिस (हिम तेंदुआ, लद्दाख — सबसे बड़ा)।' },
      { trigger: 'रामसर कन्वेंशन (1971)', detail: '2 फरवरी विश्व आर्द्रभूमि दिवस; पहली भारतीय साइटें **चिल्का झील (ओडिशा)** व **केवलादेव (राजस्थान)**।' },
    ],
    pyqKeywords: ['राष्ट्रीय उद्यान', 'काजीरंगा', 'रामसर', 'मिट्टी', 'काली', 'चिल्का'],
    examHighYield: true,
  },

  // ---------- HISTORY VISUAL GALLERY & STORY MAPS ----------
  {
    id: 'atlas_indus_vedic_sites',
    subjectId: 'history',
    topicId: 'hist_indus_vedic',
    titleHi: 'सिंधु घाटी सभ्यता (IVC) के उत्खनन स्थल व नदियाँ',
    titleEn: 'Indus Valley Civilization Excavated Sites Map',
    subtitleHi: 'हड़प्पा (रावी), मोहनजोदड़ो (सिंधु), लोथल (भोगवा गोदीबाड़ा), धोलावीरा (UNESCO)',
    mediaType: 'history_map',
    mapLayer: 'history_sites',
    eraOrRegion: 'हड़प्पा काल (2600–1900 BCE)',
    yearNumeric: -2500,
    coords: { lat: 26.8, lng: 70.5, zoom: 5.0 },
    wikiQuery: 'Indus Valley Civilisation',
    secondaryWikiQuery: 'Dholavira',
    memoryTrick: '**ह**ड़प्पा = **रा**वी (**दयाराम** 1921) | **मो**हनजोदड़ो = **सिं**धु (**राखलदास** 1922) | **लो**थल = **भो**गवा (गोदीबाड़ा/बंदरगाह)।',
    facts: [
      { trigger: 'धोलावीरा (कच्छ, गुजरात)', detail: 'तीन भागों में विभाजित शहर + जल संरक्षण प्रणाली — 2021 में भारत का **40वाँ UNESCO विश्व धरोहर स्थल**।' },
      { trigger: 'कालीबंगा (घग्गर, राजस्थान)', detail: 'जुते हुए खेत के साक्ष्य, अग्निवेदिकाएँ और काली चूड़ियाँ।' },
      { trigger: 'राखीगढ़ी (हरियाणा)', detail: 'भारत में स्थित सबसे बड़ा सिंधु घाटी स्थल।' },
    ],
    twinComparison: {
      twinTitle: 'लोथल बनाम धोलावीरा',
      leftLabel: 'लोथल (अहमदाबाद, भोगवा)',
      leftFact: 'कृत्रिम ईंट गोदीबाड़ा (Dockyard), युगल समाधि व चावल के दाने।',
      rightLabel: 'धोलावीरा (कच्छ का रण)',
      rightFact: 'तीन-स्तरीय नगर नियोजन, साइनबोर्ड लिपि और विशाल जलाशय।',
    },
    pyqKeywords: ['हड़प्पा', 'मोहनजोदड़ो', 'लोथल', 'धोलावीरा', 'कालीबंगा', 'सिंधु'],
    examHighYield: true,
  },
  {
    id: 'atlas_buddhism_ashoka',
    subjectId: 'history',
    topicId: 'hist_buddhism_jain',
    titleHi: 'बौद्ध-जैन महातीर्थ व मौर्य सम्राट अशोक के स्तंभ लेख',
    titleEn: 'Buddhist Circuit & Ashokan Edicts Geo-Atlas',
    subtitleHi: 'लुम्बिनी, बोधगया, सारनाथ, कुशीनगर, साँची स्तूप व कलिंग (261 BCE)',
    mediaType: 'history_map',
    mapLayer: 'history_sites',
    eraOrRegion: 'छठी सदी BCE – मौर्य काल (261 BCE)',
    yearNumeric: -261,
    coords: { lat: 25.4, lng: 83.0, zoom: 5.2 },
    wikiQuery: 'Pillars of Ashoka',
    secondaryWikiQuery: 'Sanchi Stupa',
    memoryTrick: 'चार बौद्ध संगीतियाँ: **रा**जगृह (483, अजातशत्रु) → **वै**शाली (383, कालाशोक) → **पा**टलिपुत्र (250, अशोक) → **कुं**डलवन (कनिष्क) — ट्रिक **R-V-P-K**।',
    facts: [
      { trigger: 'सारनाथ सिंह स्तंभ', detail: 'भारत का राष्ट्रीय प्रतीक; नीचे देवनागरी में **सत्यमेव जयते (मुण्डकोपनिषद्)** अंकित।' },
      { trigger: '13वाँ शिलालेख व जेम्स प्रिंसेप', detail: 'अशोक के 13वें शिलालेख में कलिंग युद्ध (261 BCE) वर्णन; 1837 में **जेम्स प्रिंसेप** ने ब्राह्मी लिपि पढ़ी।' },
      { trigger: 'जैन 24 तीर्थंकर', detail: 'प्रथम: **ऋषभदेव**, 23वें: **पार्श्वनाथ**, 24वें: **महावीर स्वामी** (कुंडग्राम जन्म, पावापुरी निर्वाण)।' },
    ],
    pyqKeywords: ['बुद्ध', 'सारनाथ', 'अशोक', 'स्तूप', 'संगीति', 'महावीर', 'कलिंग'],
    examHighYield: true,
  },
  {
    id: 'atlas_mughal_sultanate',
    subjectId: 'history',
    topicId: 'hist_delhi_mughal',
    titleHi: 'दिल्ली सल्तनत व मुगल स्थापत्य कला (ऐतिहासिक मानचित्र व स्मारक)',
    titleEn: 'Delhi Sultanate & Mughal Monuments Plate Gallery',
    subtitleHi: 'कुतुब मीनार, अढ़ाई दिन का झोपड़ा, फतेहपुर सीकरी, हुमायूँ का मकबरा, ताजमहल',
    mediaType: 'wikimedia_plate',
    eraOrRegion: 'मध्यकालीन भारत (1192–1707 CE)',
    yearNumeric: 1571,
    coords: { lat: 27.175, lng: 78.042, zoom: 6.2 },
    wikiQuery: 'Taj Mahal',
    secondaryWikiQuery: 'Fatehpur Sikri',
    memoryTrick: 'मुगल क्रम (**भा**जी **स**ब्ज़ी **फॉर** **माँ** **सा**ब): **बा**बर → **हु**मायूँ → **अ**कबर → **ज**हाँगीर → **शा**हजहाँ → **औरं**गज़ेब।',
    facts: [
      { trigger: 'कुतुब मीनार व बुलंद दरवाज़ा', detail: 'कुतुब मीनार: ऐबक ने नींव, **इल्तुतमिश** ने पूरा; **बुलंद दरवाज़ा** (फतेहपुर सीकरी): अकबर द्वारा गुजरात विजय पर।' },
      { trigger: 'पानीपत के तीन युद्ध', detail: '1526 (बाबर-इब्राहिम लोदी), 1556 (अकबर/बैरम खाँ-हेमू), 1761 (अहमद शाह अब्दाली-मराठा)।' },
      { trigger: 'ताजमहल के वास्तुकार', detail: '**उस्ताद अहमद लाहौरी**; पिएत्रा ड्यूरा (Pietra Dura) जड़ाऊ कला का प्रयोग।' },
    ],
    pyqKeywords: ['ताजमहल', 'अकबर', 'फतेहपुर', 'कुतुब मीनार', 'पानीपत', 'शाहजहाँ'],
    examHighYield: true,
  },
  {
    id: 'atlas_revolt_gandhi_1947',
    subjectId: 'history',
    topicId: 'hist_gandhi_1947',
    titleHi: '1857 क्रांति से 1947 स्वतंत्रता संग्राम: संवादात्मक मार्ग व ऐतिहासिक चित्र',
    titleEn: '1857 Revolt to 1947 Freedom Trail & Geo-Timeline',
    subtitleHi: 'बैरकपुर, मेरठ, झाँसी, जलियाँवाला बाग (1919), दांडी मार्च (1930), भारत छोड़ो (1942)',
    mediaType: 'history_map',
    mapLayer: 'history_sites',
    eraOrRegion: 'आधुनिक भारत (1857–1947 CE)',
    yearNumeric: 1930,
    coords: { lat: 24.5, lng: 78.0, zoom: 4.5 },
    wikiQuery: 'Salt March',
    secondaryWikiQuery: 'Jallianwala Bagh',
    memoryTrick: 'गांधीजी के प्रथम आंदोलन (**CAK**): **C**hamparan (1917) → **A**hmedabad (1918) → **K**heda (1918), फिर **अ**सहयोग (1920), **दां**डी (1930), **भा**रत छोड़ो (1942)।',
    facts: [
      { trigger: 'INC के महत्वपूर्ण अधिवेशन', detail: '1885 बॉम्बे (डब्ल्यू.सी. बनर्जी), 1924 बेलगाम (गांधीजी एकमात्र), 1929 लाहौर (**पूर्ण स्वराज**, नेहरू), 1938 हरिपुरा (सुभाष बोस)।' },
      { trigger: '13 अप्रैल 1919 — जलियाँवाला बाग', detail: 'अमृतसर में रौलेट एक्ट विरोध सभा पर जनरल डायर की गोलीबारी — **टैगोर ने नाइटहुड** लौटाई।' },
      { trigger: 'पार्टीशन व कैबिनेट मिशन', detail: '1946 कैबिनेट मिशन (पैथिक लॉरेंस, क्रिप्स, अलेक्जेंडर) → 3 जून 1947 माउंटबेटन योजना।' },
    ],
    pyqKeywords: ['1857', 'दांडी', 'गांधी', 'जलियाँवाला', 'लाहौर', 'कांग्रेस', '1942'],
    examHighYield: true,
  },

  // ---------- 3D INTERACTIVE SCIENCE LAB (THREE.JS) ----------
  {
    id: 'atlas_3d_solar_system',
    subjectId: 'geography',
    topicId: 'geo_universe_solar',
    titleHi: '3D सौरमंडल, ग्रह क्रम, क्षुद्रग्रह बेल्ट व केप्लर कक्षाएँ',
    titleEn: '3D Solar System & Planetary Orbits Stage',
    subtitleHi: 'बुध से वरुण तक 3D कक्षीय मॉडल — क्लिक करके हर ग्रह के एग्जाम तथ्य देखें',
    mediaType: '3d_science',
    scienceSceneId: 'solar_system',
    eraOrRegion: 'खगोल विज्ञान (Astronomy 3D Lab)',
    wikiQuery: 'Solar System',
    memoryTrick: 'सूर्य से क्रम (**M-V-E-M-J-S-U-N**): **बु**ध – **शु**क्र – **पृ**थ्वी – **मं**गल | [क्षुद्रग्रह बेल्ट] | **बृ**हस्पति – **श**नि – **अ**रुण – **व**रुण।',
    facts: [
      { trigger: 'भोर/साँझ का तारा व सबसे गर्म ग्रह', detail: '**शुक्र (Venus)** — 96% CO₂ ग्रीनहाउस प्रभाव से सबसे गर्म (~464°C), घड़ी की दिशा (पूर्व→पश्चिम) में घूमता है (अरुण भी)।' },
      { trigger: 'आंतरिक vs बाह्य (गैस दानव) ग्रह', detail: 'क्षुद्रग्रह बेल्ट (Asteroid Belt) **मंगल और बृहस्पति** के बीच स्थित है।' },
      { trigger: 'विशेष उपग्रह', detail: '**गैनीमेड** (बृहस्पति, सौरमंडल का सबसे बड़ा) | **टाइटन** (शनि) | **फोबोस-डीमोस** (मंगल)।' },
    ],
    pyqKeywords: ['सौरमंडल', 'शुक्र', 'बृहस्पति', 'शनि', 'क्षुद्रग्रह', 'गैनीमेड'],
    examHighYield: true,
  },
  {
    id: 'atlas_3d_earth_interior',
    subjectId: 'geography',
    topicId: 'geo_earth_rocks',
    titleHi: '3D पृथ्वी की आंतरिक संरचना: भूपर्पटी, मेंटल, कोर व असंबद्धताएँ',
    titleEn: '3D Earth Interior Cutaway (SIAL, SIMA, NIFE)',
    subtitleHi: 'क्रस्ट–मेंटल–कोर का इंटरैक्टिव 3D कटअवे और मोहो/गुटेनबर्ग सीमाएँ',
    mediaType: '3d_science',
    scienceSceneId: 'earth_interior',
    eraOrRegion: 'भू-गर्भ विज्ञान (Geophysics 3D)',
    wikiQuery: 'Internal structure of Earth',
    memoryTrick: 'सीमाएँ (ऊपर→नीचे **C-M-R-G-L**): **को**नराड → **मो**हो (क्रस्ट/मेंटल) → **रे**पेटी → **गु**टेनबर्ग (मेंटल/कोर) → **ले**हमैन (आउटर/इनर कोर)।',
    facts: [
      { trigger: 'SIAL, SIMA व NIFE', detail: 'क्रस्ट = **SIAL** (Silica + Aluminium) | मेंटल = **SIMA** (Silica + Magnesium) | कोर = **NIFE** (Nickel + Iron)।' },
      { trigger: 'भूकंप तरंगें (P & S)', detail: '**P-तरंगें** ठोस-द्रव-गैस तीनों से गुजरती हैं; **S-तरंगें** केवल ठोस से (बाह्य तरल कोर से नहीं गुजरतीं)।' },
      { trigger: 'क्रस्ट में सर्वाधिक तत्व', detail: '**ऑक्सीजन (46.6%)** > सिलिकॉन (27.7%) > एल्यूमीनियम (8.1%, सर्वाधिक धातु)।' },
    ],
    pyqKeywords: ['क्रस्ट', 'मेंटल', 'कोर', 'मोहो', 'भूकंप', 'SIAL', 'NIFE'],
    examHighYield: true,
  },
  {
    id: 'atlas_3d_atmosphere',
    subjectId: 'geography',
    topicId: 'geo_earth_rocks',
    titleHi: '3D वायुमंडल की 5 परतें: क्षोभ, समताप (ओज़ोन), मध्य, आयन व बहिर्मंडल',
    titleEn: '3D Atmosphere Layers Stack',
    subtitleHi: 'मौसम, जेट विमान, ओज़ोन (O₃), उल्कापिंड, रेडियो तरंगें व उपग्रह ऊँचाई',
    mediaType: '3d_science',
    scienceSceneId: 'atmosphere',
    eraOrRegion: 'वायुमंडलीय स्तर (0–640+ km)',
    wikiQuery: 'Atmosphere of Earth',
    memoryTrick: 'नीचे से ऊपर (**T-S-M-T-E**): **T**rust (क्षोभ) → **S**ome (समताप) → **M**any (मध्य) → **T**ry (आयन/ताप) → **E**xams (बहिर्मंडल)।',
    facts: [
      { trigger: 'क्षोभमंडल (Troposphere, 0–18 km)', detail: 'सभी मौसम घटनाएँ (बादल, वर्षा, आँधी); प्रति 165 m ऊपर जाने पर 1°C तापमान घटता है।' },
      { trigger: 'समताप मंडल (Stratosphere, 18–50 km)', detail: '**ओज़ोन परत (O₃)** (15–35 km) UV किरणों को रोकती है; जेट विमान उड़ाने हेतु आदर्श।' },
      { trigger: 'आयनमंडल (Thermosphere)', detail: 'रेडियो तरंगें परावर्तित करता है व ध्रुवीय ज्योति (**Aurora**) उत्पन्न होती है। मध्य मण्डल सबसे ठंडी परत।' },
    ],
    pyqKeywords: ['क्षोभमंडल', 'समताप', 'ओज़ोन', 'आयनमंडल', 'मौसम'],
    examHighYield: true,
  },
  {
    id: 'atlas_3d_bohr_atom',
    subjectId: 'physics_chem',
    topicId: 'chem_atom_periodic',
    titleHi: '3D बोहर परमाणु मॉडल, कक्ष (K-L-M-N) व इलेक्ट्रॉन विन्यास',
    titleEn: '3D Bohr Atom & Electron Shell Model',
    subtitleHi: 'प्रोटॉन–न्यूट्रॉन नाभिक, 2n² नियम, समस्थानिक (Isotopes) व समभारिक',
    mediaType: '3d_science',
    scienceSceneId: 'bohr_atom',
    eraOrRegion: 'परमाणु संरचना (Quantum / Chemistry)',
    wikiQuery: 'Bohr model',
    memoryTrick: 'खोज ट्रिक (**ईंट पर नाच**): **ईं**ट = इलेक्ट्रॉन (थॉमसन), **प**र = प्रोटॉन (रदरफोर्ड/गोल्डस्टीन), **ना**च = न्यूट्रॉन (चैडविक 1932)।',
    facts: [
      { trigger: 'कक्ष में अधिकतम इलेक्ट्रॉन', detail: 'बोर-बरी सूत्र **2n²**: K(2), L(8), M(18), N(32)। बाह्यतम कक्ष में 8 से अधिक नहीं।' },
      { trigger: 'समस्थानिक vs समभारिक', detail: '**समस्थानिक (Isotopes)**: समान परमाणु क्रमांक (Z), भिन्न द्रव्यमान (उदा. ¹²C, ¹⁴C; ¹H, ²H, ³H) | **समभारिक (Isobars)**: समान A, भिन्न Z।' },
      { trigger: 'मेंडलीफ़ बनाम मोसले आवर्त सारणी', detail: 'आधुनिक आवर्त सारणी (हेनरी मोसले 1913) **परमाणु क्रमांक (Z)** पर आधारित है (18 वर्ग, 7 आवर्त)।' },
    ],
    pyqKeywords: ['इलेक्ट्रॉन', 'प्रोटॉन', 'न्यूट्रॉन', 'समस्थानिक', 'आवर्त सारणी', 'मोसले'],
    examHighYield: true,
  },
  {
    id: 'atlas_3d_optics',
    subjectId: 'physics_chem',
    topicId: 'phys_light_sound',
    titleHi: '3D प्रकाशिकी बेंच: प्रिज्म वर्ण-विक्षेपण, उत्तल/अवतल लेंस व नेत्र दोष',
    titleEn: '3D Optics Lab: Prism Dispersion & Lens Ray Tracing',
    subtitleHi: 'VIBGYOR तरंगदैर्घ्य, स्नेल नियम, निकट (Myopia) व दूर दृष्टि दोष निवारण',
    mediaType: '3d_science',
    scienceSceneId: 'optics_bench',
    eraOrRegion: 'प्रकाशिकी व नेत्र विज्ञान (Optics 3D)',
    wikiQuery: 'Dispersive prism',
    memoryTrick: 'नेत्र दोष ट्रिक: **नि**कट दृष्टि (**Myopia**) → **अ**वतल लेंस (Concave, दूर नहीं दिखता) | **दू**र दृष्टि (**Hypermetropia**) → **उ**त्तल लेंस (Convex)।',
    facts: [
      { trigger: 'प्रिज्म व VIBGYOR', detail: 'सबसे अधिक विचलन **बैंगनी (कम λ ~400 nm)**, सबसे कम **लाल (अधिक λ ~700 nm)**।' },
      { trigger: 'दर्पण सूत्र व लेंस क्षमता', detail: 'दर्पण सूत्र `[[1/f]] = [[1/v]] + [[1/u]]`; लेंस क्षमता `P = [[1/f(m)]]` (इकाई **डायोप्टर D**)।' },
      { trigger: 'पूर्ण आंतरिक परावर्तन (TIR)', detail: 'हीरे की चमक, मृगमरीचिका व **ऑप्टिकल फाइबर (नरेंद्र सिंह कपानी)**।' },
    ],
    pyqKeywords: ['प्रिज्म', 'लेंस', 'अवतल', 'उत्तल', 'मायोपिया', 'डायोप्टर', 'अपवर्तन'],
    examHighYield: true,
  },
  {
    id: 'atlas_3d_dna_helix',
    subjectId: 'biology',
    topicId: 'bio_cell_genetics',
    titleHi: '3D DNA डबल हेलिक्स (वाटसन–क्रिक), क्षारक युग्म (A=T, G≡C) व RNA',
    titleEn: '3D DNA Double Helix & Genetic Base Pairing',
    subtitleHi: 'न्यूक्लियोटाइड, हाइड्रोजन बॉन्ड, माइटोकॉन्ड्रिया व मेंडल आनुवंशिकी',
    mediaType: '3d_science',
    scienceSceneId: 'dna_helix',
    eraOrRegion: 'कोशिका व आणविक जीवविज्ञान',
    wikiQuery: 'Nucleic acid double helix',
    memoryTrick: '**A=T** (2 हाइड्रोजन बॉन्ड), **G≡C** (3 हाइड्रोजन बॉन्ड); **RNA में Thymine (T) की जगह Uracil (U)** होता है।',
    facts: [
      { trigger: 'DNA के तीन अंग', detail: 'डीऑक्सीराइबोज़ शर्करा + फॉस्फेट समूह + 4 नाइट्रोजनी क्षार (A, G, C, T)।' },
      { trigger: 'खोज व नोबेल', detail: 'द्विकुंडली मॉडल: **वाटसन व क्रिक (1953)**; एक्स-रे विवर्तन चित्र **रोज़ालिंड फ्रैंकलिन**।' },
      { trigger: 'हरगोबिंद खुराना', detail: 'कृत्रिम जीन संश्लेषण व आनुवंशिक कोड (1968 नोबेल पुरस्कार)।' },
    ],
    pyqKeywords: ['DNA', 'RNA', 'वाटसन', 'क्रोमोसोम', 'जीन', 'मेंडल', 'कोशिका'],
    examHighYield: true,
  },
  {
    id: 'atlas_3d_carbon_allotropes',
    subjectId: 'physics_chem',
    topicId: 'chem_acids_metals_carbon',
    titleHi: '3D कार्बन के अपरूप: हीरा (sp³), ग्रेफाइट (sp²) व बकमिंस्टरफुलरीन (C₆₀)',
    titleEn: '3D Carbon Allotropes: Diamond, Graphite & C60 Fullerene',
    subtitleHi: 'चतुष्फलकीय, षट्कोणीय परतदार व फुटबॉल जैसी जाली संरचना का 3D तुलनात्मक दर्शन',
    mediaType: '3d_science',
    scienceSceneId: 'carbon_allotropes',
    eraOrRegion: 'कार्बनिक रसायन (Allotropes 3D)',
    wikiQuery: 'Allotropes of carbon',
    memoryTrick: '**हीरा** = 4 बंध (**sp³**, कुचालक, कठोरतम) | **ग्रेफाइट** = 3 बंध (**sp²**, 1 मुक्त इलेक्ट्रॉन → सुचालक व स्नेहक) | **C₆₀** = फुटबॉल/बकीबॉल।',
    facts: [
      { trigger: 'ग्राफीन (Graphene)', detail: 'ग्रेफाइट की एकल 2D षट्कोणीय परत — विश्व का सबसे मजबूत व पतला सुचालक।' },
      { trigger: 'क्यों हीरा चमकता है?', detail: 'उच्च अपवर्तनांक (**2.42**) और **पूर्ण आंतरिक परावर्तन (TIR)**।' },
      { trigger: 'ग्रेफाइट के उपयोग', detail: 'पेंसिल लेड, परमाणु रिएक्टर में **मंदक (Moderator)** व शुष्क स्नेहक।' },
    ],
    pyqKeywords: ['हीरा', 'ग्रेफाइट', 'फुलरीन', 'कार्बन', 'अपरूप'],
    examHighYield: true,
  },

  // ---------- WIKIMEDIA HIGH-RES PLATES (BIOLOGY, POLITY, STATIC GK, SCIENCE) ----------
  {
    id: 'atlas_bio_human_heart',
    subjectId: 'biology',
    topicId: 'bio_human_systems',
    titleHi: '3D मानव हृदय (4 कक्ष) व दोहरा रक्त परिसंचरण',
    titleEn: '3D Beating Human Heart & Double Circulation Lab',
    subtitleHi: 'महाधमनी (Aorta), फुफ्फुसीय शिरा/धमनी अपवाद, SA नोड, BPM सिमुलेशन व कक्ष क्लिक दर्शन',
    mediaType: '3d_science',
    scienceSceneId: 'human_heart',
    eraOrRegion: 'रक्त परिसंचरण तंत्र (3D Anatomy)',
    wikiQuery: 'Heart',
    secondaryWikiQuery: 'Circulatory system',
    memoryTrick: 'धमनी = शुद्ध रक्त (अपवाद: **फुफ्फुसीय धमनी** = अशुद्ध) | शिरा = अशुद्ध रक्त (अपवाद: **फुफ्फुसीय शिरा** = शुद्ध)।',
    facts: [
      { trigger: 'SA Node (Pacemaker)', detail: 'दाएँ अलिंद में स्थित प्राकृतिक पेसमेकर; हृदय स्पंदन 72 बार/मिनट।' },
      { trigger: 'सामान्य रक्तचाप (BP)', detail: '**120/80 mmHg** — **स्फिग्मोमैनोमीटर** से मापन।' },
      { trigger: 'रक्त समूह (कार्ल लैंडस्टीनर)', detail: '**O⁻ सर्वदाता (Universal Donor)** व **AB⁺ सर्वग्राही (Universal Recipient)**।' },
    ],
    pyqKeywords: ['हृदय', 'धमनी', 'शिरा', 'रक्तचाप', 'रक्त समूह', 'पेसमेकर'],
    examHighYield: true,
  },
  {
    id: 'atlas_bio_brain_eye',
    subjectId: 'biology',
    topicId: 'bio_human_systems',
    titleHi: 'मानव मस्तिष्क (सेरेब्रम, सेरेबेलम, मेडुला) व तंत्रिका कोशिका (Neuron)',
    titleEn: 'Human Brain Lobes & Neuron Architecture',
    subtitleHi: 'पीयूष ग्रंथि (मास्टर), हाइपोथैलेमस (ताप नियंत्रण) व अनैच्छिक क्रियाएँ',
    mediaType: 'wikimedia_plate',
    eraOrRegion: 'तंत्रिका व अंतःस्रावी तंत्र',
    wikiQuery: 'Human brain',
    secondaryWikiQuery: 'Neuron',
    memoryTrick: '**सेरेब्रम** = बुद्धि/स्मृति (सबसे बड़ा) | **सेरेबेलम** = संतुलन/चलना | **मेडुला** = धड़कन/श्वसन (अनैच्छिक) | **हाइपोथैलेमस** = भूख/प्यास/ताप।',
    facts: [
      { trigger: 'मास्टर ग्रंथि (Pituitary)', detail: 'मस्तिष्क के आधार पर स्थित **पीयूष ग्रंथि** — वृद्धि हार्मोन (GH) स्रावित करती है।' },
      { trigger: 'सबसे बड़ी मिश्रित ग्रंथि', detail: '**अग्न्याशय (Pancreas)** — बीटा कोशिका से **इंसुलिन** (कमी = मधुमेह/Diabetes)।' },
      { trigger: 'तंत्रिका की इकाई', detail: '**न्यूरॉन (Neuron)** — शरीर की सबसे लंबी कोशिका; दो न्यूरॉनों के बीच का स्थान **सिनैप्स (Synapse)**।' },
    ],
    pyqKeywords: ['मस्तिष्क', 'सेरेबेलम', 'पीयूष', 'इंसुलिन', 'न्यूरॉन', 'हाइपोथैलेमस'],
    examHighYield: true,
  },
  {
    id: 'atlas_polity_parliament',
    subjectId: 'polity',
    topicId: 'pol_parliament_exec',
    titleHi: 'भारतीय संसद (संविधान सदन + नया संसद भवन), अनुच्छेद 79, 80, 81',
    titleEn: 'Parliament of India & Constitutional Architecture',
    subtitleHi: 'राष्ट्रपति + राज्यसभा (80) + लोकसभा (81), धन विधेयक (110) व संयुक्त बैठक (108)',
    mediaType: 'wikimedia_plate',
    eraOrRegion: 'नई दिल्ली · राजव्यवस्था',
    coords: { lat: 28.617, lng: 77.208, zoom: 12 },
    wikiQuery: 'Parliament of India',
    secondaryWikiQuery: 'Supreme Court of India',
    memoryTrick: '**सरला** ट्रिक: **स**ंसद = अनु. **79** | **रा**ज्यसभा = अनु. **80** | **ला** (लोकसभा) = अनु. **81**।',
    facts: [
      { trigger: 'नया संसद भवन', detail: 'त्रिभुजाकार डिज़ाइन (विमल पटेल, सेंट्रल विस्टा); लोकसभा में **मोर (888 सीटें)** व राज्यसभा में **कमल (384 सीटें)** थीम।' },
      { trigger: 'धन विधेयक (Art. 110)', detail: 'केवल **लोकसभा** में पेश; राज्यसभा अधिकतम **14 दिन** रोक सकती है; प्रमाणन लोकसभा अध्यक्ष करता है।' },
      { trigger: 'संयुक्त बैठक (Art. 108)', detail: 'बुलाते हैं **राष्ट्रपति**, अध्यक्षता करते हैं **लोकसभा अध्यक्ष** (धन व संविधान संशोधन विधेयक पर नहीं)।' },
    ],
    pyqKeywords: ['संसद', 'लोकसभा', 'राज्यसभा', 'धन विधेयक', '108', '110', 'राष्ट्रपति'],
    examHighYield: true,
  },
  {
    id: 'atlas_static_unesco_india',
    subjectId: 'static_gk',
    topicId: 'stat_unesco_monuments',
    titleHi: 'भारत के प्रमुख UNESCO विश्व धरोहर स्थल, मंदिर व शास्त्रीय नृत्य',
    titleEn: 'UNESCO World Heritage Sites & Temples of India',
    subtitleHi: 'अजंता-एलोरा, कोणार्क, खजुराहो, हम्पी, काजीरंगा, चरैदेव मोइदम्स (43वाँ)',
    mediaType: 'terrain_map',
    mapLayer: 'unesco_static',
    eraOrRegion: 'भारत (43 UNESCO स्थल)',
    coords: { lat: 21.5, lng: 79.0, zoom: 4.3 },
    wikiQuery: 'List of World Heritage Sites in India',
    secondaryWikiQuery: 'Konark Sun Temple',
    memoryTrick: 'प्रथम 4 UNESCO स्थल (1983): **अ**जंता, **ए**लोरा, **आ**गरा किला, **ता**जमहल। 40वाँ = **धोलावीरा**, 41वाँ = **शांतिनिकेतन**, 42वाँ = **होयसल मंदिर**, 43वाँ = **मोइदम्स (असम)**।',
    facts: [
      { trigger: 'कोणार्क सूर्य मंदिर (ओडिशा)', detail: '13वीं सदी में गंग वंश के **नरसिंहदेव प्रथम** द्वारा निर्मित — इसे **ब्लैक पैगोडा** भी कहते हैं।' },
      { trigger: 'खजुराहो (MP) व हम्पी (कर्नाटक)', detail: 'खजुराहो = **चंदेल वंश** (नागर शैली); हम्पी = **विजयनगर साम्राज्य** (तुंगभद्रा नदी तट)।' },
      { trigger: '8 शास्त्रीय नृत्य', detail: 'भरतनाट्यम (TN), कथक (UP), कथकली व मोहिनीअट्टम (केरल), कुचिपुड़ी (AP), ओडिसी (OD), मणिपुरी (MN), सत्रिया (असम)।' },
    ],
    pyqKeywords: ['UNESCO', 'कोणार्क', 'हम्पी', 'खजुराहो', 'अजंता', 'नृत्य', 'मोइदम्स'],
    examHighYield: true,
  },
  {
    id: 'atlas_static_space_isro',
    subjectId: 'current_affairs',
    topicId: 'ca_sci_space_def',
    titleHi: 'ISRO अंतरिक्ष केंद्र (SHAR श्रीहरिकोटा), चंद्रयान-3, आदित्य-L1 व गगनयान',
    titleEn: 'ISRO Spaceports, Chandrayaan-3 & Aditya-L1',
    subtitleHi: 'सतीश धवन (AP), VSSC (तिरुवनंतपुरम), L1 बिंदु व LVM3-M4 रॉकेट',
    mediaType: '3d_globe',
    eraOrRegion: 'अंतरिक्ष व रक्षा प्रौद्योगिकी',
    coords: { lat: 13.72, lng: 80.23, zoom: 4.5 },
    wikiQuery: 'Chandrayaan-3',
    secondaryWikiQuery: 'Satish Dhawan Space Centre',
    memoryTrick: 'चंद्रयान-3: **23 अगस्त 2023** (**राष्ट्रीय अंतरिक्ष दिवस**) को दक्षिणी ध्रुव **शिव शक्ति पॉइंट** पर लैंड — रॉकेट **LVM3-M4 (बाहुबली)**।',
    facts: [
      { trigger: 'प्रमुख अंतरिक्ष केंद्र', detail: 'प्रक्षेपण: **सतीश धवन (श्रीहरिकोटा, AP)** व **थुंबा (TERLS, केरल)**; मुख्यालय: **बेंगलुरु** (अंतरिक्ष विभाग)।' },
      { trigger: 'आदित्य-L1 (2 Sep 2023)', detail: 'सूर्य के अध्ययन हेतु **PSLV-C57** द्वारा पृथ्वी से ~15 लाख km दूर लैग्रेंज बिंदु L1 पर।' },
      { trigger: 'भारत का पहला उपग्रह', detail: '**आर्यभट्ट** (19 अप्रैल 1975, USSR के इंटरकॉसमॉस से) व प्रथम स्वदेशी प्रक्षेपण **SLV-3 (रोहिणी, 1980)**।' },
    ],
    pyqKeywords: ['ISRO', 'चंद्रयान', 'आदित्य', 'श्रीहरिकोटा', 'PSLV', 'LVM3'],
    examHighYield: true,
  },
  {
    id: 'atlas_econ_rbi_institutions',
    subjectId: 'economy_comp',
    topicId: 'econ_rbi_banking',
    titleHi: 'भारतीय रिज़र्व बैंक (RBI), मौद्रिक नीति व प्रमुख वित्तीय संस्थान',
    titleEn: 'Reserve Bank of India & Banking Architecture',
    subtitleHi: 'हिल्टन यंग आयोग (1926), स्थापना 1935, राष्ट्रीयकरण 1949 व 4 टकसाल शहर',
    mediaType: 'wikimedia_plate',
    eraOrRegion: 'मुंबई · भारतीय अर्थव्यवस्था',
    coords: { lat: 18.932, lng: 72.836, zoom: 11 },
    wikiQuery: 'Reserve Bank of India',
    secondaryWikiQuery: 'Parliament House, New Delhi',
    memoryTrick: 'भारत की 4 सिक्का टकसाल (Mints): **मुं**बई, **को**लकाता, **है**दराबाद, **नो**एडा | 4 नोट प्रिंटिंग प्रेस: नासिक, देवास, मैसूर, सालबोनी।',
    facts: [
      { trigger: 'RBI इतिहास मील के पत्थर', detail: 'स्थापना: **1 अप्रैल 1935** (RBI Act 1934, हिल्टन यंग आयोग), प्रथम गवर्नर: ऑसबोर्न स्मिथ, प्रथम भारतीय: **सी.डी. देशमुख**।' },
      { trigger: 'रेपो दर बनाम CRR/SLR', detail: 'रेपो: वह दर जिस पर RBI बैंकों को **अल्पकालिक ऋण** देता है | CRR: नकद हिस्सा जो RBI के पास रखना अनिवार्य।' },
      { trigger: 'SEBI व NABARD', detail: 'NABARD: **12 जुलाई 1982** (शिवरामन समिति) | SEBI: 1988 स्थापना, **1992** वैधानिक दर्जा।' },
    ],
    pyqKeywords: ['RBI', 'रेपो', 'मुद्रास्फीति', 'SEBI', 'NABARD', 'टकसाल'],
    examHighYield: true,
  },
];

/* ==================== SPECIALIZED TERRAIN LANDMARK PINS ==================== */
export const INDIA_SPECIAL_LANDMARKS: {
  id: string;
  layer: MapLayerKind;
  nameHi: string;
  nameEn: string;
  lat: number;
  lng: number;
  detailHi: string;
  wikiQuery: string;
}[] = [
  // India Frontiers / Channels / Extremes
  { id: 'lm_indira_col', layer: 'india_frontiers', nameHi: 'इंदिरा कॉल (उत्तरी बिंदु)', nameEn: 'Indira Col (37°6′N)', lat: 35.65, lng: 76.78, detailHi: 'सियाचिन ग्लेशियर, लद्दाख — भारत का उत्तरीतम बिंदु।', wikiQuery: 'Indira Col' },
  { id: 'lm_guhar_moti', layer: 'india_frontiers', nameHi: 'गुहार मोती (पश्चिमी बिंदु)', nameEn: 'Guhar Moti (68°7′E)', lat: 23.713, lng: 68.526, detailHi: 'कच्छ, गुजरात — भारत का पश्चिमतम बिंदु।', wikiQuery: 'Guhar Moti' },
  { id: 'lm_kibithu', layer: 'india_frontiers', nameHi: 'किबिथू (पूर्वी बिंदु)', nameEn: 'Kibithu (97°25′E)', lat: 28.282, lng: 97.019, detailHi: 'अंजाव जिला, अरुणाचल प्रदेश — भारत का पूर्वोत्तर बिंदु।', wikiQuery: 'Kibithu' },
  { id: 'lm_kanyakumari', layer: 'india_frontiers', nameHi: 'कन्याकुमारी (मुख्य भूमि दक्षिण)', nameEn: 'Kanyakumari (8°4′N)', lat: 8.088, lng: 77.538, detailHi: 'अरब सागर, हिंद महासागर व बंगाल खाड़ी का संगम।', wikiQuery: 'Kanyakumari' },
  { id: 'lm_indira_point', layer: 'india_frontiers', nameHi: 'इंदिरा पॉइंट (6°45′N)', nameEn: 'Indira Point (Great Nicobar)', lat: 6.756, lng: 93.827, detailHi: 'भारत का वास्तविक दक्षिणतम बिंदु (पिगमैलियन पॉइंट)।', wikiQuery: 'Indira Point' },
  { id: 'lm_palk_strait', layer: 'india_frontiers', nameHi: 'पाक जलडमरूमध्य व मन्नार की खाड़ी', nameEn: 'Palk Strait', lat: 9.28, lng: 79.35, detailHi: 'तमिलनाडु (रामेश्वरम/धनुषकोडी) को श्रीलंका से अलग करता है।', wikiQuery: 'Palk Strait' },
  { id: 'lm_ist_mirzapur', layer: 'india_frontiers', nameHi: 'नैनी/मिर्ज़ापुर (82.5°E IST)', nameEn: '82°30′E IST Standard Meridian', lat: 25.146, lng: 82.569, detailHi: 'प्रयागराज (नैनी)/मिर्ज़ापुर से गुजरने वाली भारतीय मानक समय रेखा (GMT+5:30)।', wikiQuery: 'Indian Standard Time' },

  // Parks & Ramsar Sites
  { id: 'lm_corbett', layer: 'parks_ramsar_soils', nameHi: 'जिम कॉर्बेट राष्ट्रीय उद्यान (1936)', nameEn: 'Jim Corbett National Park', lat: 29.53, lng: 78.774, detailHi: 'उत्तराखंड — भारत का प्रथम राष्ट्रीय उद्यान (हेली पार्क) व प्रोजेक्ट टाइगर 1973 आरंभ स्थल।', wikiQuery: 'Jim Corbett National Park' },
  { id: 'lm_kaziranga', layer: 'parks_ramsar_soils', nameHi: 'काजीरंगा राष्ट्रीय उद्यान', nameEn: 'Kaziranga (Assam)', lat: 26.577, lng: 93.171, detailHi: 'एक सींग वाले भारतीय गैंडे (One-Horned Rhino) का विश्व प्रसिद्ध गढ़।', wikiQuery: 'Kaziranga National Park' },
  { id: 'lm_keibul', layer: 'parks_ramsar_soils', nameHi: 'केबुल लामजाओ (लोकटक झील)', nameEn: 'Keibul Lamjao Floating Park', lat: 24.48, lng: 93.82, detailHi: 'मणिपुर — विश्व का एकमात्र तैरता राष्ट्रीय उद्यान (फुमडी + संगाई हिरण)।', wikiQuery: 'Keibul Lamjao National Park' },
  { id: 'lm_gir', layer: 'parks_ramsar_soils', nameHi: 'गिर राष्ट्रीय उद्यान', nameEn: 'Gir Forest (Gujarat)', lat: 21.124, lng: 70.824, detailHi: 'एशियाई शेर (Asiatic Lion) का एकमात्र प्राकृतिक आवास।', wikiQuery: 'Gir National Park' },
  { id: 'lm_sundarbans', layer: 'parks_ramsar_soils', nameHi: 'सुंदरबन राष्ट्रीय उद्यान व रामसर', nameEn: 'Sundarbans (West Bengal)', lat: 21.949, lng: 88.895, detailHi: 'विश्व का सबसे बड़ा मैंग्रोव डेल्टा, रॉयल बंगाल टाइगर व सबसे बड़ी भारतीय रामसर साइट।', wikiQuery: 'Sundarbans' },
  { id: 'lm_chilika', layer: 'parks_ramsar_soils', nameHi: 'चिल्का झील (प्रथम रामसर)', nameEn: 'Chilika Lake (Odisha)', lat: 19.72, lng: 85.32, detailHi: 'भारत की सबसे बड़ी खारे पानी की लैगून झील व 1981 में पहली रामसर साइट।', wikiQuery: 'Chilika Lake' },
  { id: 'lm_keoladeo', layer: 'parks_ramsar_soils', nameHi: 'केवलादेव घाना पक्षी विहार', nameEn: 'Keoladeo (Bharatpur, RJ)', lat: 27.159, lng: 77.523, detailHi: 'साइबेरियाई सारस, प्रथम रामसर साइट (1981) व UNESCO धरोहर।', wikiQuery: 'Keoladeo National Park' },
  { id: 'lm_hemis', layer: 'parks_ramsar_soils', nameHi: 'हेमिस राष्ट्रीय उद्यान', nameEn: 'Hemis (Ladakh)', lat: 33.91, lng: 77.45, detailHi: 'क्षेत्रफल की दृष्टि से भारत का सबसे बड़ा राष्ट्रीय उद्यान (हिम तेंदुआ)।', wikiQuery: 'Hemis National Park' },

  // Tectonic & Volcanoes
  { id: 'lm_barren', layer: 'tectonic_volcanoes', nameHi: 'बैरन द्वीप सक्रिय ज्वालामुखी', nameEn: 'Barren Island Volcano', lat: 12.278, lng: 93.858, detailHi: 'दक्षिण एशिया का एकमात्र सक्रिय ज्वालामुखी (अंडमान सागर)।', wikiQuery: 'Barren Island (Andaman Islands)' },
  { id: 'lm_narcondam', layer: 'tectonic_volcanoes', nameHi: 'नारकोंडम प्रसुप्त ज्वालामुखी', nameEn: 'Narcondam Island', lat: 13.43, lng: 94.28, detailHi: 'उत्तरी अंडमान के पास प्रसुप्त ज्वालामुखी द्वीप।', wikiQuery: 'Narcondam Island' },

  // History & UNESCO Sites
  { id: 'lm_dholavira', layer: 'history_sites', nameHi: 'धोलावीरा (हड़प्पा · UNESCO)', nameEn: 'Dholavira (Gujarat)', lat: 23.887, lng: 70.212, detailHi: 'उन्नत जल प्रबंधन व 3-स्तरीय नगर नियोजन (40वाँ UNESCO)।', wikiQuery: 'Dholavira' },
  { id: 'lm_lothal', layer: 'history_sites', nameHi: 'लोथल गोदीबाड़ा (हड़प्पा)', nameEn: 'Lothal Dockyard', lat: 22.521, lng: 72.249, detailHi: 'भोगवा नदी किनारे प्राचीन बंदरगाह नगर।', wikiQuery: 'Lothal' },
  { id: 'lm_hampi', layer: 'unesco_static', nameHi: 'हम्पी स्मारक (विजयनगर)', nameEn: 'Hampi (Karnataka)', lat: 15.335, lng: 76.46, detailHi: 'तुंगभद्रा नदी तट — विट्ठल स्वामी मंदिर व पत्थर का रथ (₹50 नोट पर)।', wikiQuery: 'Hampi' },
  { id: 'lm_konark', layer: 'unesco_static', nameHi: 'कोणार्क सूर्य मंदिर', nameEn: 'Konark Sun Temple', lat: 19.887, lng: 86.094, detailHi: 'ओडिशा — नरसिंहदेव प्रथम (ब्लैक पैगोडा, ₹10 नोट पर)।', wikiQuery: 'Konark Sun Temple' },
  { id: 'lm_ellora', layer: 'unesco_static', nameHi: 'अजंता व एलोरा गुफाएँ', nameEn: 'Ajanta & Ellora (MH)', lat: 20.026, lng: 75.179, detailHi: 'राष्ट्रकूट राजा कृष्ण प्रथम द्वारा निर्मित एलोरा का कैलाश मंदिर (₹20 नोट पर)।', wikiQuery: 'Ellora Caves' },
  { id: 'lm_moidams', layer: 'unesco_static', nameHi: 'चरैदेव मोइदम्स (43वाँ UNESCO)', nameEn: 'Moidams (Assam, 2024)', lat: 26.938, lng: 94.889, detailHi: 'अहोम राजवंश के शाही टीले-समाधि स्थल — भारत का 43वाँ UNESCO स्थल।', wikiQuery: 'Charaideo' },
  { id: 'lm_sanchi', layer: 'history_sites', nameHi: 'साँची का महास्तूप (MP)', nameEn: 'Sanchi Stupa', lat: 23.479, lng: 77.739, detailHi: 'सम्राट अशोक द्वारा निर्मित (₹200 नोट पर अंकित)।', wikiQuery: 'Sanchi' },
];
