import 'dotenv/config';
import fs from 'fs';
import path from 'path';
import { GoogleGenAI } from '@google/genai';
import {
  INDIA_SPECIAL_LANDMARKS,
  VISUAL_ATLAS_CATALOG,
} from '../src/data/visualAtlasCatalog';
import type { GkQuestionsPayload } from '../src/types/gk';

export interface VisualCatalogRecord {
  visualId: string;
  query: string;
  title: string;
  subjectId?: string;
  topicId?: string;
  localAssetPath: string | null;
  sourceUrl: string | null;
  attribution: string;
  summaryHi: string;
  summaryEn: string;
  hotspots?: { label: string; fact: string }[];
  linkedPyqIds: string[];
  updatedAt: string;
}

interface SeedSpec {
  visualId: string;
  query: string;
  titleHint: string;
  subjectId?: string;
  topicId?: string;
  hotspots?: { label: string; fact: string }[];
  keywords?: string[];
}

const ROOT = process.cwd();
const VISUAL_CACHE_DIR = path.join(ROOT, 'public', 'visual-cache');
const CATALOG_PATH = path.join(ROOT, 'public', 'data', 'visual_catalog.json');
const QUESTIONS_PATH = path.join(ROOT, 'public', 'data', 'gk_questions.json');
const USER_AGENT = 'RRB-NTPC-GK-Studio/3.0 (https://localhost; educational study studio)';

const MIN_FILE_BYTES = 12288; // 12 KB hard floor
const PREFERRED_MIN_WIDTH = 1400;
const HARD_MIN_WIDTH = 1000;
const HARD_MIN_HEIGHT = 500;

const BLOCKED_FILENAME_RE =
  /(commons-logo|wiki-logo|ambox|question_book|disambig|stub|icon|symbol|emblem_blank|\.svg(?:\/|$)|\.djvu|\.tiff?|\.pdf)/i;

function slugifyId(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 80);
}

async function sleep(ms: number) {
  return new Promise((r) => setTimeout(r, ms));
}

function parseRasterDimensions(
  buf: Buffer
): { width: number; height: number; grayscale?: boolean } | null {
  if (buf.length < 24) return null;

  // PNG signature: 89 50 4E 47 0D 0A 1A 0A
  if (buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) {
    const width = buf.readUInt32BE(16);
    const height = buf.readUInt32BE(20);
    const colorType = buf[25];
    return width > 0 && height > 0
      ? { width, height, grayscale: colorType === 0 || colorType === 4 }
      : null;
  }

  // WebP signature: RIFF....WEBP
  if (
    buf.toString('ascii', 0, 4) === 'RIFF' &&
    buf.toString('ascii', 8, 12) === 'WEBP' &&
    buf.length >= 30
  ) {
    const chunk = buf.toString('ascii', 12, 16);
    if (chunk === 'VP8X') {
      const width = 1 + (buf[24] | (buf[25] << 8) | (buf[26] << 16));
      const height = 1 + (buf[27] | (buf[28] << 8) | (buf[29] << 16));
      return { width, height };
    }
    if (chunk === 'VP8 ' && buf[23] === 0x9d && buf[24] === 0x01 && buf[25] === 0x2a) {
      const width = buf.readUInt16LE(26) & 0x3fff;
      const height = buf.readUInt16LE(28) & 0x3fff;
      return { width, height };
    }
    if (chunk === 'VP8L' && buf[20] === 0x2f) {
      const b0 = buf[21];
      const b1 = buf[22];
      const b2 = buf[23];
      const b3 = buf[24];
      const width = 1 + (((b1 & 0x3f) << 8) | b0);
      const height = 1 + (((b3 & 0xf) << 10) | (b2 << 2) | ((b1 & 0xc0) >> 6));
      return { width, height };
    }
  }

  // JPEG signature: FF D8
  if (buf[0] === 0xff && buf[1] === 0xd8) {
    let offset = 2;
    while (offset + 8 < buf.length) {
      if (buf[offset] !== 0xff) {
        offset++;
        continue;
      }
      const marker = buf[offset + 1];
      if (marker === 0xff) {
        offset++;
        continue;
      }
      if (marker === 0x00 || marker === 0x01 || (marker >= 0xd0 && marker <= 0xd9)) {
        offset += 2;
        continue;
      }
      const segLen = buf.readUInt16BE(offset + 2);
      if (segLen < 2) break;
      const isSof =
        (marker >= 0xc0 && marker <= 0xc3) ||
        (marker >= 0xc5 && marker <= 0xc7) ||
        (marker >= 0xc9 && marker <= 0xcb) ||
        (marker >= 0xcd && marker <= 0xcf);
      if (isSof && offset + 9 < buf.length) {
        const height = buf.readUInt16BE(offset + 5);
        const width = buf.readUInt16BE(offset + 7);
        const numComponents = buf[offset + 9];
        return width > 0 && height > 0
          ? { width, height, grayscale: numComponents === 1 }
          : null;
      }
      offset += 2 + segLen;
    }
  }

  return null;
}

function isCleanRasterUrl(url: string): boolean {
  const lower = url.toLowerCase().split('?')[0];
  if (BLOCKED_FILENAME_RE.test(lower)) return false;
  return /\.(jpe?g|png|webp)$/i.test(lower) || lower.includes('.svg.png') || lower.includes('/thumb/');
}

function isLocalCacheValidHD(diskPath: string): { valid: boolean; width: number } {
  try {
    if (!fs.existsSync(diskPath)) return { valid: false, width: 0 };
    const stat = fs.statSync(diskPath);
    if (!stat.isFile() || stat.size < MIN_FILE_BYTES) return { valid: false, width: 0 };
    const buf = fs.readFileSync(diskPath);
    const dims = parseRasterDimensions(buf);
    if (!dims || dims.grayscale) return { valid: false, width: dims?.width || 0 };
    if (dims.width < HARD_MIN_WIDTH || dims.height < HARD_MIN_HEIGHT) {
      return { valid: false, width: dims.width };
    }
    return { valid: true, width: dims.width };
  } catch {
    return { valid: false, width: 0 };
  }
}

async function fetchJsonWithTimeout(url: string, timeoutMs = 10000): Promise<unknown | null> {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      signal: ctrl.signal,
      headers: {
        'User-Agent': USER_AGENT,
        Accept: 'application/json',
      },
    });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

async function fetchWikiLangSummary(query: string, lang: 'en' | 'hi') {
  const host = lang === 'hi' ? 'hi.wikipedia.org' : 'en.wikipedia.org';
  const slug = encodeURIComponent(query.trim().replace(/\s+/g, '_'));
  let data = (await fetchJsonWithTimeout(
    `https://${host}/api/rest_v1/page/summary/${slug}`
  )) as {
    title?: string;
    extract?: string;
    thumbnail?: { source?: string; width?: number; height?: number };
    originalimage?: { source?: string; width?: number; height?: number };
    content_urls?: { desktop?: { page?: string } };
  } | null;

  if (!data || !data.extract) {
    const searchData = (await fetchJsonWithTimeout(
      `https://${host}/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(
        query
      )}&srlimit=1&format=json`
    )) as { query?: { search?: { title?: string }[] } } | null;
    const hitTitle = searchData?.query?.search?.[0]?.title;
    if (hitTitle) {
      const hitSlug = encodeURIComponent(hitTitle.replace(/\s+/g, '_'));
      data = (await fetchJsonWithTimeout(
        `https://${host}/api/rest_v1/page/summary/${hitSlug}`
      )) as typeof data;
    }
  }
  return data;
}

const WIKI_ALIAS_QUERIES: Record<string, string[]> = {
  atlas_rivers_dams: ['Ganges river basin', 'Bhakra Dam', 'Sardar Sarovar Dam'],
  atlas_indus_vedic_sites: ['Dholavira', 'Mohenjo-daro', 'Lothal'],
  atlas_revolt_gandhi_1947: ['National Salt Satyagraha Memorial', 'Sabarmati Ashram', 'India Gate'],
  atlas_3d_solar_system: ['Solar System planets NASA', 'Planets of the Solar System', 'Saturn'],
  atlas_bio_human_heart: ['Heart diagram', 'Human heart illustration', 'Cardiovascular system'],
  atlas_bio_human_heart_secondary: ['Circulatory system', 'Human heart', 'Blood vessels'],
  plate_heart: ['Heart diagram', 'Human heart', 'Echocardiography'],
  plate_cell: ['Animal cell structure', 'Eukaryote', 'Plant cell'],
  plate_periodic_trends: ['Periodic table', 'Chemical element', 'Dmitri Mendeleev'],
  lm_indira_col: ['Siachen Glacier', 'Karakoram', 'Ladakh'],
  lm_guhar_moti: ['Koteshwar, Gujarat', 'Rann of Kutch', 'Sir Creek'],
  lm_indira_point: ['Great Nicobar', 'Andaman and Nicobar Islands', 'Nicobar Islands'],
  lm_palk_strait: ['Pamban Bridge', 'Rameswaram', 'Adam\'s Bridge'],
  lm_ist_mirzapur: ['Jantar Mantar, Jaipur', 'Allahabad', 'Mirzapur'],
  lm_keibul: ['Loktak Lake', 'Keibul Lamjao National Park', 'Manipur'],
  lm_gir: ['Asiatic lion', 'Sasan Gir', 'Gir Forest'],
  lm_chilika: ['Chilika Lake', 'Odisha coast', 'Irrawaddy dolphin'],
  lm_keoladeo: ['Keoladeo National Park', 'Sarus crane', 'Bharatpur'],
  lm_hemis: ['Hemis Monastery', 'Snow leopard', 'Ladakh'],
  lm_narcondam: ['Andaman Islands', 'Volcanic island', 'Barren Island (Andaman Islands)'],
  lm_ellora: ['Kailasa temple, Ellora', 'Ellora Caves', 'Aurangabad, Maharashtra'],
  lm_moidams: ['Charaideo', 'Sivasagar', 'Ahom kingdom'],
  lm_sanchi: ['Sanchi Stupa', 'Great Stupa, Sanchi', 'Madhya Pradesh'],
  topic_hist_indus_vedic_2: ['Mohenjo-daro', 'Great Bath, Mohenjo-daro', 'Dholavira'],
  topic_hist_indus_vedic_4: ['Rigveda manuscript', 'Vedas', 'Sanskrit'],
  topic_hist_jain_buddha_maurya_2: ['Lion Capital of Ashoka', 'Sarnath', 'Pillars of Ashoka'],
  topic_hist_jain_buddha_maurya_3: ['Mahabodhi Temple', 'Sarnath Buddha', 'Bodh Gaya'],
  topic_hist_jain_buddha_maurya_4: ['Shravanabelagola', 'Dilwara Temples', 'Gommateshwara statue'],
  topic_hist_gupta_south_dynasties_1: ['Brihadisvara Temple, Thanjavur', 'Chola dynasty', 'Thanjavur'],
  topic_hist_gupta_south_dynasties_2: ['Ajanta Caves', 'Ajanta paintings', 'Maharashtra caves'],
  topic_hist_gupta_south_dynasties_3: ['Nalanda', 'Nalanda Mahavihara', 'Bihar'],
  topic_hist_delhi_mughal_1: ['Qutb Minar', 'Qutub Minar complex', 'Humayun\'s Tomb'],
  topic_hist_revolt_socio_1: ['Jhansi Fort', 'Red Fort Delhi', 'Residency, Lucknow'],
  topic_hist_revolt_socio_2: ['Raja Ram Mohan Roy', 'Brahmo Samaj', 'Victoria Memorial, Kolkata'],
  topic_hist_revolt_socio_3: ['Vivekananda Rock Memorial', 'Belur Math', 'Swami Vivekananda'],
  topic_hist_revolt_socio_4: ['Savitribai Phule', 'Pune', 'Social reformers of India'],
  topic_hist_national_movement_1: ['Raj Ghat', 'Sabarmati Ashram', 'Gandhi Smriti'],
  topic_hist_national_movement_3: ['Netaji Subhas Chandra Bose', 'Indian National Army', 'Victoria Memorial, Kolkata'],
  topic_pol_making_preamble_2: ['Statue of Equality (Ambedkar)', 'Chaitya Bhoomi', 'Constitution of India'],
  topic_pol_making_preamble_3: ['Constitution of India', 'Parliament of India', 'Supreme Court of India'],
  topic_pol_rights_dpsp_1: ['Supreme Court of India', 'Constitution of India', 'India'],
  topic_pol_rights_dpsp_2: ['Supreme Court of India', 'Sansad Bhavan', 'Parliament House, New Delhi'],
  topic_pol_union_exec_1: ['Rashtrapati Bhavan', 'Mughal Gardens', 'New Delhi'],
  topic_pol_union_exec_2: ['Rashtrapati Bhavan', 'India Gate', 'Secretariat Building, New Delhi'],
  topic_pol_union_exec_3: ['South Block, New Delhi', 'Sansad Bhavan', 'New Delhi'],
  topic_pol_parliament_state_2: ['Sansad Bhavan', 'Parliament of India', 'New Parliament House, New Delhi'],
  topic_pol_parliament_state_3: ['New Parliament House, New Delhi', 'Parliament of India', 'Vidhana Soudha'],
  topic_pol_panchayat_federal_1: ['Gram panchayat', 'Rural India', 'Rajasthan'],
  topic_pol_panchayat_federal_2: ['Languages of India', 'Indian rupee', 'Devanagari'],
  topic_geo_india_physiography_1: ['Himalayas', 'Mount Everest', 'Kangchenjunga'],
  topic_geo_india_physiography_2: ['Western Ghats', 'Nilgiri Mountains', 'Munnar'],
  topic_geo_india_physiography_3: ['Havelock Island', 'Radhanagar Beach', 'Andaman Islands'],
  topic_geo_india_physiography_4: ['Tropic of Cancer', 'Earth from space', 'Indian subcontinent'],
  topic_geo_rivers_lakes_1: ['Ganges', 'Varanasi ghats', 'Rishikesh'],
  topic_geo_rivers_lakes_2: ['Indus River', 'Leh', 'Ladakh'],
  topic_geo_rivers_lakes_3: ['Brahmaputra River', 'Assam', 'Majuli'],
  topic_geo_agri_minerals_transport_1: ['Agriculture in India', 'Punjab wheat', 'Rice paddy'],
  topic_geo_agri_minerals_transport_2: ['Chota Nagpur Plateau', 'Hundru Falls', 'Jharkhand'],
  topic_geo_agri_minerals_transport_3: ['Vande Bharat Express', 'Indian Railways', 'Kochi Water Metro'],
  topic_geo_world_geo_3: ['Strait of Gibraltar', 'Rock of Gibraltar', 'Mediterranean Sea'],
  topic_geo_world_geo_4: ['Sahara desert', 'Sand dunes Sahara', 'Atlas Mountains'],
  topic_bio_cell_genetics_2: ['Mitochondria', 'Cell biology', 'Fluorescence microscopy'],
  topic_bio_cell_genetics_4: ['DNA double helix', 'Genetics', 'Pea plant'],
  topic_bio_classification_botany_2: ['Photosynthesis', 'Chloroplast', 'Botanical illustration'],
  topic_bio_classification_botany_3: ['Botanical garden', 'Herbarium', 'Angiosperms'],
  topic_bio_digestive_nutrition_1: ['Human digestive system', 'Digestion', 'Stomach'],
  topic_bio_digestive_nutrition_3: ['Human liver', 'Anatomy', 'Digestive system'],
  topic_bio_circulatory_respiratory_3: ['Human lungs', 'Respiratory system', 'Lungs'],
  topic_bio_nervous_endocrine_excretory_2: ['Nephron', 'Kidney', 'Renal corpuscle'],
  topic_bio_nervous_endocrine_excretory_3: ['Endocrine system', 'Thyroid', 'Pituitary gland'],
  topic_bio_nervous_endocrine_excretory_4: ['Human skeleton', 'Skeleton', 'Skull and spine'],
  topic_bio_diseases_health_1: ['Malaria', 'Plasmodium falciparum', 'Anopheles'],
  topic_bio_diseases_health_3: ['Vaccine', 'Immunization', 'Microscope'],
  topic_bio_diseases_health_4: ['Microbiology', 'Bacteria', 'Laboratory'],
  topic_phy_units_mechanics_1: ['International System of Units', 'Measurement', 'Vernier scale'],
  topic_phy_units_mechanics_2: ["Newton's cradle", 'Isaac Newton', 'Classical mechanics'],
  topic_phy_units_mechanics_3: ['PSLV', 'Rocket launch', 'Orbital mechanics'],
  topic_phy_optics_sound_heat_1: ['Dispersive prism', 'Rainbow spectrum', 'Refraction'],
  topic_phy_optics_sound_heat_2: ['Optical fiber', 'Total internal reflection', 'Laser'],
  topic_phy_optics_sound_heat_3: ['Human eye', 'Iris human eye', 'Ophthalmology'],
  topic_phy_optics_sound_heat_4: ['Sound wave', 'Acoustic guitar', 'Tuning fork'],
  topic_phy_electricity_magnetism_2: ['Power transformer', 'Electrical substation', 'High voltage'],
  topic_phy_electricity_magnetism_3: ['Electric motor', 'Electromagnet', 'Wind turbine'],
  topic_chem_matter_atomic_1: ['Chemistry laboratory', 'Bohr model', 'Crystal lattice'],
  topic_chem_matter_atomic_2: ['Nuclear power plant', 'Atomic nucleus', 'Periodic table'],
  topic_chem_matter_atomic_3: ['Dry ice sublimation', 'Dry ice', 'States of matter'],
  topic_chem_matter_atomic_4: ['Corrosion', 'Electrochemical cell', 'Copper sulfate'],
  topic_chem_periodic_acids_metals_2: ['Litmus paper', 'pH indicator', 'Chemistry'],
  topic_chem_periodic_acids_metals_3: ['Bronze sculpture', 'Stainless steel', 'Metallurgy'],
  topic_chem_periodic_acids_metals_4: ['Sodium bicarbonate', 'Salt crystals', 'Sodium chloride'],
  topic_chem_organic_everyday_2: ['Petroleum refinery', 'Oil refinery', 'Natural gas flame'],
  topic_chem_organic_everyday_3: ['Plastic recycling', 'Polymer chemistry', 'Nylon'],
  topic_chem_organic_everyday_4: ['Liquefied petroleum gas', 'Gas stove flame', 'Oil refinery'],
  topic_eco_basics_gdp_planning_1: ['Mumbai skyline', 'Reserve Bank of India', 'Gross domestic product'],
  topic_eco_basics_gdp_planning_2: ['NITI Aayog', 'Sansad Bhavan', 'New Delhi'],
  topic_eco_basics_gdp_planning_3: ['Bhakra Dam', 'Bhilai Steel Plant', 'Hirakud Dam'],
  topic_eco_rbi_banking_budget_2: ['North Block New Delhi', 'Ministry of Finance India', 'Indian rupee'],
  topic_eco_rbi_banking_budget_3: ['Indian agriculture', 'Tea plantation India', 'Mumbai'],
  topic_eco_rbi_banking_budget_4: ['Bombay Stock Exchange', 'Dalal Street', 'Mumbai'],
  topic_comp_hardware_memory_os_1: ['Microprocessor', 'Computer CPU', 'Integrated circuit'],
  topic_comp_hardware_memory_os_2: ['RAM module', 'DDR4 SDRAM', 'Computer memory'],
  topic_comp_network_office_cyber_2: ['Server room', 'Network switch', 'Data center'],
  topic_comp_network_office_cyber_3: ['Cybersecurity', 'Padlock', 'Server rack'],
  topic_comp_network_office_cyber_4: ['Fiber optic cable', 'Internet', 'Data center'],
  topic_stat_dance_music_fest_1: ['Kathakali', 'Odissi', 'Indian classical dance'],
  topic_stat_dance_music_fest_2: ['Bharatanatyam', 'Bharatanatyam dancer', 'Natya Shastra'],
  topic_stat_dance_music_fest_3: ['Shehnai', 'Sitar', 'Tabla'],
  topic_stat_dance_music_fest_4: ['Hornbill Festival', 'Kohima', 'Nagaland'],
  topic_stat_awards_books_sports_1: ['Rashtrapati Bhavan', 'Ashoka Chakra', 'India'],
  topic_stat_awards_books_sports_2: ['Stockholm Concert Hall', 'Nobel Prize medal', 'Stockholm'],
  topic_stat_awards_books_sports_3: ['Santiniketan', 'Rabindranath Tagore', 'Visva-Bharati University'],
  topic_stat_awards_books_sports_4: ['Salt Lake Stadium', 'Eden Gardens', 'Cricket'],
  topic_stat_orgs_unesco_monuments_1: ['Headquarters of the United Nations', 'Palais des Nations', 'United Nations'],
  topic_stat_orgs_unesco_monuments_2: ['World Health Organization', 'Geneva', 'Medical laboratory'],
  topic_stat_days_first_misc_1: ['India Gate', 'Gateway of India', 'Marine Drive, Mumbai'],
  topic_stat_days_first_misc_2: ['Yoga practice', 'Surya Namaskar', 'Rishikesh'],
  topic_stat_days_first_misc_3: ['Tropical rainforest', 'Sundarbans', 'Renewable energy'],
  topic_ca_schemes_polity_econ_1: ['QR code payment', 'Digital payment', 'Smartphone payment'],
  topic_ca_appointments_awards_1: ['Rashtrapati Bhavan', 'Ashoka Hall', 'Order of India'],
  topic_ca_science_space_defence_2: ['Aditya-L1', 'ISRO PSLV', 'Solar corona NASA'],
  topic_ca_sports_events_1: ['2024 Summer Olympics', 'Eiffel Tower Olympics', 'Javelin throw'],
  topic_ca_sports_events_2: ['Chess board tournament', 'Chennai chess', 'Chess'],
  topic_ca_sports_events_3: ['Cricket World Cup', 'Wankhede Stadium', 'Narendra Modi Stadium'],
};

async function fetchWikiPageImage(query: string, lang: 'en' | 'hi'): Promise<string | null> {
  const host = lang === 'hi' ? 'hi.wikipedia.org' : 'en.wikipedia.org';
  const url = `https://${host}/w/api.php?action=query&titles=${encodeURIComponent(
    query
  )}&redirects=1&prop=pageimages&piprop=thumbnail|original&pithumbsize=1600&format=json`;
  const data = (await fetchJsonWithTimeout(url, 10000)) as {
    query?: {
      pages?: Record<
        string,
        {
          thumbnail?: { source?: string; width?: number; height?: number };
          original?: { source?: string; width?: number; height?: number };
        }
      >;
    };
  } | null;
  const pages = Object.values(data?.query?.pages || {});
  for (const p of pages) {
    const thumb = p.thumbnail;
    if (thumb?.source && isCleanRasterUrl(thumb.source)) {
      if (!thumb.width || thumb.width >= HARD_MIN_WIDTH) {
        return thumb.source;
      }
    }
    const orig = p.original;
    if (orig?.source && isCleanRasterUrl(orig.source)) {
      if (!orig.width || orig.width >= HARD_MIN_WIDTH) {
        return orig.source;
      }
    }
  }
  return null;
}

/**
 * Tier 2B: Direct Wikimedia Commons raster search (1600px JPEG/PNG/WebP thumbnails, strict HD filter)
 */
async function fetchCommonsSearchImage(query: string): Promise<string | null> {
  const cleanQ = query.replace(/[()]/g, ' ').trim();
  const url = `https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrnamespace=6&gsrsearch=${encodeURIComponent(
    cleanQ
  )}&gsrlimit=10&prop=imageinfo&iiprop=url|mime|size&iiurlwidth=1600&format=json`;
  const data = (await fetchJsonWithTimeout(url, 12000)) as {
    query?: {
      pages?: Record<
        string,
        {
          imageinfo?: {
            url?: string;
            thumburl?: string;
            mime?: string;
            width?: number;
            height?: number;
            thumbwidth?: number;
            thumbheight?: number;
          }[];
        }
      >;
    };
  } | null;

  const pages = Object.values(data?.query?.pages || {});
  const candidates: { url: string; width: number }[] = [];
  for (const p of pages) {
    const info = p.imageinfo?.[0];
    if (!info) continue;
    const mime = (info.mime || '').toLowerCase();
    if (mime !== 'image/jpeg' && mime !== 'image/png' && mime !== 'image/webp') continue;
    const pickedUrl = info.thumburl || info.url;
    if (!pickedUrl || !isCleanRasterUrl(pickedUrl)) continue;
    const w = info.thumbwidth || info.width || 0;
    const h = info.thumbheight || info.height || 0;
    if (w > 0 && (w < HARD_MIN_WIDTH || (h > 0 && h < HARD_MIN_HEIGHT))) continue;
    candidates.push({ url: pickedUrl, width: w });
  }
  candidates.sort((a, b) => b.width - a.width);
  const hd = candidates.find((c) => c.width >= PREFERRED_MIN_WIDTH) || candidates[0];
  return hd ? hd.url : null;
}

function pickBestRasterUrl(
  thumb?: { source?: string; width?: number; height?: number } | null,
  orig?: { source?: string; width?: number; height?: number } | null
): string | null {
  const list = [orig, thumb].filter((item): item is { source: string; width?: number; height?: number } =>
    Boolean(item?.source)
  );
  // Prefer >= 1200px wide & >= 600px tall first; allow up to 3500px originals or clean 1600px thumbs
  list.sort((a, b) => (b.width || 0) - (a.width || 0));
  for (const item of list) {
    if (!isCleanRasterUrl(item.source)) continue;
    if (item.width && item.width < HARD_MIN_WIDTH) continue;
    if (item.height && item.height < HARD_MIN_HEIGHT) continue;
    // Upscale Wikipedia /thumb/.../Npx- URLs to 1600px if requested < 1200px
    const upscaled = item.source.replace(/\/(\d+)px-([^/]+)$/, (_m, pxStr, rest) => {
      const px = Number(pxStr);
      return px < 1400 ? `/1600px-${rest}` : `/${pxStr}px-${rest}`;
    });
    return upscaled;
  }
  return null;
}

const SPACE_OR_EARTH_RE =
  /(solar system|planet|earth|moon|sun|astronomy|atmosphere|ocean|chandrayaan|aditya-l1|isro|mars|jupiter|saturn|eclipse|volcano|glacier|aurora|satellite|orbit|plate tectonics)/i;

/**
 * NASA Open Images API (100% public domain HD space/Earth/ISRO photography)
 */
async function fetchNasaHdImage(query: string): Promise<string | null> {
  const url = `https://images-api.nasa.gov/search?q=${encodeURIComponent(query)}&media_type=image`;
  const data = (await fetchJsonWithTimeout(url, 12000)) as {
    collection?: {
      items?: {
        href?: string;
        data?: { title?: string }[];
      }[];
    };
  } | null;
  const items = data?.collection?.items || [];
  for (const item of items.slice(0, 4)) {
    if (!item.href) continue;
    const assets = (await fetchJsonWithTimeout(item.href, 10000)) as string[] | null;
    if (!Array.isArray(assets)) continue;
    const preferred =
      assets.find((u) => /~large\.jpe?g$/i.test(u)) ||
      assets.find((u) => /~orig\.jpe?g$/i.test(u)) ||
      assets.find((u) => /~medium\.jpe?g$/i.test(u));
    if (preferred && isCleanRasterUrl(preferred)) {
      return preferred;
    }
  }
  return null;
}

async function fetchOptionalStockUrl(query: string): Promise<string | null> {
  const pexelsKey = process.env.PEXELS_API_KEY;
  if (pexelsKey) {
    try {
      const res = await fetch(
        `https://api.pexels.com/v1/search?query=${encodeURIComponent(query)}&per_page=1`,
        { headers: { Authorization: pexelsKey } }
      );
      if (res.ok) {
        const j = (await res.json()) as { photos?: { src?: { large2x?: string; large?: string } }[] };
        const src = j.photos?.[0]?.src?.large2x || j.photos?.[0]?.src?.large;
        if (src) return src;
      }
    } catch {
      // skip
    }
  }
  const unsplashKey = process.env.UNSPLASH_ACCESS_KEY;
  if (unsplashKey) {
    try {
      const res = await fetch(
        `https://api.unsplash.com/search/photos?query=${encodeURIComponent(query)}&per_page=1&client_id=${unsplashKey}`
      );
      if (res.ok) {
        const j = (await res.json()) as { results?: { urls?: { full?: string; regular?: string } }[] };
        const src = j.results?.[0]?.urls?.full || j.results?.[0]?.urls?.regular;
        if (src) return src;
      }
    } catch {
      // skip
    }
  }
  return null;
}

async function downloadImageToCache(imageUrl: string, visualId: string): Promise<string | null> {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 16000);
  try {
    const res = await fetch(imageUrl, {
      signal: ctrl.signal,
      headers: { 'User-Agent': USER_AGENT },
    });
    if (!res.ok) return null;
    const ct = (res.headers.get('content-type') || '').toLowerCase();
    if (!ct.startsWith('image/') || ct.includes('svg')) return null;

    let ext = 'jpg';
    if (ct.includes('webp')) ext = 'webp';
    else if (ct.includes('png')) ext = 'png';
    else if (ct.includes('jpeg') || ct.includes('jpg')) ext = 'jpg';

    const buf = Buffer.from(await res.arrayBuffer());
    if (buf.length < MIN_FILE_BYTES) return null;

    const dims = parseRasterDimensions(buf);
    if (!dims || dims.grayscale || dims.width < HARD_MIN_WIDTH || dims.height < HARD_MIN_HEIGHT) {
      return null;
    }

    const fileName = `${slugifyId(visualId)}.${ext}`;
    const absPath = path.join(VISUAL_CACHE_DIR, fileName);
    fs.writeFileSync(absPath, buf);
    return `/visual-cache/${fileName}`;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

let geminiClientSingleton: GoogleGenAI | null | undefined;
function getOptionalGemini(): GoogleGenAI | null {
  if (geminiClientSingleton !== undefined) return geminiClientSingleton;
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    geminiClientSingleton = null;
    return null;
  }
  geminiClientSingleton = new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
  return geminiClientSingleton;
}

async function generateGeminiVisualFallback(
  seed: SeedSpec,
  summaryText: string
): Promise<string | null> {
  const ai = getOptionalGemini();
  if (!ai) return null;
  try {
    const cleanSubject = seed.query.replace(/[^\x20-\x7E]/g, ' ').trim() || seed.titleHint;
    const contextNote = (summaryText || '').replace(/[^\x20-\x7E]/g, ' ').slice(0, 180);
    const prompt = `High-resolution crisp editorial educational photography or clean architectural/scientific illustration of "${cleanSubject}". ${contextNote}. Natural lighting, realistic textures, rich depth of field, centered balanced composition, museum/encyclopedia atlas grade, strictly zero embedded text, zero labels, zero watermarks.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.1-flash-lite-image',
      contents: { parts: [{ text: prompt }] },
      config: {
        imageConfig: {
          aspectRatio: '16:9',
        },
      },
    });

    for (const part of response.candidates?.[0]?.content?.parts ?? []) {
      if (part.inlineData?.data) {
        const mime = part.inlineData.mimeType ?? 'image/png';
        const ext = mime.includes('jpeg') || mime.includes('jpg') ? 'jpg' : mime.includes('webp') ? 'webp' : 'png';
        const buf = Buffer.from(part.inlineData.data, 'base64');
        if (buf.length >= MIN_FILE_BYTES) {
          const fileName = `${slugifyId(seed.visualId)}.${ext}`;
          const absPath = path.join(VISUAL_CACHE_DIR, fileName);
          fs.writeFileSync(absPath, buf);
          return `/visual-cache/${fileName}`;
        }
      }
    }
  } catch (err) {
    console.warn('Gemini image gen skip:', seed.visualId, err instanceof Error ? err.message : err);
  }
  return null;
}

async function main() {
  fs.mkdirSync(VISUAL_CACHE_DIR, { recursive: true });
  fs.mkdirSync(path.dirname(CATALOG_PATH), { recursive: true });

  const qPayload = JSON.parse(fs.readFileSync(QUESTIONS_PATH, 'utf-8')) as GkQuestionsPayload;

  let existingCatalog: VisualCatalogRecord[] = [];
  if (fs.existsSync(CATALOG_PATH)) {
    try {
      existingCatalog = JSON.parse(fs.readFileSync(CATALOG_PATH, 'utf-8')) as VisualCatalogRecord[];
    } catch {
      existingCatalog = [];
    }
  }

  // Purge stale low-res (<12KB / <800px), /book-assets/, and old Tier-4 Knowledge Plate files
  let purgedCount = 0;
  for (const rec of existingCatalog) {
    const isBookAsset = Boolean(rec.localAssetPath?.includes('/book-assets/'));
    const isOldPlate = Boolean(
      rec.attribution?.includes('Studio Raster Knowledge Plate') ||
        rec.attribution?.includes('Reference Book Plate')
    );
    if (rec.localAssetPath && !isBookAsset) {
      const diskPath = path.join(ROOT, 'public', rec.localAssetPath.replace(/^\/+/, ''));
      const check = isLocalCacheValidHD(diskPath);
      if (isOldPlate || !check.valid) {
        if (fs.existsSync(diskPath)) {
          try {
            fs.unlinkSync(diskPath);
          } catch {
            // ignore
          }
        }
        rec.localAssetPath = null;
        purgedCount++;
      }
    } else if (isBookAsset) {
      rec.localAssetPath = null;
      purgedCount++;
    }
  }
  if (purgedCount > 0) {
    console.log(`Purged ${purgedCount} stale/low-res/book-crop visual records before HD resync.`);
  }

  const existingById = new Map(existingCatalog.map((r) => [r.visualId, r]));

  const seeds: SeedSpec[] = [];
  const seenQuery = new Set<string>();

  const pushSeed = (s: SeedSpec) => {
    const qKey = s.query.trim().toLowerCase();
    if (!qKey || seenQuery.has(qKey)) return;
    seenQuery.add(qKey);
    seeds.push(s);
  };

  // 1. Flagship Atlas items
  for (const item of VISUAL_ATLAS_CATALOG) {
    pushSeed({
      visualId: item.id,
      query: item.wikiQuery,
      titleHint: item.titleEn,
      subjectId: item.subjectId,
      topicId: item.topicId,
      hotspots: item.facts.map((f) => ({ label: f.trigger, fact: f.detail })),
      keywords: item.pyqKeywords,
    });
    if (item.secondaryWikiQuery) {
      pushSeed({
        visualId: `${item.id}_secondary`,
        query: item.secondaryWikiQuery,
        titleHint: `${item.titleEn} (Reference)`,
        subjectId: item.subjectId,
        topicId: item.topicId,
        keywords: item.pyqKeywords,
      });
    }
  }

  // 2. Interactive Diagram Backdrop Plates
  const plateQueries: { id: string; query: string; title: string; topicId: string }[] = [
    { id: 'plate_heart', query: 'Human heart', title: 'Human Heart Anatomy', topicId: 'bio_circulatory_respiratory' },
    { id: 'plate_brain', query: 'Human brain', title: 'Human Brain Lobes & Structure', topicId: 'bio_nervous_endocrine_excretory' },
    { id: 'plate_cell', query: 'Eukaryotic cell', title: 'Eukaryotic Cell Organelles', topicId: 'bio_cell_genetics' },
    { id: 'plate_parliament', query: 'Parliament of India', title: 'Parliament of India', topicId: 'pol_parliament_state' },
    { id: 'plate_rights_matrix', query: 'Constitution of India', title: 'Constitution & Fundamental Rights', topicId: 'pol_rights_dpsp' },
    { id: 'plate_periodic_trends', query: 'Periodic table', title: 'Modern Periodic Table Trends', topicId: 'chem_periodic_acids_metals' },
    { id: 'plate_freedom_timeline', query: 'Indian independence movement', title: 'Indian Freedom Movement', topicId: 'hist_national_movement' },
  ];
  for (const p of plateQueries) {
    pushSeed({
      visualId: p.id,
      query: p.query,
      titleHint: p.title,
      topicId: p.topicId,
    });
  }

  // 3. Special Landmarks
  for (const lm of INDIA_SPECIAL_LANDMARKS) {
    pushSeed({
      visualId: lm.id,
      query: lm.wikiQuery,
      titleHint: lm.nameEn,
      subjectId: 'geography',
      hotspots: [{ label: lm.nameEn, fact: lm.detailHi }],
    });
  }

  // 4. All 42 Book Chapter Wiki Queries
  for (const topic of qPayload.topics) {
    for (let i = 0; i < (topic.wikiQueries || []).length; i++) {
      const q = topic.wikiQueries[i];
      pushSeed({
        visualId: `topic_${topic.id}_${i + 1}`,
        query: q,
        titleHint: `${topic.titleEn || topic.titleHi} · ${q}`,
        subjectId: topic.subjectId,
        topicId: topic.id,
      });
    }
  }

  const findLinkedPyqs = (seed: SeedSpec): string[] => {
    const kws = (seed.keywords || [seed.query]).map((k) => k.toLowerCase());
    const topicMatches = qPayload.questions.filter((q) => {
      if (seed.topicId && q.topicId !== seed.topicId) return false;
      const text = `${q.question} ${q.options.map((o) => o.text).join(' ')}`.toLowerCase();
      return kws.some((k) => text.includes(k));
    });
    const fallback = seed.topicId
      ? qPayload.questions.filter((q) => q.topicId === seed.topicId)
      : [];
    const chosen = topicMatches.length >= 3 ? topicMatches : [...topicMatches, ...fallback];
    return Array.from(new Set(chosen.slice(0, 8).map((q) => q.id)));
  };

  const results: VisualCatalogRecord[] = [];
  const CONCURRENCY = 3;
  let tier1Hits = 0;
  let wikiHdHits = 0;
  let nasaHits = 0;
  let geminiHits = 0;
  let unresolvedCount = 0;

  for (let i = 0; i < seeds.length; i += CONCURRENCY) {
    const batch = seeds.slice(i, i + CONCURRENCY);
    const batchOut = await Promise.all(
      batch.map(async (seed) => {
        const prev = existingById.get(seed.visualId);
        // Tier 1: Valid existing HD color local image (>= 12 KB and >= 1000x500)
        if (prev && prev.localAssetPath) {
          const prevDisk = path.join(ROOT, 'public', prev.localAssetPath.replace(/^\/+/, ''));
          const hdCheck = isLocalCacheValidHD(prevDisk);
          if (hdCheck.valid) {
            tier1Hits++;
            const hasDev = /[\u0900-\u097F]/.test(prev.title || '');
            return {
              ...prev,
              title: hasDev ? seed.query : prev.title,
              linkedPyqIds: findLinkedPyqs(seed),
            };
          }
        }

        const queriesToTry = Array.from(
          new Set([seed.query, ...(WIKI_ALIAS_QUERIES[seed.visualId] || [])])
        );
        let enData = await fetchWikiLangSummary(seed.query, 'en');
        let hiData = await fetchWikiLangSummary(seed.query, 'hi');

        let localAssetPath: string | null = null;
        let attribution = 'Wikipedia / Wikimedia Commons (CC BY-SA)';

        // Tier 2A: NASA Open Images API for Space / Earth / Solar / ISRO topics
        if (SPACE_OR_EARTH_RE.test(seed.query)) {
          const nasaUrl = await fetchNasaHdImage(seed.query);
          if (nasaUrl) {
            localAssetPath = await downloadImageToCache(nasaUrl, seed.visualId);
            if (localAssetPath) {
              attribution = 'NASA Open Image Library (Public Domain)';
              nasaHits++;
            }
          }
        }

        // Tier 2B: Wikipedia Summary / PageImages (1600px) across aliases
        if (!localAssetPath) {
          const rawCandidates = [
            pickBestRasterUrl(enData?.thumbnail, enData?.originalimage),
            pickBestRasterUrl(hiData?.thumbnail, hiData?.originalimage),
          ].filter((u): u is string => Boolean(u));

          for (const urlCand of rawCandidates) {
            localAssetPath = await downloadImageToCache(urlCand, seed.visualId);
            if (localAssetPath) {
              wikiHdHits++;
              break;
            }
          }
        }

        for (const qCandidate of queriesToTry) {
          if (localAssetPath) break;
          const pageImg =
            (await fetchWikiPageImage(qCandidate, 'en')) ||
            (await fetchWikiPageImage(qCandidate, 'hi'));
          if (pageImg) {
            localAssetPath = await downloadImageToCache(pageImg, seed.visualId);
            if (localAssetPath) {
              wikiHdHits++;
              break;
            }
          }
          if (qCandidate !== seed.query) {
            const altSummary = await fetchWikiLangSummary(qCandidate, 'en');
            const altImg = pickBestRasterUrl(altSummary?.thumbnail, altSummary?.originalimage);
            if (!enData?.extract && altSummary?.extract) enData = altSummary;
            if (altImg) {
              localAssetPath = await downloadImageToCache(altImg, seed.visualId);
              if (localAssetPath) {
                wikiHdHits++;
                break;
              }
            }
          }
        }

        // Tier 2C: Wikimedia Commons 1600px Search across aliases
        for (const qCandidate of queriesToTry) {
          if (localAssetPath) break;
          const commonsImg = await fetchCommonsSearchImage(qCandidate);
          if (commonsImg) {
            localAssetPath = await downloadImageToCache(commonsImg, seed.visualId);
            if (localAssetPath) {
              attribution = 'Wikimedia Commons (CC BY-SA)';
              wikiHdHits++;
              break;
            }
          }
        }

        // Tier 3A: Optional Stock APIs (if env keys configured)
        if (!localAssetPath) {
          const stockUrl = await fetchOptionalStockUrl(seed.query);
          if (stockUrl) {
            localAssetPath = await downloadImageToCache(stockUrl, seed.visualId);
            if (localAssetPath) {
              attribution = 'Curated HD Stock Photography';
              wikiHdHits++;
            }
          }
        }

        // Tier 3B: Gemini Image Generation Fallback (when GEMINI_API_KEY is configured)
        if (!localAssetPath) {
          localAssetPath = await generateGeminiVisualFallback(
            seed,
            enData?.extract || prev?.summaryEn || seed.titleHint
          );
          if (localAssetPath) {
            attribution = 'Studio AI Illustrated Visual Plate';
            geminiHits++;
          }
        }

        if (!localAssetPath) {
          unresolvedCount++;
        }

        return {
          visualId: seed.visualId,
          query: seed.query,
          title: enData?.title || seed.query || seed.titleHint,
          subjectId: seed.subjectId,
          topicId: seed.topicId,
          localAssetPath,
          sourceUrl:
            enData?.content_urls?.desktop?.page ||
            hiData?.content_urls?.desktop?.page ||
            prev?.sourceUrl ||
            null,
          attribution,
          summaryHi: hiData?.extract || prev?.summaryHi || '',
          summaryEn: enData?.extract || prev?.summaryEn || '',
          hotspots: seed.hotspots,
          linkedPyqIds: findLinkedPyqs(seed),
          updatedAt: new Date().toISOString(),
        };
      })
    );
    results.push(...batchOut);
    await sleep(200);
    if ((i + CONCURRENCY) % 20 === 0 || i + CONCURRENCY >= seeds.length) {
      process.stdout.write(`Synced ${Math.min(i + CONCURRENCY, seeds.length)} / ${seeds.length} visuals\n`);
    }
  }

  fs.writeFileSync(CATALOG_PATH, JSON.stringify(results, null, 2), 'utf-8');
  const cachedImages = results.filter((r) => Boolean(r.localAssetPath)).length;
  console.log(
    `Visual catalog written to ${CATALOG_PATH} (${results.length} entries, ${cachedImages}/${results.length} HD local images cached | Kept=${tier1Hits}, WikiHD=${wikiHdHits}, NASA=${nasaHits}, GeminiAI=${geminiHits}, Unresolved=${unresolvedCount}).`
  );
}

main().catch((err) => {
  console.error('syncVisualsToDb failed:', err);
  process.exit(1);
});
