import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import {
  Compass,
  Sun,
  Moon,
  Clock,
  RotateCcw,
  Target,
  Waves,
  Map as MapIcon,
  ChevronDown,
  ChevronUp,
  Globe2,
  Flame,
} from 'lucide-react';
import {
  GLOBE_ARCS,
  MOUNTAIN_PASSES,
  INDIA_SPECIAL_LANDMARKS,
} from '../../data/visualAtlasCatalog';

export interface GlobePin {
  id: string;
  labelHi: string;
  labelEn: string;
  lat: number;
  lng: number;
  color?: string;
  detailHi: string;
  wikiQuery?: string;
}

interface Props {
  theme: 'light' | 'dark';
  focusCoords?: { lat: number; lng: number; zoom?: number };
  pins?: GlobePin[];
  showArcs?: boolean;
  showTectonic?: boolean;
  challengeTarget?: { labelHi?: string; labelEn?: string; lat: number; lng: number } | null;
  onChallengeGuess?: (lat: number, lng: number, distKm: number) => void;
  onSelectPin?: (pin: GlobePin) => void;
  onSwitchTo2D?: () => void;
}

export function latLngToVec3(lat: number, lng: number, radius = 1, target?: THREE.Vector3): THREE.Vector3 {
  const phi = THREE.MathUtils.degToRad(90 - lat);
  const theta = THREE.MathUtils.degToRad(lng + 180);
  const x = -radius * Math.sin(phi) * Math.cos(theta);
  const z = radius * Math.sin(phi) * Math.sin(theta);
  const y = radius * Math.cos(phi);
  if (target) return target.set(x, y, z);
  return new THREE.Vector3(x, y, z);
}

export function vec3ToLatLng(v: THREE.Vector3, scratch?: THREE.Vector3): { lat: number; lng: number } {
  const n = scratch ? scratch.copy(v).normalize() : v.clone().normalize();
  const lat = 90 - THREE.MathUtils.radToDeg(Math.acos(THREE.MathUtils.clamp(n.y, -1, 1)));
  const rawTheta = THREE.MathUtils.radToDeg(Math.atan2(n.z, -n.x));
  let lng = rawTheta - 180;
  if (lng < -180) lng += 360;
  if (lng > 180) lng -= 360;
  return { lat, lng };
}

export function haversineKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371;
  const dLat = THREE.MathUtils.degToRad(lat2 - lat1);
  const dLng = THREE.MathUtils.degToRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(THREE.MathUtils.degToRad(lat1)) *
      Math.cos(THREE.MathUtils.degToRad(lat2)) *
      Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

interface MinimalGeoJson {
  features?: {
    geometry?: {
      type: string;
      coordinates: unknown;
    };
  }[];
}

function buildFallbackEarthCanvas(countriesGj: MinimalGeoJson | null): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0, '#092347');
  grad.addColorStop(0.5, '#0d3c73');
  grad.addColorStop(1, '#071f3d');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1024, 512);

  if (countriesGj?.features) {
    ctx.fillStyle = '#2f7250';
    ctx.strokeStyle = 'rgba(220, 240, 255, 0.35)';
    ctx.lineWidth = 0.7;
    const drawRing = (ring: number[][]) => {
      ctx.beginPath();
      ring.forEach(([lng, lat], i) => {
        const x = ((lng + 180) / 360) * 1024;
        const y = ((90 - lat) / 180) * 512;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    };
    for (const f of countriesGj.features) {
      const g = f.geometry;
      if (!g) continue;
      if (g.type === 'Polygon') {
        (g.coordinates as number[][][]).forEach((r) => drawRing(r));
      } else if (g.type === 'MultiPolygon') {
        (g.coordinates as number[][][][]).forEach((p) => p.forEach((r) => drawRing(r)));
      }
    }
  }
  return canvas;
}

function buildProceduralCloudCanvas(): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, 512, 256);

  // Deterministic pseudo-random atmospheric cloud bands & cyclone swirls
  let seed = 4219;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  for (let i = 0; i < 180; i++) {
    const cx = rand() * 512;
    // Concentrate trade-wind & mid-latitude cloud belts
    const belt = rand() < 0.5 ? 128 + (rand() - 0.5) * 42 : rand() * 256;
    const rx = 14 + rand() * 44;
    const ry = 3 + rand() * 11;
    const g = ctx.createRadialGradient(cx, belt, 1, cx, belt, rx);
    g.addColorStop(0, `rgba(248, 252, 255, ${(0.22 + rand() * 0.28).toFixed(2)})`);
    g.addColorStop(0.55, `rgba(226, 240, 255, ${(0.1 + rand() * 0.14).toFixed(2)})`);
    g.addColorStop(1, 'rgba(226, 240, 255, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(cx, belt, rx, ry, (rand() - 0.5) * 0.35, 0, Math.PI * 2);
    ctx.fill();
  }
  return canvas;
}

export const ThreeDGlobeCanvas: React.FC<Props> = ({
  theme,
  focusCoords,
  pins,
  showArcs = true,
  showTectonic = true,
  challengeTarget,
  onChallengeGuess,
  onSelectPin,
  onSwitchTo2D,
}) => {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const badgeElsRef = useRef<Record<string, HTMLButtonElement | null>>({});

  const [dayNightMode, setDayNightMode] = useState(true);
  const [cloudsEnabled, setCloudsEnabled] = useState(true);
  const [utcHour, setUtcHour] = useState(6.5); // 12:00 PM IST approx
  const [calcLng, setCalcLng] = useState(82.5);
  const [arcsEnabled, setArcsEnabled] = useState(showArcs);
  const [tectonicEnabled, setTectonicEnabled] = useState(showTectonic);
  const [autoRotate, setAutoRotate] = useState(false);
  const [dockOpen, setDockOpen] = useState(true);
  const [hoverCoord, setHoverCoord] = useState<{ lat: number; lng: number } | null>(null);
  const [activePin, setActivePin] = useState<GlobePin | null>(null);

  const effectivePins = useMemo<GlobePin[]>(() => {
    if (pins && pins.length > 0) return pins;
    return [
      ...INDIA_SPECIAL_LANDMARKS.slice(0, 8).map((l) => ({
        id: l.id,
        labelHi: l.nameEn,
        labelEn: l.nameEn,
        lat: l.lat,
        lng: l.lng,
        color: '#22D3EE',
        detailHi: l.detailHi,
        wikiQuery: l.wikiQuery,
      })),
      ...MOUNTAIN_PASSES.slice(0, 6).map((p) => ({
        id: p.id,
        labelHi: `${p.nameEn} (${p.elevationM}m)`,
        labelEn: `${p.nameEn} (${p.elevationM}m)`,
        lat: p.lat,
        lng: p.lng,
        color: '#F59E0B',
        detailHi: `${p.connects} — ${p.examFact}`,
      })),
    ];
  }, [pins]);

  // Top 6 high-priority pins for clean projected HTML overlay badges
  const badgePins = useMemo(() => effectivePins.slice(0, 6), [effectivePins]);

  // Refs synced cleanly into the WebGL animation loop
  const dayNightRef = useRef(dayNightMode);
  const cloudsRef = useRef(cloudsEnabled);
  const utcHourRef = useRef(utcHour);
  const arcsEnabledRef = useRef(arcsEnabled);
  const tectonicEnabledRef = useRef(tectonicEnabled);
  const autoRotateRef = useRef(autoRotate);
  const themeRef = useRef(theme);
  const challengeRef = useRef(challengeTarget);
  const onGuessRef = useRef(onChallengeGuess);
  const onSelectPinRef = useRef(onSelectPin);
  const badgePinsRef = useRef(badgePins);
  const flyTargetRef = useRef<{ pos: THREE.Vector3; active: boolean } | null>(null);

  useEffect(() => {
    dayNightRef.current = dayNightMode;
  }, [dayNightMode]);
  useEffect(() => {
    cloudsRef.current = cloudsEnabled;
  }, [cloudsEnabled]);
  useEffect(() => {
    utcHourRef.current = utcHour;
  }, [utcHour]);
  useEffect(() => {
    arcsEnabledRef.current = arcsEnabled;
  }, [arcsEnabled]);
  useEffect(() => {
    tectonicEnabledRef.current = tectonicEnabled;
  }, [tectonicEnabled]);
  useEffect(() => {
    autoRotateRef.current = autoRotate;
  }, [autoRotate]);
  useEffect(() => {
    themeRef.current = theme;
  }, [theme]);
  useEffect(() => {
    challengeRef.current = challengeTarget;
  }, [challengeTarget]);
  useEffect(() => {
    onGuessRef.current = onChallengeGuess;
  }, [onChallengeGuess]);
  useEffect(() => {
    onSelectPinRef.current = onSelectPin;
  }, [onSelectPin]);
  useEffect(() => {
    badgePinsRef.current = badgePins;
  }, [badgePins]);

  useEffect(() => {
    if (!focusCoords) return;
    const dist = focusCoords.zoom
      ? Math.max(1.55, Math.min(3.4, 4.4 - focusCoords.zoom * 0.45))
      : 2.25;
    flyTargetRef.current = {
      pos: latLngToVec3(focusCoords.lat, focusCoords.lng, dist),
      active: true,
    };
  }, [focusCoords?.lat, focusCoords?.lng, focusCoords?.zoom]);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    // Software WebGL guard + mandatory probe context disposal
    const probeCanvas = document.createElement('canvas');
    const probeGl =
      probeCanvas.getContext('webgl2') || probeCanvas.getContext('webgl');
    let isSoftwareGl = false;
    if (probeGl) {
      const dbg = probeGl.getExtension('WEBGL_debug_renderer_info');
      const rendererStr = dbg
        ? String(probeGl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) || '')
        : String(probeGl.getParameter(probeGl.RENDERER) || '');
      isSoftwareGl = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(rendererStr);
      probeGl.getExtension('WEBGL_lose_context')?.loseContext();
    }

    const width = Math.max(host.clientWidth, 320);
    const height = Math.max(host.clientHeight, 360);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    // Subtle IBL RoomEnvironment for physically realistic ocean/specular response
    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmrem.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    scene.environmentIntensity = 0.35;
    roomEnv.dispose();
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.copy(latLngToVec3(22, 79, 2.35));

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.enablePan = false;
    controls.minDistance = 1.42;
    controls.maxDistance = 4.6;
    controls.rotateSpeed = 0.65;

    // 3-point Solar + Space Rim Lighting
    const ambientLight = new THREE.AmbientLight(0xdbeafe, 0.28);
    scene.add(ambientLight);

    const sunLight = new THREE.DirectionalLight(0xfff4d6, 2.35);
    sunLight.position.set(5, 1.5, 4);
    if (!isSoftwareGl) {
      sunLight.castShadow = true;
      sunLight.shadow.mapSize.set(1024, 1024);
    }
    scene.add(sunLight);

    const rimLight = new THREE.DirectionalLight(0x38bdf8, 0.55);
    rimLight.position.set(-4, 2, -4);
    scene.add(rimLight);

    // Conditional Post-Processing (EffectComposer + UnrealBloomPass + OutputPass on GPU)
    let composer: EffectComposer | null = null;
    let bloomPass: UnrealBloomPass | null = null;
    if (!isSoftwareGl) {
      composer = new EffectComposer(renderer);
      composer.addPass(new RenderPass(scene, camera));
      bloomPass = new UnrealBloomPass(new THREE.Vector2(width, height), 0.32, 0.55, 0.85);
      composer.addPass(bloomPass);
      composer.addPass(new OutputPass());
    }

    // Parallax Starfield
    const starCount = isSoftwareGl ? 380 : 1050;
    const starPositions = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      const r = 18 + Math.random() * 20;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      starPositions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      starPositions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      starPositions[i * 3 + 2] = r * Math.cos(phi);
    }
    const starGeom = new THREE.BufferGeometry();
    starGeom.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
    const starMat = new THREE.PointsMaterial({
      color: 0xcbe8ff,
      size: 0.085,
      transparent: true,
      opacity: 0.72,
    });
    const stars = new THREE.Points(starGeom, starMat);
    scene.add(stars);

    // Earth Globe Sphere with PBR MeshStandardMaterial + Day/Night City-Lights Terminator Shader
    const sunUniformDir = new THREE.Vector3(1, 0.2, 0.6).normalize();
    const earthUniforms = {
      uSunDir: { value: sunUniformDir },
      uDayNightMix: { value: 1.0 },
    };

    const earthGeom = new THREE.SphereGeometry(1, isSoftwareGl ? 48 : 72, isSoftwareGl ? 48 : 72);
    const earthMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.74,
      metalness: 0.08,
      bumpScale: 0.022,
    });
    earthMat.onBeforeCompile = (shader) => {
      shader.uniforms.uSunDir = earthUniforms.uSunDir;
      shader.uniforms.uDayNightMix = earthUniforms.uDayNightMix;
      shader.vertexShader = shader.vertexShader
        .replace(
          '#include <common>',
          `#include <common>
           varying vec3 vGlobeWorldNormal;
           varying vec3 vGlobeLocalPos;`
        )
        .replace(
          '#include <beginnormal_vertex>',
          `#include <beginnormal_vertex>
           vGlobeWorldNormal = normalize(mat3(modelMatrix) * objectNormal);
           vGlobeLocalPos = position;`
        );
      shader.fragmentShader = shader.fragmentShader
        .replace(
          '#include <common>',
          `#include <common>
           uniform vec3 uSunDir;
           uniform float uDayNightMix;
           varying vec3 vGlobeWorldNormal;
           varying vec3 vGlobeLocalPos;
           float globeHash(vec3 p) {
             p = fract(p * 0.3183099 + 0.1);
             p *= 17.0;
             return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
           }`
        )
        .replace(
          '#include <emissivemap_fragment>',
          `#include <emissivemap_fragment>
           float sunDot = dot(normalize(vGlobeWorldNormal), normalize(uSunDir));
           float nightMask = smoothstep(0.16, -0.24, sunDot) * uDayNightMix;
           // Heuristic land mask so city lights cluster predominantly on continental landmasses
           float landMask = smoothstep(0.02, 0.18, (diffuseColor.r + diffuseColor.g * 0.9) - diffuseColor.b * 1.12);
           float clusterA = globeHash(floor(vGlobeLocalPos * 22.0));
           float clusterB = globeHash(floor(vGlobeLocalPos * 48.0));
           float cityDot = smoothstep(0.68, 0.96, clusterA * 0.55 + clusterB * 0.45) * landMask;
           totalEmissiveRadiance += vec3(1.0, 0.68, 0.24) * cityDot * nightMask * 1.55;
           // Subtle warm golden terminator rim right along twilight band
           float twilight = exp(-pow((sunDot + 0.03) * 8.5, 2.0)) * uDayNightMix;
           totalEmissiveRadiance += vec3(0.95, 0.45, 0.18) * twilight * 0.16;`
        );
    };

    const earthMesh = new THREE.Mesh(earthGeom, earthMat);
    earthMesh.receiveShadow = !isSoftwareGl;
    scene.add(earthMesh);

    const loadedTextures: THREE.Texture[] = [];
    const texLoader = new THREE.TextureLoader();

    texLoader.load(
      '/atlas/earth_albedo.jpg',
      (tex) => {
        tex.colorSpace = THREE.SRGBColorSpace;
        loadedTextures.push(tex);
        earthMat.map = tex;
        earthMat.needsUpdate = true;
      },
      undefined,
      () => {
        fetch('/atlas/world-countries.geojson')
          .then((r) => r.json())
          .then((gj) => {
            const c = buildFallbackEarthCanvas(gj);
            const fallbackTex = new THREE.CanvasTexture(c);
            fallbackTex.colorSpace = THREE.SRGBColorSpace;
            loadedTextures.push(fallbackTex);
            earthMat.map = fallbackTex;
            earthMat.needsUpdate = true;
          })
          .catch(() => {
            const c = buildFallbackEarthCanvas(null);
            const fallbackTex = new THREE.CanvasTexture(c);
            fallbackTex.colorSpace = THREE.SRGBColorSpace;
            loadedTextures.push(fallbackTex);
            earthMat.map = fallbackTex;
            earthMat.needsUpdate = true;
          });
      }
    );

    texLoader.load('/atlas/earth_bump.jpg', (bTex) => {
      loadedTextures.push(bTex);
      earthMat.bumpMap = bTex;
      earthMat.needsUpdate = true;
    });

    // Procedural Drifting Cloud Layer Sphere
    const cloudCanvas = buildProceduralCloudCanvas();
    const cloudTex = new THREE.CanvasTexture(cloudCanvas);
    cloudTex.colorSpace = THREE.SRGBColorSpace;
    cloudTex.wrapS = THREE.RepeatWrapping;
    loadedTextures.push(cloudTex);
    const cloudGeom = new THREE.SphereGeometry(1.013, 48, 48);
    const cloudMat = new THREE.MeshStandardMaterial({
      map: cloudTex,
      transparent: true,
      opacity: 0.65,
      roughness: 0.9,
      metalness: 0.0,
      depthWrite: false,
    });
    const cloudMesh = new THREE.Mesh(cloudGeom, cloudMat);
    scene.add(cloudMesh);

    // Atmospheric Fresnel Rim Glow Shader
    const atmosGeom = new THREE.SphereGeometry(1.045, 64, 64);
    const atmosMat = new THREE.ShaderMaterial({
      vertexShader: `
        varying vec3 vNormal;
        void main() {
          vNormal = normalize(normalMatrix * normal);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        varying vec3 vNormal;
        uniform vec3 glowColor;
        void main() {
          float intensity = pow(0.68 - dot(vNormal, vec3(0.0, 0.0, 1.0)), 3.2);
          gl_FragColor = vec4(glowColor, 1.0) * intensity * 0.95;
        }
      `,
      uniforms: {
        glowColor: { value: new THREE.Color(0x38bdf8) },
      },
      blending: THREE.AdditiveBlending,
      side: THREE.BackSide,
      transparent: true,
      depthWrite: false,
    });
    const atmosMesh = new THREE.Mesh(atmosGeom, atmosMat);
    scene.add(atmosMesh);

    // 82.5°E IST Standard Meridian + Tropic of Cancer + Equator rings
    const lineGroups = new THREE.Group();
    scene.add(lineGroups);

    const addLatitudeRing = (lat: number, color: number, opacity: number) => {
      const pts: THREE.Vector3[] = [];
      for (let lng = -180; lng <= 180; lng += 3) {
        pts.push(latLngToVec3(lat, lng, 1.005));
      }
      const g = new THREE.BufferGeometry().setFromPoints(pts);
      const m = new THREE.LineBasicMaterial({ color, transparent: true, opacity });
      lineGroups.add(new THREE.Line(g, m));
    };
    addLatitudeRing(0, 0x38bdf8, 0.42);
    addLatitudeRing(23.5, 0xf59e0b, 0.56);

    const istPts: THREE.Vector3[] = [];
    for (let lat = -85; lat <= 85; lat += 3) {
      istPts.push(latLngToVec3(lat, 82.5, 1.006));
    }
    lineGroups.add(
      new THREE.Line(
        new THREE.BufferGeometry().setFromPoints(istPts),
        new THREE.LineBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: 0.78 })
      )
    );

    // Tectonic plates overlay
    const tectonicGroup = new THREE.Group();
    scene.add(tectonicGroup);
    fetch('/atlas/tectonic-plates.geojson')
      .then((r) => r.json())
      .then((gj: MinimalGeoJson) => {
        const segVerts: number[] = [];
        for (const f of gj.features || []) {
          const geom = f.geometry;
          if (!geom) continue;
          const addLine = (coords: number[][]) => {
            for (let i = 0; i < coords.length - 1; i++) {
              const p1 = latLngToVec3(coords[i][1], coords[i][0], 1.007);
              const p2 = latLngToVec3(coords[i + 1][1], coords[i + 1][0], 1.007);
              segVerts.push(p1.x, p1.y, p1.z, p2.x, p2.y, p2.z);
            }
          };
          if (geom.type === 'LineString') addLine(geom.coordinates as number[][]);
          else if (geom.type === 'MultiLineString') {
            (geom.coordinates as number[][][]).forEach(addLine);
          }
        }
        const tg = new THREE.BufferGeometry();
        tg.setAttribute('position', new THREE.Float32BufferAttribute(segVerts, 3));
        const tm = new THREE.LineBasicMaterial({
          color: 0xf97316,
          transparent: true,
          opacity: 0.62,
        });
        tectonicGroup.add(new THREE.LineSegments(tg, tm));
      })
      .catch(() => {});

    // Animated Monsoon / Ocean Current / History Arcs
    const arcsGroup = new THREE.Group();
    scene.add(arcsGroup);
    const arcPulses: { curve: THREE.QuadraticBezierCurve3; mesh: THREE.Mesh; speed: number; offset: number }[] = [];

    for (let i = 0; i < GLOBE_ARCS.length; i++) {
      const arc = GLOBE_ARCS[i];
      const start = latLngToVec3(arc.from[0], arc.from[1], 1.007);
      const end = latLngToVec3(arc.to[0], arc.to[1], 1.007);
      const mid = start.clone().add(end).multiplyScalar(0.5);
      const dist = start.distanceTo(end);
      mid.normalize().multiplyScalar(1 + Math.min(0.32, dist * 0.24));

      const curve = new THREE.QuadraticBezierCurve3(start, mid, end);
      const pts = curve.getPoints(36);
      const ag = new THREE.BufferGeometry().setFromPoints(pts);
      const am = new THREE.LineBasicMaterial({
        color: new THREE.Color(arc.color),
        transparent: true,
        opacity: 0.78,
      });
      arcsGroup.add(new THREE.Line(ag, am));

      const pulseColor = new THREE.Color(arc.color);
      const pulseMesh = new THREE.Mesh(
        new THREE.SphereGeometry(0.017, 10, 10),
        new THREE.MeshStandardMaterial({
          color: pulseColor,
          emissive: pulseColor,
          emissiveIntensity: 1.4,
          roughness: 0.25,
        })
      );
      arcsGroup.add(pulseMesh);
      arcPulses.push({ curve, mesh: pulseMesh, speed: 0.22 + i * 0.03, offset: i * 0.17 });
    }

    // Clickable Emissive Pin Markers
    const pinsGroup = new THREE.Group();
    scene.add(pinsGroup);
    const pinMeshes: THREE.Mesh[] = [];
    const pinGeom = new THREE.SphereGeometry(0.02, 14, 14);
    for (const pin of effectivePins) {
      const c = new THREE.Color(pin.color || '#22D3EE');
      const mat = new THREE.MeshStandardMaterial({
        color: c,
        emissive: c,
        emissiveIntensity: 1.25,
        roughness: 0.25,
      });
      const m = new THREE.Mesh(pinGeom, mat);
      m.position.copy(latLngToVec3(pin.lat, pin.lng, 1.018));
      m.userData = { pin };
      pinsGroup.add(m);
      pinMeshes.push(m);
    }

    // Challenge Guess Pin
    const guessPinMesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.025, 14, 14),
      new THREE.MeshStandardMaterial({
        color: 0xf43f5e,
        emissive: 0xf43f5e,
        emissiveIntensity: 1.5,
      })
    );
    guessPinMesh.visible = false;
    scene.add(guessPinMesh);

    // Pre-allocated math scratchpads (zero allocations in rAF loop)
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    const _scratchLatLng = new THREE.Vector3();
    const _sunDirScratch = new THREE.Vector3();
    const _pulsePointScratch = new THREE.Vector3();
    const _projVec = new THREE.Vector3();
    const _camNorm = new THREE.Vector3();
    const _pinWorldPos = new THREE.Vector3();
    const _pinNorm = new THREE.Vector3();
    let pointerDownPos = { x: 0, y: 0 };

    const updatePointer = (ev: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
    };

    const onPointerDown = (ev: PointerEvent) => {
      pointerDownPos = { x: ev.clientX, y: ev.clientY };
      flyTargetRef.current = null;
    };

    const onPointerMove = (ev: PointerEvent) => {
      updatePointer(ev);
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObject(earthMesh, false);
      if (hits.length > 0) {
        setHoverCoord(vec3ToLatLng(hits[0].point, _scratchLatLng));
      } else {
        setHoverCoord(null);
      }
    };

    const onPointerUp = (ev: PointerEvent) => {
      const moved = Math.hypot(ev.clientX - pointerDownPos.x, ev.clientY - pointerDownPos.y);
      if (moved > 6) return;

      updatePointer(ev);
      raycaster.setFromCamera(pointer, camera);

      if (challengeRef.current && onGuessRef.current) {
        const earthHit = raycaster.intersectObject(earthMesh, false);
        if (earthHit.length > 0) {
          const ll = vec3ToLatLng(earthHit[0].point, _scratchLatLng);
          latLngToVec3(ll.lat, ll.lng, 1.02, guessPinMesh.position);
          guessPinMesh.visible = true;
          const distKm = haversineKm(
            ll.lat,
            ll.lng,
            challengeRef.current.lat,
            challengeRef.current.lng
          );
          onGuessRef.current(ll.lat, ll.lng, distKm);
        }
        return;
      }

      const pinHits = raycaster.intersectObjects(pinMeshes, false);
      if (pinHits.length > 0) {
        const pin = pinHits[0].object.userData?.pin as GlobePin | undefined;
        if (pin) {
          setActivePin(pin);
          onSelectPinRef.current?.(pin);
          flyTargetRef.current = {
            pos: latLngToVec3(pin.lat, pin.lng, 1.95),
            active: true,
          };
        }
      }
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointermove', onPointerMove);
    renderer.domElement.addEventListener('pointerup', onPointerUp);

    let stageW = width;
    let stageH = height;
    const ro = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = Math.max(entry.contentRect.width, 300);
        const h = Math.max(entry.contentRect.height, 340);
        stageW = w;
        stageH = h;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
        if (composer) composer.setSize(w, h);
        if (bloomPass) bloomPass.setSize(w, h);
      }
    });
    ro.observe(host);

    // Pacing helper for Software WebGL
    const rawGl = isSoftwareGl ? renderer.getContext() : null;
    const isWebGL2 = typeof WebGL2RenderingContext !== 'undefined' && rawGl instanceof WebGL2RenderingContext;
    let disposed = false;
    let rafId = 0;
    let paceTimerId = 0;
    let prevMs = performance.now();
    let elapsed = 0;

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
      const nowMs = performance.now();
      const dt = Math.min(0.05, Math.max(0.001, (nowMs - prevMs) / 1000));
      prevMs = nowMs;
      elapsed += dt;

      const isDark = themeRef.current === 'dark';
      stars.visible = isDark;
      atmosMat.uniforms.glowColor.value.setHex(isDark ? 0x22d3ee : 0x3b82f6);
      cloudMesh.visible = cloudsRef.current;
      if (cloudsRef.current) {
        cloudMesh.rotation.y += dt * 0.014;
      }

      if (dayNightRef.current) {
        const sunLng = (12 - utcHourRef.current) * 15;
        latLngToVec3(12, sunLng, 6, _sunDirScratch);
        sunLight.position.copy(_sunDirScratch);
        earthUniforms.uSunDir.value.copy(_sunDirScratch).normalize();
        earthUniforms.uDayNightMix.value = 1.0;
        ambientLight.intensity = isDark ? 0.16 : 0.34;
        sunLight.intensity = 2.4;
      } else {
        earthUniforms.uDayNightMix.value = 0.0;
        ambientLight.intensity = 1.25;
        sunLight.intensity = 0.9;
      }

      tectonicGroup.visible = tectonicEnabledRef.current;
      arcsGroup.visible = arcsEnabledRef.current;

      if (arcsEnabledRef.current) {
        for (const p of arcPulses) {
          const u = (elapsed * p.speed + p.offset) % 1;
          p.curve.getPoint(u, _pulsePointScratch);
          p.mesh.position.copy(_pulsePointScratch);
        }
      }

      // Smooth frame-rate-independent damping fly-to
      if (flyTargetRef.current?.active) {
        const targetPos = flyTargetRef.current.pos;
        camera.position.x = THREE.MathUtils.damp(camera.position.x, targetPos.x, 6.2, dt);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, targetPos.y, 6.2, dt);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, targetPos.z, 6.2, dt);
        if (camera.position.distanceTo(targetPos) < 0.025) {
          flyTargetRef.current.active = false;
        }
      }

      controls.autoRotate = autoRotateRef.current;
      controls.autoRotateSpeed = 0.65;
      controls.update();

      // Update projected HTML badge coordinates without React re-renders
      _camNorm.copy(camera.position).normalize();
      const visibleBadges = badgePinsRef.current;
      for (let i = 0; i < visibleBadges.length; i++) {
        const bp = visibleBadges[i];
        const el = badgeElsRef.current[bp.id];
        if (!el) continue;
        latLngToVec3(bp.lat, bp.lng, 1.03, _pinWorldPos);
        _pinNorm.copy(_pinWorldPos).normalize();
        const facing = _pinNorm.dot(_camNorm);
        if (facing < 0.22) {
          el.style.opacity = '0';
          el.style.pointerEvents = 'none';
          continue;
        }
        _projVec.copy(_pinWorldPos).project(camera);
        if (_projVec.z > 1) {
          el.style.opacity = '0';
          el.style.pointerEvents = 'none';
          continue;
        }
        const sx = (_projVec.x * 0.5 + 0.5) * stageW;
        const sy = (-_projVec.y * 0.5 + 0.5) * stageH;
        el.style.opacity = String(THREE.MathUtils.clamp((facing - 0.22) * 3.5, 0, 0.96));
        el.style.pointerEvents = 'auto';
        el.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0) translate(-50%, -125%)`;
      }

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
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      controls.dispose();
      composer?.dispose();
      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh || obj instanceof THREE.Line || obj instanceof THREE.Points) {
          obj.geometry.dispose();
          if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
          else obj.material.dispose();
        }
      });
      loadedTextures.forEach((tex) => tex.dispose());
      envTarget.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === host) {
        host.removeChild(renderer.domElement);
      }
    };
  }, [effectivePins]);

  // GMT/IST Time Calculator math
  const istMinutesOffset = Math.round(calcLng * 4);
  const gmtHoursDiff = (istMinutesOffset / 60).toFixed(2);
  const solarLocalMinutes = ((Math.round(utcHour * 60) + istMinutesOffset) % 1440 + 1440) % 1440;
  const localHH = String(Math.floor(solarLocalMinutes / 60)).padStart(2, '0');
  const localMM = String(solarLocalMinutes % 60).padStart(2, '0');

  return (
    <div className="space-y-3">
      {/* 3D WebGL Canvas Stage */}
      <div className="relative rounded-2xl overflow-hidden border border-[var(--border-strong)] bg-gradient-to-b from-[#061228] to-[#020814]">
        <div
          ref={hostRef}
          className={`w-full h-[400px] sm:h-[475px] ${challengeTarget ? 'cursor-crosshair' : 'cursor-grab active:cursor-grabbing'}`}
        />

        {/* Projected 3D Landmark Pin Badges (updated directly in rAF without blur) */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          {badgePins.map((bp) => (
            <button
              key={bp.id}
              ref={(node) => {
                badgeElsRef.current[bp.id] = node;
              }}
              type="button"
              onClick={() => {
                setActivePin(bp);
                onSelectPinRef.current?.(bp);
                flyTargetRef.current = {
                  pos: latLngToVec3(bp.lat, bp.lng, 1.92),
                  active: true,
                };
              }}
              style={{ opacity: 0 }}
              className="absolute top-0 left-0 px-2 py-0.5 rounded-md bg-[#090B11]/95 text-slate-100 border border-white/20 text-[10px] font-display font-bold shadow-md hover:border-amber-400 cursor-pointer whitespace-nowrap transition-opacity"
            >
              {bp.labelEn.split('(')[0].trim()}
            </button>
          ))}
        </div>

        {/* Live Coordinate Telemetry & Quick Fly-To Bar */}
        <div className="pointer-events-none absolute top-3 left-3 right-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-2.5 py-1 rounded-lg bg-[#090B11]/95 text-slate-100 text-[11px] font-mono-num border border-white/15">
              {hoverCoord
                ? `${Math.abs(hoverCoord.lat).toFixed(1)}°${hoverCoord.lat >= 0 ? 'N' : 'S'}, ${Math.abs(hoverCoord.lng).toFixed(1)}°${hoverCoord.lng >= 0 ? 'E' : 'W'}`
                : 'Drag to rotate · Scroll to zoom · Click any pin'}
            </span>
            {challengeTarget && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-rose-600/95 text-slate-50 text-xs font-bold shadow">
                <Target className="w-3.5 h-3.5" />
                Find on Globe: {challengeTarget.labelEn || challengeTarget.labelHi}
              </span>
            )}
          </div>

          {onSwitchTo2D && (
            <button
              type="button"
              onClick={onSwitchTo2D}
              className="pointer-events-auto inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg accent-btn text-[11px] font-bold shadow cursor-pointer"
            >
              <MapIcon className="w-3.5 h-3.5" />
              2D Terrain Map
            </button>
          )}
        </div>

        {/* Selected Pin Callout (solid dark obsidian surface, zero backdrop-blur) */}
        {activePin && (
          <div className="absolute bottom-3 left-3 right-3 sm:right-auto sm:max-w-sm rounded-xl bg-[#090B11]/95 text-slate-100 p-3 border border-white/20 shadow-lg space-y-1">
            <div className="flex items-center justify-between gap-2">
              <div className="font-display font-bold text-xs text-amber-300">{activePin.labelEn}</div>
              <button
                type="button"
                onClick={() => setActivePin(null)}
                className="text-[11px] text-slate-400 hover:text-slate-100 cursor-pointer"
              >
                Close
              </button>
            </div>
            <p className="font-hindi text-[11px] text-slate-200 leading-relaxed">{activePin.detailHi}</p>
          </div>
        )}
      </div>

      {/* Collapsible Bottom Cockpit Dock */}
      <div className="atlas-surface-alt rounded-2xl border border-[var(--border-subtle)] overflow-hidden">
        <div className="px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)]">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                flyTargetRef.current = { pos: latLngToVec3(22, 79, 2.2), active: true };
              }}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg atlas-surface text-[11px] font-bold cursor-pointer border border-[var(--border-subtle)]"
            >
              <Compass className="w-3.5 h-3.5 text-[var(--accent-primary)]" />
              India (22°N 79°E)
            </button>
            <button
              type="button"
              onClick={() => {
                flyTargetRef.current = { pos: latLngToVec3(12, 45, 3.2), active: true };
              }}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg atlas-surface text-[11px] font-semibold cursor-pointer border border-[var(--border-subtle)]"
            >
              <Globe2 className="w-3.5 h-3.5 text-sky-400" />
              World Horizon
            </button>
            <button
              type="button"
              onClick={() => {
                flyTargetRef.current = { pos: latLngToVec3(15, 140, 2.7), active: true };
              }}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg atlas-surface text-[11px] font-semibold cursor-pointer border border-[var(--border-subtle)]"
            >
              <Flame className="w-3.5 h-3.5 text-orange-500" />
              Ring of Fire
            </button>
          </div>

          <button
            type="button"
            onClick={() => setDockOpen((v) => !v)}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold text-[var(--accent-primary)] hover:bg-rose-500/10 cursor-pointer"
          >
            Cockpit Controls
            {dockOpen ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>
        </div>

        {dockOpen && (
          <div className="p-3 space-y-3">
            {/* Layer Toggles */}
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setDayNightMode((v) => !v)}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap cursor-pointer ${
                  dayNightMode
                    ? 'bg-amber-500/20 text-amber-700 dark:text-amber-300 border border-amber-500/40'
                    : 'atlas-surface'
                }`}
              >
                {dayNightMode ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
                Day/Night City Lights
              </button>

              <button
                type="button"
                onClick={() => setCloudsEnabled((v) => !v)}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap cursor-pointer ${
                  cloudsEnabled
                    ? 'bg-sky-500/20 text-sky-700 dark:text-sky-300 border border-sky-500/40'
                    : 'atlas-surface'
                }`}
              >
                Cloud Layer
              </button>

              <button
                type="button"
                onClick={() => setArcsEnabled((v) => !v)}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap cursor-pointer ${
                  arcsEnabled
                    ? 'bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 border border-emerald-500/40'
                    : 'atlas-surface'
                }`}
              >
                <Waves className="w-3.5 h-3.5" />
                Monsoon & Currents
              </button>

              <button
                type="button"
                onClick={() => setTectonicEnabled((v) => !v)}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap cursor-pointer ${
                  tectonicEnabled
                    ? 'bg-orange-500/20 text-orange-700 dark:text-orange-300 border border-orange-500/40'
                    : 'atlas-surface'
                }`}
              >
                <Target className="w-3.5 h-3.5" />
                Tectonic Plates
              </button>

              <button
                type="button"
                onClick={() => setAutoRotate((v) => !v)}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap cursor-pointer ${
                  autoRotate ? 'accent-btn' : 'atlas-surface'
                }`}
              >
                <RotateCcw className="w-3.5 h-3.5" />
                {autoRotate ? 'Rotating' : 'Auto-Rotate'}
              </button>
            </div>

            {/* Live GMT ↔ IST Sliders */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs pt-1 border-t border-[var(--border-subtle)]">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between font-semibold">
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-amber-500" />
                    Solar / UTC Time (Terminator):
                  </span>
                  <span className="font-mono-num font-bold text-[var(--accent-primary)]">
                    UTC {String(Math.floor(utcHour)).padStart(2, '0')}:
                    {String(Math.round((utcHour % 1) * 60)).padStart(2, '0')}
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={23.75}
                  step={0.25}
                  value={utcHour}
                  onChange={(e) => setUtcHour(Number(e.target.value))}
                  aria-label="UTC Solar Hour"
                  className="w-full accent-amber-500 cursor-pointer"
                />
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between font-semibold">
                  <span>Longitude Time Calculator:</span>
                  <span className="font-mono-num font-bold text-emerald-600 dark:text-emerald-400">
                    {calcLng}°{calcLng >= 0 ? 'E' : 'W'} = GMT{calcLng >= 0 ? '+' : ''}
                    {gmtHoursDiff}h ({localHH}:{localMM})
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="range"
                    min={-180}
                    max={180}
                    step={2.5}
                    value={calcLng}
                    onChange={(e) => setCalcLng(Number(e.target.value))}
                    aria-label="Longitude Time Calculator"
                    className="flex-1 accent-rose-500 cursor-pointer"
                  />
                  <button
                    type="button"
                    onClick={() => setCalcLng(82.5)}
                    className="px-2 py-1 rounded accent-soft-badge font-mono-num text-[11px] font-bold cursor-pointer whitespace-nowrap"
                  >
                    82.5°E (IST)
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
