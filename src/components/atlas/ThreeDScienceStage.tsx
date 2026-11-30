import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { RectAreaLightUniformsLib } from 'three/examples/jsm/lights/RectAreaLightUniformsLib.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import {
  Play,
  Pause,
  RotateCcw,
  Sparkles,
  ChevronDown,
  ChevronUp,
  Camera,
  HeartPulse,
  SlidersHorizontal,
} from 'lucide-react';
import type { Science3DSceneId } from '../../data/visualAtlasCatalog';

export interface ScienceInspectPart {
  id: string;
  labelHi: string;
  labelEn: string;
  subEn?: string;
  factHi: string;
  color: string;
}

type CameraPresetKey = 'overview' | 'closeup' | 'cross_section' | 'side';
type BohrElementKey = 'H' | 'C' | 'Na' | 'Cl';

interface Props {
  sceneId: Science3DSceneId;
  theme: 'light' | 'dark';
  onSelectPart?: (part: ScienceInspectPart) => void;
}

const BOHR_ELEMENTS: Record<
  BohrElementKey,
  { symbol: string; z: number; nameHi: string; nameEn: string; shells: number[] }
> = {
  H: { symbol: 'H', z: 1, nameHi: 'हाइड्रोजन (1)', nameEn: 'Hydrogen (1)', shells: [1] },
  C: { symbol: 'C', z: 6, nameHi: 'कार्बन (6)', nameEn: 'Carbon (6)', shells: [2, 4] },
  Na: { symbol: 'Na', z: 11, nameHi: 'सोडियम (11)', nameEn: 'Sodium (11)', shells: [2, 8, 1] },
  Cl: { symbol: 'Cl', z: 17, nameHi: 'क्लोरीन (17)', nameEn: 'Chlorine (17)', shells: [2, 8, 7] },
};

const SCENE_LABELS: Record<Science3DSceneId, { titleHi: string; titleEn: string; parts: ScienceInspectPart[] }> = {
  solar_system: {
    titleHi: '3D सौरमंडल व केप्लर कक्षीय मॉडल',
    titleEn: '3D Solar System & Planetary Orbits',
    parts: [
      { id: 'sun', labelHi: 'सूर्य (Sun)', labelEn: 'Sun (G2V Star)', factHi: 'नाभिकीय संलयन (H → He); पृथ्वी से 15 करोड़ km (1 AU); प्रकाश 8 min 20 sec में।', color: '#F59E0B' },
      { id: 'mercury', labelHi: 'बुध (Mercury)', labelEn: 'Mercury (88 Days)', factHi: 'सबसे छोटा व सूर्य के सबसे निकट; कोई उपग्रह नहीं; 88 दिन में परिक्रमा।', color: '#94A3B8' },
      { id: 'venus', labelHi: 'शुक्र (Venus)', labelEn: 'Venus (Hottest Planet)', factHi: 'सबसे गर्म ग्रह (96% CO₂), भोर/साँझ का तारा, पृथ्वी की जुड़वाँ बहन, घड़ी की दिशा घूर्णन।', color: '#FBBF24' },
      { id: 'earth', labelHi: 'पृथ्वी (Earth)', labelEn: 'Earth (Blue Planet)', factHi: 'एकमात्र ज्ञात जीवन, 23.5° अक्षीय झुकाव, 1 उपग्रह (चंद्रमा)।', color: '#38BDF8' },
      { id: 'mars', labelHi: 'मंगल (Mars)', labelEn: 'Mars (Red Planet)', factHi: 'आयरन ऑक्साइड से लाल; 2 उपग्रह फोबोस व डीमोस; ओलंपस मॉन्स पर्वत।', color: '#EF4444' },
      { id: 'jupiter', labelHi: 'बृहस्पति (Jupiter)', labelEn: 'Jupiter (Largest)', factHi: 'सबसे बड़ा ग्रह; सबसे तेज घूर्णन (~10 hr); गैनीमेड (सबसे बड़ा उपग्रह)।', color: '#FB923C' },
      { id: 'saturn', labelHi: 'शनि (Saturn)', labelEn: 'Saturn (Ringed Giant)', factHi: '7 चमकीले वलय; जल से कम घनत्व; टाइटन प्रमुख उपग्रह।', color: '#EAB308' },
      { id: 'uranus', labelHi: 'अरुण व वरुण', labelEn: 'Uranus & Neptune (Ice Giants)', factHi: 'अरुण लेटा हुआ ग्रह (98° झुकाव, मीथेन से हरा); वरुण सबसे ठंडा व दूरतम (165 yr)।', color: '#22D3EE' },
    ],
  },
  earth_interior: {
    titleHi: '3D पृथ्वी आंतरिक कटअवे (Crust → Mantle → Core)',
    titleEn: '3D Earth Interior Cutaway (Crust · Mantle · Core)',
    parts: [
      { id: 'crust', labelHi: 'भूपर्पटी (Crust · SIAL)', labelEn: 'Crust (0–35 km · SIAL)', factHi: 'सिलिका + एल्यूमीनियम; मोहो असंबद्धता द्वारा मेंटल से अलग।', color: '#3B82F6' },
      { id: 'mantle', labelHi: 'मेंटल (Mantle · SIMA)', labelEn: 'Mantle (35–2900 km · SIMA)', factHi: 'पृथ्वी का ~83% आयतन; एस्थेनोस्फीयर मैग्मा; गुटेनबर्ग असंबद्धता से कोर अलग।', color: '#EA580C' },
      { id: 'outer_core', labelHi: 'बाह्य कोर (Liquid Core)', labelEn: 'Outer Core (Liquid Fe-Ni)', factHi: 'तरल लोहा-निकल; S-भूकंप तरंगें यहाँ से नहीं गुजरतीं; चुंबकीय क्षेत्र जनक।', color: '#F59E0B' },
      { id: 'inner_core', labelHi: 'आंतरिक कोर (Solid NIFE)', labelEn: 'Inner Core (Solid NIFE)', factHi: 'अत्यधिक दाब के कारण ठोस Ni-Fe (~5500°C); लेहमैन सीमा।', color: '#FEF08A' },
    ],
  },
  atmosphere: {
    titleHi: '3D वायुमंडल की 5 परतें (ऊँचाई व कार्य)',
    titleEn: '3D Atmospheric Layers Stack (0–640+ km)',
    parts: [
      { id: 'tropo', labelHi: 'क्षोभमंडल (0–18 km)', labelEn: 'Troposphere (0–18 km)', factHi: 'सभी मौसम घटनाएँ (वर्षा, बादल); ऊँचाई पर तापमान घटता है (-6.5°C/km)।', color: '#38BDF8' },
      { id: 'strato', labelHi: 'समताप मंडल (18–50 km)', labelEn: 'Stratosphere & Ozone (18–50 km)', factHi: 'ओज़ोन परत (UV रक्षा, 16 Sep दिवस) + जेट विमान उड़ान।', color: '#10B981' },
      { id: 'meso', labelHi: 'मध्यमंडल (50–80 km)', labelEn: 'Mesosphere (50–80 km)', factHi: 'सबसे ठंडी परत (-90°C); उल्कापिंड (Meteors) यहाँ जलकर नष्ट होते हैं।', color: '#6366F1' },
      { id: 'thermo', labelHi: 'आयनमंडल (80–640 km)', labelEn: 'Ionosphere (80–640 km)', factHi: 'रेडियो संचार तरंग परावर्तन + ध्रुवीय ज्योति (Aurora)।', color: '#EC4899' },
      { id: 'exo', labelHi: 'बहिर्मंडल (>640 km)', labelEn: 'Exosphere (>640 km)', factHi: 'अति विरल हाइड्रोजन व हीलियम; भू-स्थिर (36,000 km) उपग्रह कक्ष।', color: '#A78BFA' },
    ],
  },
  bohr_atom: {
    titleHi: '3D बोहर परमाणु कक्ष व इलेक्ट्रॉन विन्यास',
    titleEn: '3D Bohr Atomic Shells & Electron Model',
    parts: [
      { id: 'nucleus', labelHi: 'नाभिक (Nucleus: p⁺ + n⁰)', labelEn: 'Nucleus (p⁺ + n⁰ · Rutherford 1911)', factHi: 'धनावेशित प्रोटॉन + उदासीन न्यूट्रॉन (द्रव्यमान संख्या A = p + n); त्रिज्या ~10⁻¹⁵ m।', color: '#EF4444' },
      { id: 'k_shell', labelHi: 'K-कक्ष (n=1, Max 2e⁻)', labelEn: 'K-Shell (n=1 · 2n² = 2)', factHi: 'नाभिक के सबसे निकटतम व न्यूनतम ऊर्जा वाला कक्ष।', color: '#38BDF8' },
      { id: 'l_shell', labelHi: 'L-कक्ष (n=2, Max 8e⁻)', labelEn: 'L-Shell (n=2 · 2n² = 8)', factHi: 'अष्टक नियम (Octet Rule): स्थिरता हेतु बाह्य कक्ष में 8 इलेक्ट्रॉन।', color: '#22D3EE' },
      { id: 'm_shell', labelHi: 'M-कक्ष (संयोजकता कक्ष)', labelEn: 'M-Shell (Valence Shell)', factHi: 'बाह्यतम कक्ष के इलेक्ट्रॉन रासायनिक बंध व आवर्त सारणी वर्ग तय करते हैं।', color: '#F59E0B' },
    ],
  },
  optics_bench: {
    titleHi: '3D प्रकाशिकी बेंच: प्रिज्म VIBGYOR व लेंस अपवर्तन',
    titleEn: '3D Optics Bench: Prism Dispersion & Lens Ray Tracing',
    parts: [
      { id: 'white_ray', labelHi: 'श्वेत प्रकाश आपतित किरण', labelEn: 'Incident White Beam', factHi: '7 रंगों का मिश्रण (सर आइजैक न्यूटन 1666 प्रयोग)।', color: '#E2E8F0' },
      { id: 'prism', labelHi: 'काँच का प्रिज्म (n ≈ 1.52)', labelEn: 'Glass Dispersion Prism (n ≈ 1.52)', factHi: 'विभिन्न तरंगदैर्घ्यों के भिन्न अपवर्तनांक से वर्ण-विक्षेपण।', color: '#38BDF8' },
      { id: 'red_ray', labelHi: 'लाल किरण (न्यूनतम विचलन)', labelEn: 'Red Ray (Min Deviation · 700 nm)', factHi: 'सर्वाधिक तरंगदैर्घ्य, सबसे कम मुड़ाव — इसलिए खतरे के सिग्नल लाल।', color: '#EF4444' },
      { id: 'violet_ray', labelHi: 'बैंगनी किरण (अधिकतम विचलन)', labelEn: 'Violet Ray (Max Deviation · 400 nm)', factHi: 'सबसे कम तरंगदैर्घ्य, सर्वाधिक विचलन व प्रकीर्णन।', color: '#8B5CF6' },
      { id: 'convex_lens', labelHi: 'उत्तल बनाम अवतल लेंस', labelEn: 'Convex vs Concave Lens (P = 1/f)', factHi: 'उत्तल (अभिसारी): दूर दृष्टि (Hypermetropia) | अवतल (अपसारी): निकट दृष्टि (Myopia)।', color: '#10B981' },
    ],
  },
  dna_helix: {
    titleHi: '3D DNA डबल हेलिक्स (वाटसन–क्रिक 1953)',
    titleEn: '3D DNA Double Helix (Watson–Crick 1953)',
    parts: [
      { id: 'backbone', labelHi: 'शर्करा–फॉस्फेट रीढ़', labelEn: 'Sugar-Phosphate Backbone', factHi: 'प्रतिसमानांतर (5′→3′ व 3′→5′) दो कुंडलियाँ; पिच लंबाई 3.4 nm (10 क्षार युग्म)।', color: '#38BDF8' },
      { id: 'at_pair', labelHi: 'A = T क्षार युग्म (2 H-बॉन्ड)', labelEn: 'A = T Base Pair (2 H-Bonds)', factHi: 'एडेनिन (प्यूरीन) हमेशा थाइमिन (पिरीमिडीन) से 2 हाइड्रोजन बॉन्ड द्वारा जुड़ता है।', color: '#F59E0B' },
      { id: 'gc_pair', labelHi: 'G ≡ C क्षार युग्म (3 H-बॉन्ड)', labelEn: 'G ≡ C Base Pair (3 H-Bonds)', factHi: 'ग्वानिन व साइटोसिन 3 हाइड्रोजन बॉन्ड से जुड़ते हैं; RNA में T की जगह यूरैसिल (U)।', color: '#10B981' },
    ],
  },
  carbon_allotropes: {
    titleHi: '3D कार्बन अपरूप: हीरा (sp³) · ग्रेफाइट (sp²) · फुलरीन (C₆₀)',
    titleEn: '3D Carbon Allotropes: Diamond · Graphite · Fullerene C₆₀',
    parts: [
      { id: 'diamond', labelHi: 'हीरा (चतुष्फलकीय sp³)', labelEn: 'Diamond (Tetrahedral sp³ · Hardest)', factHi: 'प्रत्येक कार्बन 4 अन्य से जुड़ा; कठोरतम प्राकृतिक पदार्थ; n=2.42 से चमक।', color: '#67E8F9' },
      { id: 'graphite', labelHi: 'ग्रेफाइट (षट्कोणीय परतें sp²)', labelEn: 'Graphite (Hexagonal sp² · Conductor)', factHi: 'दुर्बल वैन डर वाल्स बल से परतें फिसलती हैं; 1 मुक्त इलेक्ट्रॉन से विद्युत सुचालक।', color: '#94A3B8' },
      { id: 'fullerene', labelHi: 'फुलरीन C₆₀ (बकीबॉल)', labelEn: 'Buckminsterfullerene C₆₀', factHi: '60 कार्बन फुटबॉल संरचना (1985 स्मॉली/क्रोटो); नैनो-तकनीक में उपयोग।', color: '#F59E0B' },
    ],
  },
  human_heart: {
    titleHi: '3D धड़कता मानव हृदय (4 कक्ष) व दोहरा रक्त परिसंचरण',
    titleEn: '3D Beating Human Heart & Double Circulation',
    parts: [
      { id: 'right_atrium', labelHi: 'दायाँ अलिंद (Right Atrium)', labelEn: 'Right Atrium (Deoxygenated In)', factHi: 'महाशिरा (Vena Cava) से अशुद्ध रक्त प्राप्त करता है; यहीं प्राकृतिक पेसमेकर **SA Node** होता है।', color: '#3B82F6' },
      { id: 'right_ventricle', labelHi: 'दायाँ निलय (Right Ventricle)', labelEn: 'Right Ventricle (To Lungs)', factHi: '**फुफ्फुसीय धमनी (Pulmonary Artery)** द्वारा अशुद्ध रक्त फेफड़ों में भेजता है (एकमात्र धमनी जिसमें अशुद्ध रक्त!)।', color: '#60A5FA' },
      { id: 'left_atrium', labelHi: 'बायाँ अलिंद (Left Atrium)', labelEn: 'Left Atrium (Oxygenated In)', factHi: '**फुफ्फुसीय शिरा (Pulmonary Vein)** द्वारा फेफड़ों से शुद्ध ऑक्सीजनयुक्त रक्त लाती है (एकमात्र शिरा जिसमें शुद्ध रक्त!)।', color: '#F43F5E' },
      { id: 'left_ventricle', labelHi: 'बायाँ निलय (Left Ventricle)', labelEn: 'Left Ventricle (Thickest Wall)', factHi: 'हृदय का सबसे मोटा व मजबूत कक्ष; **महाधमनी (Aorta)** द्वारा पूरे शरीर में शुद्ध रक्त पंप करता है।', color: '#DC2626' },
      { id: 'aorta', labelHi: 'महाधमनी (Aorta Arch)', labelEn: 'Aorta Arch (120/80 mmHg)', factHi: 'शरीर की सबसे बड़ी धमनी; सामान्य रक्तचाप **120/80 mmHg** (**स्फिग्मोमैनोमीटर** से मापन)।', color: '#FB7185' },
      { id: 'sa_node', labelHi: 'SA नोड (Pacemaker)', labelEn: 'SA Node (Pacemaker · 72 BPM)', factHi: 'दाएँ अलिंद में स्थित विद्युत आवेग केंद्र जो हृदय की धड़कन (सामान्य ~72 बार/मिनट) नियंत्रित करता है।', color: '#FBBF24' },
    ],
  },
};

function makePlanetTexture(
  kind: 'sun' | 'jupiter' | 'earth' | 'mars'
): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 128;
  const ctx = c.getContext('2d')!;
  if (kind === 'sun') {
    const g = ctx.createLinearGradient(0, 0, 256, 128);
    g.addColorStop(0, '#f59e0b');
    g.addColorStop(0.5, '#fde047');
    g.addColorStop(1, '#ea580c');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 128);
    ctx.fillStyle = 'rgba(255,255,255,0.22)';
    for (let i = 0; i < 40; i++) {
      ctx.beginPath();
      ctx.arc((i * 47) % 256, (i * 29) % 128, 4 + (i % 7), 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (kind === 'jupiter') {
    const bands = ['#d97706', '#fde68a', '#b45309', '#f59e0b', '#fef3c7', '#c2410c'];
    bands.forEach((col, i) => {
      ctx.fillStyle = col;
      ctx.fillRect(0, (i * 128) / bands.length, 256, 128 / bands.length + 1);
    });
    ctx.fillStyle = '#dc2626';
    ctx.beginPath();
    ctx.ellipse(165, 80, 22, 11, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (kind === 'earth') {
    ctx.fillStyle = '#0369a1';
    ctx.fillRect(0, 0, 256, 128);
    ctx.fillStyle = '#15803d';
    ctx.beginPath();
    ctx.ellipse(70, 56, 36, 22, 0.3, 0, Math.PI * 2);
    ctx.ellipse(172, 48, 44, 24, -0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.fillRect(0, 0, 256, 10);
    ctx.fillRect(0, 118, 256, 10);
  } else {
    ctx.fillStyle = '#b91c1c';
    ctx.fillRect(0, 0, 256, 128);
    ctx.fillStyle = '#ea580c';
    ctx.fillRect(0, 32, 256, 24);
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(0, 0, 256, 9);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export const ThreeDScienceStage: React.FC<Props> = ({ sceneId, theme, onSelectPart }) => {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const [paused, setPaused] = useState(false);
  const [dockOpen, setDockOpen] = useState(true);
  const [selectedPart, setSelectedPart] = useState<ScienceInspectPart | null>(
    () => SCENE_LABELS[sceneId].parts[0] || null
  );

  // Interactive Scene-Specific Sliders & Switchers
  const [heartBpm, setHeartBpm] = useState(72);
  const [explodeLevel, setExplodeLevel] = useState(0.18);
  const [incidentDeg, setIncidentDeg] = useState(10);
  const [focalLen, setFocalLen] = useState(2.1);
  const [bohrElement, setBohrElement] = useState<BohrElementKey>('C');
  const [orbitalSpeed, setOrbitalSpeed] = useState(1.0);
  const [followPlanetId, setFollowPlanetId] = useState<string | null>(null);

  const pausedRef = useRef(paused);
  const themeRef = useRef(theme);
  const onSelectRef = useRef(onSelectPart);
  const heartBpmRef = useRef(heartBpm);
  const explodeRef = useRef(explodeLevel);
  const incidentDegRef = useRef(incidentDeg);
  const focalLenRef = useRef(focalLen);
  const bohrElRef = useRef(bohrElement);
  const orbitalSpeedRef = useRef(orbitalSpeed);
  const followPlanetRef = useRef<string | null>(followPlanetId);

  const rebuildBohrFnRef = useRef<((key: BohrElementKey) => void) | null>(null);
  const applyCamPresetRef = useRef<((preset: CameraPresetKey) => void) | null>(null);

  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);
  useEffect(() => {
    themeRef.current = theme;
  }, [theme]);
  useEffect(() => {
    onSelectRef.current = onSelectPart;
  }, [onSelectPart]);
  useEffect(() => {
    heartBpmRef.current = heartBpm;
  }, [heartBpm]);
  useEffect(() => {
    explodeRef.current = explodeLevel;
  }, [explodeLevel]);
  useEffect(() => {
    incidentDegRef.current = incidentDeg;
  }, [incidentDeg]);
  useEffect(() => {
    focalLenRef.current = focalLen;
  }, [focalLen]);
  useEffect(() => {
    orbitalSpeedRef.current = orbitalSpeed;
  }, [orbitalSpeed]);
  useEffect(() => {
    followPlanetRef.current = followPlanetId;
  }, [followPlanetId]);
  useEffect(() => {
    bohrElRef.current = bohrElement;
    rebuildBohrFnRef.current?.(bohrElement);
  }, [bohrElement]);

  useEffect(() => {
    setSelectedPart(SCENE_LABELS[sceneId].parts[0] || null);
    setFollowPlanetId(null);
  }, [sceneId]);

  const meta = useMemo(() => SCENE_LABELS[sceneId], [sceneId]);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    // Software WebGL guard + immediate probe cleanup
    const probeCanvas = document.createElement('canvas');
    const probeGl = probeCanvas.getContext('webgl2') || probeCanvas.getContext('webgl');
    let isSoftwareGl = false;
    if (probeGl) {
      const dbg = probeGl.getExtension('WEBGL_debug_renderer_info');
      const rStr = dbg
        ? String(probeGl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) || '')
        : String(probeGl.getParameter(probeGl.RENDERER) || '');
      isSoftwareGl = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(rStr);
      probeGl.getExtension('WEBGL_lose_context')?.loseContext();
    }

    const width = Math.max(host.clientWidth, 320);
    const height = Math.max(host.clientHeight, 340);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmrem.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    scene.environmentIntensity = 0.65;
    roomEnv.dispose();
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(44, width / height, 0.1, 120);
    camera.position.set(0, 2.8, 7.2);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.minDistance = 2.0;
    controls.maxDistance = 18;

    // 3-Point Studio Lighting + RectAreaLight on GPU
    const amb = new THREE.AmbientLight(0xffffff, 0.45);
    const keyLight = new THREE.DirectionalLight(0xfff7ed, 1.8);
    keyLight.position.set(5, 7.5, 5);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.camera.near = 1;
      keyLight.shadow.camera.far = 22;
      keyLight.shadow.bias = -0.0005;
    }
    const rimLight = new THREE.DirectionalLight(0x38bdf8, 0.85);
    rimLight.position.set(-5, 3.5, -5);
    scene.add(amb, keyLight, rimLight);

    if (!isSoftwareGl) {
      RectAreaLightUniformsLib.init();
      const areaLight = new THREE.RectAreaLight(0xe0f2fe, 2.2, 6, 3);
      areaLight.position.set(0, 5.2, 2.5);
      areaLight.lookAt(0, 0, 0);
      scene.add(areaLight);
    }

    // Conditional Post-Processing
    let composer: EffectComposer | null = null;
    let bloomPass: UnrealBloomPass | null = null;
    if (!isSoftwareGl) {
      composer = new EffectComposer(renderer);
      composer.addPass(new RenderPass(scene, camera));
      bloomPass = new UnrealBloomPass(new THREE.Vector2(width, height), 0.34, 0.5, 0.84);
      composer.addPass(bloomPass);
      composer.addPass(new OutputPass());
    }

    const rootGroup = new THREE.Group();
    scene.add(rootGroup);

    // Metallic Studio Turntable Pedestal for non-solar lab models
    if (sceneId !== 'solar_system') {
      const baseMesh = new THREE.Mesh(
        new THREE.CylinderGeometry(3.15, 3.45, 0.22, 48),
        new THREE.MeshStandardMaterial({
          color: 0x0f172a,
          metalness: 0.72,
          roughness: 0.28,
        })
      );
      baseMesh.position.y = -2.35;
      baseMesh.receiveShadow = !isSoftwareGl;
      scene.add(baseMesh);

      const glowRing = new THREE.Mesh(
        new THREE.TorusGeometry(3.16, 0.02, 10, 64),
        new THREE.MeshStandardMaterial({
          color: 0x38bdf8,
          emissive: 0x0ea5e9,
          emissiveIntensity: 1.1,
        })
      );
      glowRing.rotation.x = Math.PI / 2;
      glowRing.position.y = -2.24;
      scene.add(glowRing);
    }

    const loadedTextures: THREE.Texture[] = [];
    const clickableMeshes: THREE.Object3D[] = [];
    const registerPart = (obj: THREE.Object3D, partId: string) => {
      const part = SCENE_LABELS[sceneId].parts.find((p) => p.id === partId);
      if (part) {
        obj.userData = { part };
        clickableMeshes.push(obj);
      }
    };

    const updaters: ((t: number, dt: number) => void)[] = [];
    const baseCamPos = new THREE.Vector3(0, 2.8, 7.2);
    const camGoalPos = new THREE.Vector3(0, 2.8, 7.2);
    const camGoalTarget = new THREE.Vector3(0, 0, 0);
    let camFlyActive = false;

    const planetMeshMap: Record<string, THREE.Mesh> = {};

    if (sceneId === 'solar_system') {
      baseCamPos.set(0, 5.4, 11.0);
      camera.position.copy(baseCamPos);

      const sunTex = makePlanetTexture('sun');
      const earthTex = makePlanetTexture('earth');
      const jupTex = makePlanetTexture('jupiter');
      const marsTex = makePlanetTexture('mars');
      loadedTextures.push(sunTex, earthTex, jupTex, marsTex);

      const sun = new THREE.Mesh(
        new THREE.SphereGeometry(0.95, 36, 36),
        new THREE.MeshStandardMaterial({
          map: sunTex,
          emissive: 0xf59e0b,
          emissiveMap: sunTex,
          emissiveIntensity: 1.55,
          roughness: 0.4,
        })
      );
      registerPart(sun, 'sun');
      planetMeshMap.sun = sun;
      rootGroup.add(sun);

      const sunLight = new THREE.PointLight(0xffd580, 6, 30);
      rootGroup.add(sunLight);

      const planets: {
        id: string;
        r: number;
        size: number;
        color: number;
        speed: number;
        tex?: THREE.Texture;
        rings?: boolean;
      }[] = [
        { id: 'mercury', r: 1.55, size: 0.14, color: 0x94a3b8, speed: 1.8 },
        { id: 'venus', r: 2.1, size: 0.22, color: 0xfbbf24, speed: 1.3 },
        { id: 'earth', r: 2.75, size: 0.26, color: 0xffffff, speed: 1.0, tex: earthTex },
        { id: 'mars', r: 3.4, size: 0.19, color: 0xffffff, speed: 0.78, tex: marsTex },
        { id: 'jupiter', r: 4.55, size: 0.49, color: 0xffffff, speed: 0.42, tex: jupTex },
        { id: 'saturn', r: 5.75, size: 0.39, color: 0xeab308, speed: 0.3, rings: true },
        { id: 'uranus', r: 6.75, size: 0.28, color: 0x22d3ee, speed: 0.2 },
      ];

      let orbitalClock = 0;
      planets.forEach((p, idx) => {
        const orbitPts: THREE.Vector3[] = [];
        for (let a = 0; a <= 72; a++) {
          const ang = (a / 72) * Math.PI * 2;
          orbitPts.push(new THREE.Vector3(Math.cos(ang) * p.r, 0, Math.sin(ang) * p.r));
        }
        rootGroup.add(
          new THREE.Line(
            new THREE.BufferGeometry().setFromPoints(orbitPts),
            new THREE.LineBasicMaterial({ color: 0x64748b, transparent: true, opacity: 0.45 })
          )
        );

        const pivot = new THREE.Group();
        const mesh = new THREE.Mesh(
          new THREE.SphereGeometry(p.size, 28, 28),
          new THREE.MeshStandardMaterial({
            color: p.color,
            map: p.tex || null,
            roughness: 0.48,
            metalness: 0.08,
          })
        );
        mesh.position.x = p.r;
        registerPart(mesh, p.id);
        planetMeshMap[p.id] = mesh;
        pivot.add(mesh);

        if (p.rings) {
          const ring = new THREE.Mesh(
            new THREE.RingGeometry(p.size * 1.32, p.size * 2.25, 48),
            new THREE.MeshStandardMaterial({
              color: 0xfde68a,
              side: THREE.DoubleSide,
              transparent: true,
              opacity: 0.78,
              roughness: 0.5,
            })
          );
          ring.rotation.x = Math.PI / 2.35;
          ring.position.copy(mesh.position);
          pivot.add(ring);
        }

        rootGroup.add(pivot);
        updaters.push((_t, dt) => {
          if (idx === 0) orbitalClock += dt * orbitalSpeedRef.current;
          pivot.rotation.y = orbitalClock * p.speed + idx * 1.1;
          mesh.rotation.y += dt * 0.6;
        });
      });

      const astVerts: number[] = [];
      for (let i = 0; i < 280; i++) {
        const ang = Math.random() * Math.PI * 2;
        const rad = 3.78 + Math.random() * 0.42;
        astVerts.push(Math.cos(ang) * rad, (Math.random() - 0.5) * 0.14, Math.sin(ang) * rad);
      }
      const astG = new THREE.BufferGeometry();
      astG.setAttribute('position', new THREE.Float32BufferAttribute(astVerts, 3));
      rootGroup.add(new THREE.Points(astG, new THREE.PointsMaterial({ color: 0x94a3b8, size: 0.05 })));
    } else if (sceneId === 'earth_interior') {
      baseCamPos.set(2.8, 2.2, 4.8);
      camera.position.copy(baseCamPos);
      const layers: {
        id: string;
        radius: number;
        color: number;
        emissive: number;
        emissiveIntensity: number;
        phiLen: number;
        explodeScale: number;
      }[] = [
        { id: 'crust', radius: 1.9, color: 0x2563eb, emissive: 0x091a3e, emissiveIntensity: 0.25, phiLen: Math.PI * 1.42, explodeScale: 1.05 },
        { id: 'mantle', radius: 1.56, color: 0xea580c, emissive: 0x7c2d12, emissiveIntensity: 0.5, phiLen: Math.PI * 1.6, explodeScale: 0.65 },
        { id: 'outer_core', radius: 0.96, color: 0xf59e0b, emissive: 0xd97706, emissiveIntensity: 1.1, phiLen: Math.PI * 1.78, explodeScale: 0.3 },
        { id: 'inner_core', radius: 0.52, color: 0xfef08a, emissive: 0xfbbf24, emissiveIntensity: 1.55, phiLen: Math.PI * 2, explodeScale: 0.0 },
      ];
      const layerMeshes: { mesh: THREE.Mesh; explodeScale: number }[] = [];
      layers.forEach((l) => {
        const m = new THREE.Mesh(
          new THREE.SphereGeometry(l.radius, 44, 34, 0, l.phiLen, 0, Math.PI),
          new THREE.MeshStandardMaterial({
            color: l.color,
            emissive: l.emissive,
            emissiveIntensity: l.emissiveIntensity,
            roughness: 0.35,
            metalness: 0.15,
            side: THREE.DoubleSide,
          })
        );
        m.castShadow = !isSoftwareGl;
        registerPart(m, l.id);
        rootGroup.add(m);
        layerMeshes.push({ mesh: m, explodeScale: l.explodeScale });
      });
      updaters.push((t) => {
        rootGroup.rotation.y = t * 0.24;
        const ex = explodeRef.current;
        for (const lm of layerMeshes) {
          lm.mesh.position.set(
            ex * lm.explodeScale * 0.6,
            ex * lm.explodeScale * 0.22,
            ex * lm.explodeScale * 0.5
          );
        }
      });
    } else if (sceneId === 'atmosphere') {
      baseCamPos.set(0, 2.4, 6.4);
      camera.position.copy(baseCamPos);
      const earthBase = new THREE.Mesh(
        new THREE.SphereGeometry(1.15, 36, 36),
        new THREE.MeshStandardMaterial({
          map: makePlanetTexture('earth'),
          roughness: 0.52,
        })
      );
      loadedTextures.push(earthBase.material.map!);
      rootGroup.add(earthBase);

      const shells = [
        { id: 'tropo', r: 1.4, color: 0x38bdf8, op: 0.38 },
        { id: 'strato', r: 1.72, color: 0x10b981, op: 0.32 },
        { id: 'meso', r: 2.04, color: 0x6366f1, op: 0.25 },
        { id: 'thermo', r: 2.38, color: 0xec4899, op: 0.2 },
        { id: 'exo', r: 2.72, color: 0xa78bfa, op: 0.15 },
      ];
      shells.forEach((s) => {
        const shell = new THREE.Mesh(
          new THREE.SphereGeometry(s.r, 36, 26, 0, Math.PI * 1.5, 0, Math.PI * 0.68),
          new THREE.MeshPhysicalMaterial({
            color: s.color,
            emissive: s.color,
            emissiveIntensity: 0.35,
            transparent: true,
            opacity: s.op,
            roughness: 0.18,
            clearcoat: 0.5,
            side: THREE.DoubleSide,
            depthWrite: false,
          })
        );
        registerPart(shell, s.id);
        rootGroup.add(shell);
      });
      updaters.push((t) => {
        rootGroup.rotation.y = t * 0.22;
      });
    } else if (sceneId === 'bohr_atom') {
      baseCamPos.set(0, 2.2, 6.4);
      camera.position.copy(baseCamPos);
      const atomGroup = new THREE.Group();
      rootGroup.add(atomGroup);
      let shellSpinners: { grp: THREE.Group; speed: number }[] = [];

      const buildAtom = (key: BohrElementKey) => {
        // Dispose previous atom meshes safely
        const oldIdxStart = clickableMeshes.length;
        for (let i = oldIdxStart - 1; i >= 0; i--) clickableMeshes.splice(i, 1);
        atomGroup.traverse((o) => {
          if (o instanceof THREE.Mesh) {
            o.geometry.dispose();
            if (Array.isArray(o.material)) o.material.forEach((m) => m.dispose());
            else o.material.dispose();
          }
        });
        while (atomGroup.children.length > 0) {
          atomGroup.remove(atomGroup.children[0]);
        }
        shellSpinners = [];

        const spec = BOHR_ELEMENTS[key];
        const nucleonCount = Math.min(24, Math.max(2, spec.z * 2));
        for (let i = 0; i < nucleonCount; i++) {
          const isProton = i % 2 === 0;
          const p = new THREE.Mesh(
            new THREE.SphereGeometry(0.15, 16, 16),
            new THREE.MeshStandardMaterial({
              color: isProton ? 0xef4444 : 0x64748b,
              emissive: isProton ? 0x991b1b : 0x1e293b,
              emissiveIntensity: isProton ? 0.85 : 0.2,
              roughness: 0.25,
              metalness: 0.2,
            })
          );
          const phi = i * 2.39996;
          const r = 0.08 + (i / nucleonCount) * 0.24;
          p.position.set(
            Math.cos(phi) * r,
            ((i % 5) - 2) * 0.075,
            Math.sin(phi) * r
          );
          registerPart(p, 'nucleus');
          atomGroup.add(p);
        }

        const shellMeta = [
          { id: 'k_shell', r: 1.05, tilt: [0.35, 0.2], color: 0x38bdf8, speed: 2.2 },
          { id: 'l_shell', r: 1.75, tilt: [-0.5, 0.35], color: 0x22d3ee, speed: 1.4 },
          { id: 'm_shell', r: 2.45, tilt: [0.22, -0.58], color: 0xf59e0b, speed: 0.9 },
        ];
        spec.shells.forEach((eCount, idx) => {
          const sh = shellMeta[idx];
          if (!sh) return;
          const ringGroup = new THREE.Group();
          ringGroup.rotation.x = sh.tilt[0];
          ringGroup.rotation.z = sh.tilt[1];

          const torus = new THREE.Mesh(
            new THREE.TorusGeometry(sh.r, 0.022, 12, 64),
            new THREE.MeshStandardMaterial({
              color: sh.color,
              emissive: sh.color,
              emissiveIntensity: 0.6,
              transparent: true,
              opacity: 0.72,
            })
          );
          torus.rotation.x = Math.PI / 2;
          registerPart(torus, sh.id);
          ringGroup.add(torus);

          for (let e = 0; e < eCount; e++) {
            const eMesh = new THREE.Mesh(
              new THREE.SphereGeometry(0.11, 16, 16),
              new THREE.MeshStandardMaterial({
                color: sh.color,
                emissive: sh.color,
                emissiveIntensity: 1.4,
                roughness: 0.2,
              })
            );
            const ang = (e / eCount) * Math.PI * 2;
            eMesh.position.set(Math.cos(ang) * sh.r, 0, Math.sin(ang) * sh.r);
            registerPart(eMesh, sh.id);
            ringGroup.add(eMesh);
          }
          atomGroup.add(ringGroup);
          shellSpinners.push({ grp: ringGroup, speed: sh.speed });
        });
      };

      buildAtom(bohrElRef.current);
      rebuildBohrFnRef.current = buildAtom;
      updaters.push((t) => {
        for (const sp of shellSpinners) sp.grp.rotation.y = t * sp.speed;
      });
    } else if (sceneId === 'optics_bench') {
      baseCamPos.set(0, 1.85, 6.4);
      camera.position.copy(baseCamPos);

      const prismGeom = new THREE.CylinderGeometry(1.15, 1.15, 1.8, 3);
      const prismMat = new THREE.MeshPhysicalMaterial({
        color: 0xbae6fd,
        transparent: true,
        opacity: isSoftwareGl ? 0.48 : 1.0,
        roughness: 0.06,
        ior: 1.52,
        transmission: isSoftwareGl ? 0 : 0.86,
        thickness: 0.9,
      });
      const prism = new THREE.Mesh(prismGeom, prismMat);
      prism.rotation.x = Math.PI / 2;
      registerPart(prism, 'prism');
      rootGroup.add(prism);

      const whiteBeam = new THREE.Mesh(
        new THREE.CylinderGeometry(0.045, 0.045, 2.5, 12),
        new THREE.MeshStandardMaterial({
          color: 0xffffff,
          emissive: 0xf8fafc,
          emissiveIntensity: 1.4,
        })
      );
      registerPart(whiteBeam, 'white_ray');
      rootGroup.add(whiteBeam);

      const vibgyor = [0xef4444, 0xf97316, 0xfacc15, 0x22c55e, 0x3b82f6, 0x6366f1, 0x8b5cf6];
      const dispBeams: THREE.Mesh[] = [];
      vibgyor.forEach((col, i) => {
        const beam = new THREE.Mesh(
          new THREE.CylinderGeometry(0.028, 0.028, 2.7, 10),
          new THREE.MeshStandardMaterial({
            color: col,
            emissive: col,
            emissiveIntensity: 1.35,
          })
        );
        registerPart(beam, i === 0 ? 'red_ray' : i === 6 ? 'violet_ray' : 'prism');
        rootGroup.add(beam);
        dispBeams.push(beam);
      });

      const lens = new THREE.Mesh(
        new THREE.SphereGeometry(0.75, 28, 28),
        new THREE.MeshPhysicalMaterial({
          color: 0x34d399,
          transparent: true,
          opacity: isSoftwareGl ? 0.45 : 1.0,
          roughness: 0.08,
          ior: 1.52,
          transmission: isSoftwareGl ? 0 : 0.82,
          thickness: 0.6,
        })
      );
      lens.scale.set(0.28, 1.15, 1.15);
      lens.position.set(2.7, -0.32, 0);
      registerPart(lens, 'convex_lens');
      rootGroup.add(lens);

      const focusSpot = new THREE.Mesh(
        new THREE.SphereGeometry(0.11, 14, 14),
        new THREE.MeshStandardMaterial({
          color: 0x34d399,
          emissive: 0x10b981,
          emissiveIntensity: 1.6,
        })
      );
      rootGroup.add(focusSpot);

      updaters.push(() => {
        const incRad = THREE.MathUtils.degToRad(incidentDegRef.current);
        whiteBeam.rotation.z = Math.PI / 2 - incRad;
        whiteBeam.position.set(-1.55, 0.25 + Math.sin(incRad) * 0.4, 0);

        const spreadFactor = 0.065 + Math.abs(incRad) * 0.075;
        dispBeams.forEach((b, i) => {
          const angle = -0.04 - i * spreadFactor - incRad * 0.4;
          b.rotation.z = Math.PI / 2 + angle;
          b.position.set(1.42, -0.02 - i * (0.09 + spreadFactor * 0.55), 0);
        });
        focusSpot.position.set(2.7 + focalLenRef.current * 0.65, -0.32, 0);
      });
    } else if (sceneId === 'dna_helix') {
      baseCamPos.set(0, 0.8, 6.4);
      camera.position.copy(baseCamPos);
      const helixGroup = new THREE.Group();
      const turns = 18;
      for (let i = 0; i < turns; i++) {
        const y = (i - turns / 2) * 0.28;
        const ang = i * 0.52;
        const r = 1.05;
        const x1 = Math.cos(ang) * r;
        const z1 = Math.sin(ang) * r;
        const x2 = -x1;
        const z2 = -z1;

        const b1 = new THREE.Mesh(
          new THREE.SphereGeometry(0.115, 16, 16),
          new THREE.MeshPhysicalMaterial({
            color: 0x38bdf8,
            emissive: 0x0284c7,
            emissiveIntensity: 0.45,
            roughness: 0.22,
            clearcoat: 0.6,
          })
        );
        b1.position.set(x1, y, z1);
        registerPart(b1, 'backbone');
        helixGroup.add(b1);

        const b2 = new THREE.Mesh(
          new THREE.SphereGeometry(0.115, 16, 16),
          new THREE.MeshPhysicalMaterial({
            color: 0x2563eb,
            emissive: 0x1d4ed8,
            emissiveIntensity: 0.45,
            roughness: 0.22,
            clearcoat: 0.6,
          })
        );
        b2.position.set(x2, y, z2);
        registerPart(b2, 'backbone');
        helixGroup.add(b2);

        const isAT = i % 2 === 0;
        const rung = new THREE.Mesh(
          new THREE.CylinderGeometry(0.045, 0.045, r * 2, 10),
          new THREE.MeshStandardMaterial({
            color: isAT ? 0xf59e0b : 0x10b981,
            emissive: isAT ? 0xd97706 : 0x059669,
            emissiveIntensity: 0.6,
            roughness: 0.3,
          })
        );
        rung.position.set(0, y, 0);
        rung.rotation.z = Math.PI / 2;
        rung.rotation.y = -ang;
        registerPart(rung, isAT ? 'at_pair' : 'gc_pair');
        helixGroup.add(rung);
      }
      rootGroup.add(helixGroup);
      updaters.push((t) => {
        helixGroup.rotation.y = t * 0.55;
      });
    } else if (sceneId === 'carbon_allotropes') {
      baseCamPos.set(0, 2.0, 7.6);
      camera.position.copy(baseCamPos);
      const diaGroup = new THREE.Group();
      diaGroup.position.set(-2.5, 0, 0);
      const pts = [
        [0, 0, 0],
        [0.65, 0.65, 0.65],
        [-0.65, -0.65, 0.65],
        [-0.65, 0.65, -0.65],
        [0.65, -0.65, -0.65],
      ];
      pts.forEach(([x, y, z], idx) => {
        const atom = new THREE.Mesh(
          new THREE.SphereGeometry(0.2, 20, 20),
          new THREE.MeshPhysicalMaterial({
            color: 0xa5f3fc,
            emissive: 0x06b6d4,
            emissiveIntensity: 0.45,
            roughness: 0.08,
            clearcoat: 1.0,
            ior: 2.42,
          })
        );
        atom.position.set(x, y, z);
        registerPart(atom, 'diamond');
        diaGroup.add(atom);
        if (idx > 0) {
          const bondPts = [new THREE.Vector3(0, 0, 0), new THREE.Vector3(x, y, z)];
          diaGroup.add(
            new THREE.Line(
              new THREE.BufferGeometry().setFromPoints(bondPts),
              new THREE.LineBasicMaterial({ color: 0xa5f3fc })
            )
          );
        }
      });
      rootGroup.add(diaGroup);

      const graGroup = new THREE.Group();
      for (let layer = -1; layer <= 1; layer += 2) {
        const y = layer * 0.55;
        for (let a = 0; a < 6; a++) {
          const ang = (a / 6) * Math.PI * 2;
          const x = Math.cos(ang) * 0.72;
          const z = Math.sin(ang) * 0.72;
          const atom = new THREE.Mesh(
            new THREE.SphereGeometry(0.15, 16, 16),
            new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.3, metalness: 0.7 })
          );
          atom.position.set(x, y, z);
          registerPart(atom, 'graphite');
          graGroup.add(atom);
        }
        const hexRing = new THREE.Mesh(
          new THREE.TorusGeometry(0.72, 0.03, 8, 6),
          new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.6, roughness: 0.3 })
        );
        hexRing.rotation.x = Math.PI / 2;
        hexRing.position.y = y;
        registerPart(hexRing, 'graphite');
        graGroup.add(hexRing);
      }
      rootGroup.add(graGroup);

      const fulMesh = new THREE.Mesh(
        new THREE.IcosahedronGeometry(0.92, 1),
        new THREE.MeshStandardMaterial({
          color: 0xf59e0b,
          emissive: 0xd97706,
          emissiveIntensity: 0.6,
          wireframe: true,
        })
      );
      fulMesh.position.set(2.5, 0, 0);
      registerPart(fulMesh, 'fullerene');
      rootGroup.add(fulMesh);

      updaters.push((t) => {
        diaGroup.rotation.y = t * 0.5;
        graGroup.rotation.y = t * 0.4;
        fulMesh.rotation.y = -t * 0.45;
      });
    } else if (sceneId === 'human_heart') {
      baseCamPos.set(0.3, 1.35, 5.4);
      camera.position.copy(baseCamPos);

      const heartGroup = new THREE.Group();
      rootGroup.add(heartGroup);

      const oxMat = new THREE.MeshPhysicalMaterial({
        color: 0xdc2626,
        emissive: 0x7f1d1d,
        emissiveIntensity: 0.35,
        roughness: 0.28,
        clearcoat: 0.85,
        clearcoatRoughness: 0.15,
      });
      const deoxMat = new THREE.MeshPhysicalMaterial({
        color: 0x2563eb,
        emissive: 0x1e3a8a,
        emissiveIntensity: 0.35,
        roughness: 0.28,
        clearcoat: 0.85,
        clearcoatRoughness: 0.15,
      });

      // Right Atrium (viewer's left, upper)
      const rightAtrium = new THREE.Mesh(new THREE.SphereGeometry(0.56, 28, 28), deoxMat);
      rightAtrium.scale.set(0.95, 1.05, 0.88);
      rightAtrium.position.set(-0.68, 0.58, 0.1);
      rightAtrium.castShadow = !isSoftwareGl;
      registerPart(rightAtrium, 'right_atrium');
      heartGroup.add(rightAtrium);

      // Left Atrium (viewer's right, upper)
      const leftAtrium = new THREE.Mesh(new THREE.SphereGeometry(0.54, 28, 28), oxMat);
      leftAtrium.scale.set(0.95, 1.02, 0.88);
      leftAtrium.position.set(0.68, 0.56, 0.05);
      leftAtrium.castShadow = !isSoftwareGl;
      registerPart(leftAtrium, 'left_atrium');
      heartGroup.add(leftAtrium);

      // Right Ventricle (lower left-center)
      const rightVentricle = new THREE.Mesh(new THREE.SphereGeometry(0.84, 32, 32), deoxMat);
      rightVentricle.scale.set(0.88, 1.25, 0.82);
      rightVentricle.position.set(-0.46, -0.46, 0.16);
      rightVentricle.rotation.z = 0.22;
      rightVentricle.castShadow = !isSoftwareGl;
      registerPart(rightVentricle, 'right_ventricle');
      heartGroup.add(rightVentricle);

      // Left Ventricle (thick muscular apex pointing slightly left-down)
      const leftVentricle = new THREE.Mesh(new THREE.SphereGeometry(0.92, 32, 32), oxMat);
      leftVentricle.scale.set(0.92, 1.35, 0.88);
      leftVentricle.position.set(0.42, -0.56, 0.04);
      leftVentricle.rotation.z = -0.18;
      leftVentricle.castShadow = !isSoftwareGl;
      registerPart(leftVentricle, 'left_ventricle');
      heartGroup.add(leftVentricle);

      // Aortic Arch Tube (major red systemic outlet)
      const aortaCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.28, 0.35, 0.05),
        new THREE.Vector3(0.15, 1.35, 0.12),
        new THREE.Vector3(-0.35, 1.62, -0.1),
        new THREE.Vector3(-0.52, 0.95, -0.45),
        new THREE.Vector3(-0.48, -0.75, -0.52),
      ]);
      const aorta = new THREE.Mesh(
        new THREE.TubeGeometry(aortaCurve, 40, 0.19, 16, false),
        new THREE.MeshPhysicalMaterial({
          color: 0xf43f5e,
          emissive: 0xbe123c,
          emissiveIntensity: 0.45,
          roughness: 0.26,
          clearcoat: 0.8,
        })
      );
      registerPart(aorta, 'aorta');
      heartGroup.add(aorta);

      // Pulmonary Artery Y-branch (blue deoxygenated to lungs)
      const pulmCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.35, 0.15, 0.36),
        new THREE.Vector3(-0.08, 1.02, 0.32),
        new THREE.Vector3(0.75, 1.15, 0.15),
      ]);
      const pulmTube = new THREE.Mesh(
        new THREE.TubeGeometry(pulmCurve, 28, 0.145, 14, false),
        deoxMat
      );
      registerPart(pulmTube, 'right_ventricle');
      heartGroup.add(pulmTube);

      // Superior & Inferior Vena Cava
      const vcCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.88, 1.55, -0.12),
        new THREE.Vector3(-0.82, 0.65, -0.05),
        new THREE.Vector3(-0.8, -0.9, -0.15),
      ]);
      const venaCava = new THREE.Mesh(
        new THREE.TubeGeometry(vcCurve, 24, 0.14, 14, false),
        deoxMat
      );
      registerPart(venaCava, 'right_atrium');
      heartGroup.add(venaCava);

      // Glowing SA Node Pacemaker inside upper Right Atrium
      const saMat = new THREE.MeshStandardMaterial({
        color: 0xfef08a,
        emissive: 0xfbbf24,
        emissiveIntensity: 1.8,
        roughness: 0.2,
      });
      const saNode = new THREE.Mesh(new THREE.SphereGeometry(0.14, 16, 16), saMat);
      saNode.position.set(-0.92, 0.86, 0.38);
      registerPart(saNode, 'sa_node');
      heartGroup.add(saNode);

      let beatPhase = 0;
      updaters.push((t, dt) => {
        beatPhase += dt * (heartBpmRef.current / 60) * Math.PI * 2;
        // Realistic dual-pulse cardiac waveform (atrial systole slightly precedes ventricular systole)
        const atrialSystole = Math.pow(Math.max(0, Math.sin(beatPhase)), 4) * 0.08;
        const ventSystole = Math.pow(Math.max(0, Math.sin(beatPhase - 0.55)), 4) * 0.11;

        rightAtrium.scale.set(0.95 + atrialSystole, 1.05 - atrialSystole * 0.5, 0.88 + atrialSystole);
        leftAtrium.scale.set(0.95 + atrialSystole, 1.02 - atrialSystole * 0.5, 0.88 + atrialSystole);
        rightVentricle.scale.set(0.88 + ventSystole, 1.25 - ventSystole * 0.4, 0.82 + ventSystole);
        leftVentricle.scale.set(0.92 + ventSystole * 1.15, 1.35 - ventSystole * 0.45, 0.88 + ventSystole * 1.15);

        const saPulse = Math.pow(Math.max(0, Math.sin(beatPhase + 0.3)), 6);
        saMat.emissiveIntensity = 1.2 + saPulse * 2.2;
        saNode.scale.setScalar(1 + saPulse * 0.28);

        heartGroup.rotation.y = Math.sin(t * 0.4) * 0.32;
      });
    }

    // Camera Preset Handler
    applyCamPresetRef.current = (preset: CameraPresetKey) => {
      camGoalTarget.set(0, 0, 0);
      if (preset === 'overview') {
        camGoalPos.copy(baseCamPos);
      } else if (preset === 'closeup') {
        camGoalPos.copy(baseCamPos).multiplyScalar(0.58);
      } else if (preset === 'cross_section') {
        camGoalPos.set(baseCamPos.length() * 0.52, baseCamPos.length() * 0.48, baseCamPos.length() * 0.45);
      } else if (preset === 'side') {
        camGoalPos.set(baseCamPos.length() * 0.92, 0.85, 0.4);
      }
      camFlyActive = true;
    };

    // Raycaster & reusable scratchpads
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    const _planetWorldPos = new THREE.Vector3();
    let downPos = { x: 0, y: 0 };

    const onDown = (e: PointerEvent) => {
      downPos = { x: e.clientX, y: e.clientY };
      camFlyActive = false;
    };
    const onUp = (e: PointerEvent) => {
      if (Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y) > 6) return;
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(clickableMeshes, true);
      if (hits.length > 0) {
        let obj: THREE.Object3D | null = hits[0].object;
        while (obj && !obj.userData?.part) obj = obj.parent;
        const part = obj?.userData?.part as ScienceInspectPart | undefined;
        if (part) {
          setSelectedPart(part);
          onSelectRef.current?.(part);
          if (sceneId === 'solar_system') {
            setFollowPlanetId(part.id === 'sun' ? null : part.id);
          }
        }
      }
    };

    renderer.domElement.addEventListener('pointerdown', onDown);
    renderer.domElement.addEventListener('pointerup', onUp);

    const ro = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = Math.max(entry.contentRect.width, 300);
        const h = Math.max(entry.contentRect.height, 320);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
        if (composer) composer.setSize(w, h);
        if (bloomPass) bloomPass.setSize(w, h);
      }
    });
    ro.observe(host);

    const rawGl = isSoftwareGl ? renderer.getContext() : null;
    const isWebGL2 = typeof WebGL2RenderingContext !== 'undefined' && rawGl instanceof WebGL2RenderingContext;
    let disposed = false;
    let rafId = 0;
    let paceTimerId = 0;
    let elapsed = 0;
    let lastTime = performance.now();

    const scheduleNextFrame = () => {
      if (disposed) return;
      if (!isSoftwareGl) {
        rafId = requestAnimationFrame(animate);
        return;
      }
      if (isWebGL2 && rawGl) {
        const sync = rawGl.fenceSync(rawGl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        if (sync) {
          const checkFence = () => {
            if (disposed) {
              rawGl.deleteSync(sync);
              return;
            }
            const status = rawGl.clientWaitSync(sync, 0, 0);
            if (status === rawGl.WAIT_FAILED || status === rawGl.ALREADY_SIGNALED || status === rawGl.CONDITION_SATISFIED) {
              rawGl.deleteSync(sync);
              rafId = requestAnimationFrame(animate);
            } else {
              paceTimerId = window.setTimeout(checkFence, 8);
            }
          };
          paceTimerId = window.setTimeout(checkFence, 8);
          return;
        }
      }
      paceTimerId = window.setTimeout(() => {
        if (!disposed) rafId = requestAnimationFrame(animate);
      }, 24);
    };

    const animate = () => {
      if (disposed) return;
      const now = performance.now();
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      if (!pausedRef.current) {
        elapsed += dt;
        for (const fn of updaters) fn(elapsed, dt);
      }

      if (sceneId === 'solar_system' && followPlanetRef.current && planetMeshMap[followPlanetRef.current]) {
        planetMeshMap[followPlanetRef.current].getWorldPosition(_planetWorldPos);
        controls.target.x = THREE.MathUtils.damp(controls.target.x, _planetWorldPos.x, 6.0, dt);
        controls.target.y = THREE.MathUtils.damp(controls.target.y, _planetWorldPos.y, 6.0, dt);
        controls.target.z = THREE.MathUtils.damp(controls.target.z, _planetWorldPos.z, 6.0, dt);
      } else if (camFlyActive) {
        camera.position.x = THREE.MathUtils.damp(camera.position.x, camGoalPos.x, 6.0, dt);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, camGoalPos.y, 6.0, dt);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, camGoalPos.z, 6.0, dt);
        controls.target.x = THREE.MathUtils.damp(controls.target.x, camGoalTarget.x, 6.0, dt);
        controls.target.y = THREE.MathUtils.damp(controls.target.y, camGoalTarget.y, 6.0, dt);
        controls.target.z = THREE.MathUtils.damp(controls.target.z, camGoalTarget.z, 6.0, dt);
        if (camera.position.distanceTo(camGoalPos) < 0.03) {
          camFlyActive = false;
        }
      }

      amb.intensity = themeRef.current === 'dark' ? 0.42 : 0.65;
      controls.update();

      if (composer) composer.render();
      else renderer.render(scene, camera);

      scheduleNextFrame();
    };
    rafId = requestAnimationFrame(animate);

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      clearTimeout(paceTimerId);
      ro.disconnect();
      renderer.domElement.removeEventListener('pointerdown', onDown);
      renderer.domElement.removeEventListener('pointerup', onUp);
      controls.dispose();
      composer?.dispose();
      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh || obj instanceof THREE.Line || obj instanceof THREE.Points) {
          obj.geometry.dispose();
          if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
          else obj.material.dispose();
        }
      });
      loadedTextures.forEach((t) => t.dispose());
      envTarget.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === host) {
        host.removeChild(renderer.domElement);
      }
    };
  }, [sceneId]);

  return (
    <div className="space-y-3">
      {/* Top Studio Header */}
      <div className="atlas-surface-alt rounded-xl p-2.5 flex flex-wrap items-center justify-between gap-2 border border-[var(--border-subtle)]">
        <div className="inline-flex items-center gap-2 font-display font-bold text-xs sm:text-sm text-[var(--ink-primary)]">
          <Sparkles className="w-4 h-4 text-[var(--accent-primary)]" />
          <span>{meta.titleEn}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setPaused((p) => !p)}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg atlas-surface text-xs font-bold cursor-pointer"
          >
            {paused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
            {paused ? 'Play' : 'Pause'}
          </button>
          <button
            type="button"
            onClick={() => {
              setSelectedPart(meta.parts[0] || null);
              setFollowPlanetId(null);
              applyCamPresetRef.current?.('overview');
            }}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg atlas-surface text-xs font-semibold cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Reset
          </button>
        </div>
      </div>

      {/* 3D WebGL Canvas Stage */}
      <div className="relative rounded-2xl overflow-hidden border border-[var(--border-strong)] bg-gradient-to-b from-[#081530] to-[#030918]">
        <div ref={hostRef} className="w-full h-[380px] sm:h-[440px] cursor-grab active:cursor-grabbing" />
        <div className="pointer-events-none absolute top-3 left-3 px-2.5 py-1 rounded-lg bg-[#090B11]/95 text-slate-200 text-[11px] border border-white/15">
          Drag to rotate · Scroll to zoom · Click any 3D component
        </div>

        {/* Selected Part Card (Solid Obsidian Surface — zero backdrop-blur) */}
        {selectedPart && (
          <div className="mt-0 sm:absolute sm:bottom-3 sm:left-3 sm:max-w-md bg-[#090B11]/95 text-slate-100 p-3.5 sm:rounded-xl border-t sm:border border-white/20 shadow-lg space-y-1">
            <div className="flex items-center gap-2">
              <span
                className="w-2.5 h-2.5 rounded-sm shrink-0"
                style={{ backgroundColor: selectedPart.color }}
              />
              <span className="font-display font-bold text-sm text-amber-300">
                {selectedPart.labelEn}
              </span>
            </div>
            <p className="font-hindi text-xs text-slate-200 leading-relaxed">
              {selectedPart.factHi}
            </p>
          </div>
        )}
      </div>

      {/* Collapsible Bottom Cockpit Dock (Camera Presets + Scene-Specific Interactive Controls) */}
      <div className="atlas-surface-alt rounded-2xl border border-[var(--border-subtle)] overflow-hidden">
        <div className="px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)]">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[var(--ink-muted)] mr-1">
              <Camera className="w-3.5 h-3.5 text-[var(--accent-primary)]" /> Camera:
            </span>
            {(
              [
                ['overview', 'Overview'],
                ['closeup', 'Close-Up'],
                ['cross_section', 'Cross-Section'],
                ['side', 'Side Profile'],
              ] as [CameraPresetKey, string][]
            ).map(([presetKey, label]) => (
              <button
                key={presetKey}
                type="button"
                onClick={() => {
                  setFollowPlanetId(null);
                  applyCamPresetRef.current?.(presetKey);
                }}
                className="px-2.5 py-1 rounded-lg atlas-surface text-[11px] font-semibold border border-[var(--border-subtle)] hover:border-[var(--accent-primary)] cursor-pointer"
              >
                {label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setDockOpen((v) => !v)}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold text-[var(--accent-primary)] hover:bg-rose-500/10 cursor-pointer"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            Cockpit Controls
            {dockOpen ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>
        </div>

        {dockOpen && (
          <div className="p-3 space-y-3">
            {/* Scene-Specific Interactive Controls */}
            {sceneId === 'human_heart' && (
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs bg-rose-500/8 border border-rose-500/25 rounded-xl p-2.5">
                <span className="inline-flex items-center gap-1.5 font-bold text-rose-700 dark:text-rose-300">
                  <HeartPulse className="w-4 h-4 text-rose-500" />
                  Heart Rate: <span className="font-mono-num">{heartBpm} BPM</span>
                </span>
                <div className="flex items-center gap-2 flex-1 max-w-xs">
                  <input
                    type="range"
                    min={50}
                    max={150}
                    step={2}
                    value={heartBpm}
                    onChange={(e) => setHeartBpm(Number(e.target.value))}
                    aria-label="Heart Rate BPM"
                    className="flex-1 accent-rose-600 cursor-pointer"
                  />
                  <button
                    type="button"
                    onClick={() => setHeartBpm(72)}
                    className="px-2 py-1 rounded bg-rose-600/15 text-rose-600 dark:text-rose-300 font-mono-num text-[11px] font-bold cursor-pointer"
                  >
                    72 BPM
                  </button>
                </div>
              </div>
            )}

            {sceneId === 'earth_interior' && (
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs bg-amber-500/8 border border-amber-500/25 rounded-xl p-2.5">
                <span className="font-bold text-amber-700 dark:text-amber-300">
                  Cutaway Separation: <span className="font-mono-num">{Math.round(explodeLevel * 100)}%</span>
                </span>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.02}
                  value={explodeLevel}
                  onChange={(e) => setExplodeLevel(Number(e.target.value))}
                  aria-label="Cutaway Explode Slider"
                  className="flex-1 max-w-xs accent-amber-500 cursor-pointer"
                />
              </div>
            )}

            {sceneId === 'optics_bench' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs bg-sky-500/8 border border-sky-500/25 rounded-xl p-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold">Incident Angle: <span className="font-mono-num">{incidentDeg}°</span></span>
                  <input
                    type="range"
                    min={-25}
                    max={25}
                    step={1}
                    value={incidentDeg}
                    onChange={(e) => setIncidentDeg(Number(e.target.value))}
                    aria-label="Incident Angle"
                    className="flex-1 accent-sky-500 cursor-pointer"
                  />
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold">Focal Length (f): <span className="font-mono-num">{focalLen.toFixed(1)}</span></span>
                  <input
                    type="range"
                    min={1.2}
                    max={3.0}
                    step={0.1}
                    value={focalLen}
                    onChange={(e) => setFocalLen(Number(e.target.value))}
                    aria-label="Focal Length"
                    className="flex-1 accent-emerald-500 cursor-pointer"
                  />
                </div>
              </div>
            )}

            {sceneId === 'bohr_atom' && (
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs bg-rose-500/8 border border-rose-500/25 rounded-xl p-2.5">
                <span className="font-bold">Select Element (Electron Shells):</span>
                <div className="flex flex-wrap gap-1.5">
                  {(Object.keys(BOHR_ELEMENTS) as BohrElementKey[]).map((key) => {
                    const el = BOHR_ELEMENTS[key];
                    const active = bohrElement === key;
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => setBohrElement(key)}
                        className={`px-2.5 py-1 rounded-lg font-mono-num text-xs font-bold border cursor-pointer ${
                          active
                            ? 'accent-btn border-transparent'
                            : 'atlas-surface border-[var(--border-subtle)]'
                        }`}
                      >
                        {el.symbol} · {el.z} ({el.shells.join(',')})
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {sceneId === 'solar_system' && (
              <div className="flex flex-wrap items-center justify-between gap-3 text-xs bg-amber-500/8 border border-amber-500/25 rounded-xl p-2.5">
                <span className="font-bold">
                  Orbital Speed: <span className="font-mono-num">{orbitalSpeed.toFixed(1)}×</span>
                  {followPlanetId ? ` · Tracking: ${followPlanetId.toUpperCase()}` : ''}
                </span>
                <div className="flex items-center gap-2 flex-1 max-w-xs">
                  <input
                    type="range"
                    min={0}
                    max={2.5}
                    step={0.1}
                    value={orbitalSpeed}
                    onChange={(e) => setOrbitalSpeed(Number(e.target.value))}
                    aria-label="Orbital Speed"
                    className="flex-1 accent-amber-500 cursor-pointer"
                  />
                  {followPlanetId && (
                    <button
                      type="button"
                      onClick={() => {
                        setFollowPlanetId(null);
                        applyCamPresetRef.current?.('overview');
                      }}
                      className="px-2 py-1 rounded bg-amber-500/20 text-amber-700 dark:text-amber-300 text-[11px] font-bold cursor-pointer whitespace-nowrap"
                    >
                      Return to Sun
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* Interactive Part Chips */}
            <div className="flex flex-wrap gap-1.5">
              {meta.parts.map((part) => {
                const active = selectedPart?.id === part.id;
                return (
                  <button
                    key={part.id}
                    type="button"
                    onClick={() => {
                      setSelectedPart(part);
                      onSelectPart?.(part);
                      if (sceneId === 'solar_system') {
                        setFollowPlanetId(part.id === 'sun' ? null : part.id);
                      }
                    }}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors cursor-pointer ${
                      active
                        ? 'accent-btn border-transparent'
                        : 'atlas-surface border-[var(--border-subtle)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                    }`}
                  >
                    <span
                      className="w-2 h-2 rounded-sm shrink-0"
                      style={{ backgroundColor: part.color }}
                    />
                    {part.labelEn}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
