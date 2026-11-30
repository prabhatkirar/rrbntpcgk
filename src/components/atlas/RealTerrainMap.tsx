import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';

if (typeof window !== 'undefined') {
  const setUrl =
    maplibregl.setWorkerUrl ??
    (maplibregl as unknown as { default?: { setWorkerUrl?: (u: string) => void } }).default?.setWorkerUrl;
  if (typeof setUrl === 'function') {
    setUrl('/atlas/maplibre-gl-worker.js');
  }
}
import {
  Layers,
  Ruler,
  EyeOff,
  Eye,
  Mountain,
  Waves,
  Landmark,
  Globe2,
  Route,
  SlidersHorizontal,
  Target,
} from 'lucide-react';
import {
  HISTORY_ROUTES,
  INDIA_RIVER_SYSTEMS,
  INDIA_SPECIAL_LANDMARKS,
  MOUNTAIN_PASSES,
  type MapLayerKind,
} from '../../data/visualAtlasCatalog';
import { haversineKm } from './ThreeDGlobeCanvas';

export type BasemapMode = 'offline_relief' | 'satellite' | 'topo' | 'osm';

export interface MapSelectedFeature {
  id: string;
  nameHi: string;
  nameEn: string;
  subtitleHi: string;
  detailHi: string;
  lat: number;
  lng: number;
  elevationM?: number;
  wikiQuery?: string;
}

interface Props {
  theme: 'light' | 'dark';
  activeLayerPreset?: MapLayerKind;
  focusCoords?: { lat: number; lng: number; zoom?: number };
  yearFilter?: number | null;
  challengeTarget?: { labelHi?: string; labelEn?: string; lat: number; lng: number } | null;
  onChallengeGuess?: (lat: number, lng: number, distKm: number) => void;
  onSelectFeature?: (f: MapSelectedFeature) => void;
  onSwitchTo3D?: () => void;
}

function buildBasemapStyle(
  mode: BasemapMode,
  theme: 'light' | 'dark'
): maplibregl.StyleSpecification {
  const isDark = theme === 'dark';
  const bg = mode === 'offline_relief' ? (isDark ? '#061529' : '#cfe2f5') : '#0b1628';

  const sources: maplibregl.StyleSpecification['sources'] = {};
  const layers: maplibregl.LayerSpecification[] = [
    {
      id: 'background',
      type: 'background',
      paint: { 'background-color': bg },
    },
  ];

  if (mode === 'satellite') {
    sources.satellite = {
      type: 'raster',
      tiles: [
        'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
      ],
      tileSize: 256,
      attribution: 'Esri World Imagery',
    };
    layers.push({ id: 'sat-raster', type: 'raster', source: 'satellite' });
  } else if (mode === 'topo') {
    sources.topo = {
      type: 'raster',
      tiles: ['https://tile.opentopomap.org/{z}/{x}/{y}.png'],
      tileSize: 256,
      attribution: 'OpenTopoMap (CC-BY-SA)',
    };
    layers.push({ id: 'topo-raster', type: 'raster', source: 'topo' });
  } else if (mode === 'osm') {
    sources.osm = {
      type: 'raster',
      tiles: ['https://tile.openstreetmap.org/{z}/{x}/{y}.png'],
      tileSize: 256,
      attribution: 'OpenStreetMap',
    };
    layers.push({ id: 'osm-raster', type: 'raster', source: 'osm' });
  }

  return {
    version: 8,
    sources,
    layers,
  };
}

export const RealTerrainMap: React.FC<Props> = ({
  theme,
  activeLayerPreset = 'india_frontiers',
  focusCoords,
  yearFilter = null,
  challengeTarget,
  onChallengeGuess,
  onSelectFeature,
  onSwitchTo3D,
}) => {
  const mapHostRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const markersRef = useRef<maplibregl.Marker[]>([]);

  const [basemap, setBasemap] = useState<BasemapMode>('offline_relief');
  const [showPasses, setShowPasses] = useState(activeLayerPreset === 'himalaya_passes');
  const [showRivers, setShowRivers] = useState(
    activeLayerPreset === 'india_rivers_dams' || activeLayerPreset === 'himalaya_passes'
  );
  const [showLandmarks, setShowLandmarks] = useState(true);
  const [showRoutes, setShowRoutes] = useState(activeLayerPreset === 'history_sites');
  const [showTectonic, setShowTectonic] = useState(activeLayerPreset === 'tectonic_volcanoes');

  const [rulerMode, setRulerMode] = useState(false);
  const [rulerPts, setRulerPts] = useState<{ lat: number; lng: number }[]>([]);
  const [hideLabelsQuiz, setHideLabelsQuiz] = useState(false);
  const [revealedQuizIds, setRevealedQuizIds] = useState<Record<string, boolean>>({});
  const [curtainMode, setCurtainMode] = useState(false);
  const [curtainPct, setCurtainPct] = useState(50);

  const [selectedFeature, setSelectedFeature] = useState<MapSelectedFeature | null>(null);
  const [cursorCoords, setCursorCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [mapReady, setMapReady] = useState(false);

  // Sync preset when chapter changes
  useEffect(() => {
    setShowPasses(activeLayerPreset === 'himalaya_passes');
    setShowRivers(
      activeLayerPreset === 'india_rivers_dams' || activeLayerPreset === 'himalaya_passes'
    );
    setShowRoutes(activeLayerPreset === 'history_sites');
    setShowTectonic(activeLayerPreset === 'tectonic_volcanoes');
    setShowLandmarks(true);
  }, [activeLayerPreset]);

  const challengeRef = useRef(challengeTarget);
  const rulerRef = useRef(rulerMode);
  const onGuessRef = useRef(onChallengeGuess);
  const onSelectRef = useRef(onSelectFeature);

  useEffect(() => {
    challengeRef.current = challengeTarget;
  }, [challengeTarget]);
  useEffect(() => {
    rulerRef.current = rulerMode;
  }, [rulerMode]);
  useEffect(() => {
    onGuessRef.current = onChallengeGuess;
  }, [onChallengeGuess]);
  useEffect(() => {
    onSelectRef.current = onSelectFeature;
  }, [onSelectFeature]);

  // Initialize MapLibre instance
  useEffect(() => {
    const container = mapHostRef.current;
    if (!container) return;

    const map = new maplibregl.Map({
      container,
      style: buildBasemapStyle(basemap, theme),
      center: [focusCoords?.lng ?? 80.5, focusCoords?.lat ?? 22.8],
      zoom: focusCoords?.zoom ?? 4.1,
      minZoom: 1.4,
      maxZoom: 14,
      attributionControl: false,
    });
    map.addControl(new maplibregl.NavigationControl({ showCompass: true }), 'top-right');
    mapRef.current = map;

    const loadVectorOverlays = async () => {
      try {
        const [worldRes, indiaRes, riversRes, tecRes] = await Promise.all([
          fetch('/atlas/world-countries.geojson').then((r) => r.json()),
          fetch('/atlas/india-states.geojson').then((r) => r.json()),
          fetch('/atlas/india-rivers.geojson').then((r) => r.json()),
          fetch('/atlas/tectonic-plates.geojson').then((r) => r.json()),
        ]);

        const isDark = theme === 'dark';
        const isSatOrTopo = basemap === 'satellite' || basemap === 'topo';

        if (!map.getSource('world-countries')) {
          map.addSource('world-countries', { type: 'geojson', data: worldRes });
          map.addLayer({
            id: 'world-fill',
            type: 'fill',
            source: 'world-countries',
            paint: {
              'fill-color': isDark ? '#10213e' : '#e4ebf5',
              'fill-opacity': isSatOrTopo ? 0.04 : 0.92,
            },
          });
          map.addLayer({
            id: 'world-border',
            type: 'line',
            source: 'world-countries',
            paint: {
              'line-color': isDark ? 'rgba(148,163,184,0.38)' : 'rgba(51,65,85,0.35)',
              'line-width': 0.9,
            },
          });
        }

        if (!map.getSource('india-states')) {
          map.addSource('india-states', { type: 'geojson', data: indiaRes });
          map.addLayer({
            id: 'india-fill',
            type: 'fill',
            source: 'india-states',
            paint: {
              'fill-color': isDark ? '#16355e' : '#d5e5f7',
              'fill-opacity': isSatOrTopo ? 0.08 : 0.88,
            },
          });
          map.addLayer({
            id: 'india-borders',
            type: 'line',
            source: 'india-states',
            paint: {
              'line-color': isSatOrTopo
                ? '#facc15'
                : isDark
                  ? '#38bdf8'
                  : '#1d4ed8',
              'line-width': 1.25,
            },
          });
        }

        // Tropic of Cancer & 82.5°E IST Meridian
        if (!map.getSource('ref-lines')) {
          map.addSource('ref-lines', {
            type: 'geojson',
            data: {
              type: 'FeatureCollection',
              features: [
                {
                  type: 'Feature',
                  properties: { name: 'Tropic of Cancer (23.5°N)' },
                  geometry: {
                    type: 'LineString',
                    coordinates: [
                      [65, 23.5],
                      [99, 23.5],
                    ],
                  },
                },
                {
                  type: 'Feature',
                  properties: { name: 'IST Standard Meridian (82.5°E)' },
                  geometry: {
                    type: 'LineString',
                    coordinates: [
                      [82.5, 5],
                      [82.5, 36],
                    ],
                  },
                },
              ],
            },
          });
          map.addLayer({
            id: 'ref-lines-layer',
            type: 'line',
            source: 'ref-lines',
            paint: {
              'line-color': '#f59e0b',
              'line-width': 2,
              'line-dasharray': [4, 3],
            },
          });
        }

        // Natural Earth + Exam Rivers
        if (!map.getSource('ne-rivers')) {
          map.addSource('ne-rivers', { type: 'geojson', data: riversRes });
          map.addLayer({
            id: 'ne-rivers-layer',
            type: 'line',
            source: 'ne-rivers',
            layout: { visibility: 'visible' },
            paint: {
              'line-color': '#0ea5e9',
              'line-width': 1.8,
              'line-opacity': 0.78,
            },
          });
        }

        // Curated Exam Major River Systems
        if (!map.getSource('exam-rivers')) {
          map.addSource('exam-rivers', {
            type: 'geojson',
            data: {
              type: 'FeatureCollection',
              features: INDIA_RIVER_SYSTEMS.map((r) => ({
                type: 'Feature',
                properties: {
                  id: r.id,
                  nameHi: r.nameEn,
                  origin: r.origin,
                  lengthKm: r.lengthKm,
                  examTrick: r.examTrick,
                },
                geometry: {
                  type: 'LineString',
                  coordinates: r.coords,
                },
              })),
            },
          });
          map.addLayer({
            id: 'exam-rivers-layer',
            type: 'line',
            source: 'exam-rivers',
            paint: {
              'line-color': '#22d3ee',
              'line-width': 3.2,
              'line-opacity': 0.92,
            },
          });
        }

        // Tectonic plates
        if (!map.getSource('tectonic-plates')) {
          map.addSource('tectonic-plates', { type: 'geojson', data: tecRes });
          map.addLayer({
            id: 'tectonic-layer',
            type: 'line',
            source: 'tectonic-plates',
            layout: { visibility: 'none' },
            paint: {
              'line-color': '#f97316',
              'line-width': 2.2,
            },
          });
        }

        // Historical Campaign Routes
        if (!map.getSource('history-routes')) {
          map.addSource('history-routes', {
            type: 'geojson',
            data: {
              type: 'FeatureCollection',
              features: HISTORY_ROUTES.map((hr) => ({
                type: 'Feature',
                properties: {
                  id: hr.id,
                  titleHi: hr.titleEn,
                  color: hr.color,
                  yearNumeric: hr.yearNumeric,
                },
                geometry: {
                  type: 'LineString',
                  coordinates: hr.waypoints.map((w) => [w.lng, w.lat]),
                },
              })),
            },
          });
          map.addLayer({
            id: 'history-routes-layer',
            type: 'line',
            source: 'history-routes',
            layout: { visibility: 'none' },
            paint: {
              'line-color': ['get', 'color'],
              'line-width': 3.2,
              'line-dasharray': [2, 1.5],
            },
          });
        }

        // Ruler line source
        if (!map.getSource('ruler-line')) {
          map.addSource('ruler-line', {
            type: 'geojson',
            data: { type: 'FeatureCollection', features: [] },
          });
          map.addLayer({
            id: 'ruler-line-layer',
            type: 'line',
            source: 'ruler-line',
            paint: {
              'line-color': '#f43f5e',
              'line-width': 2.5,
              'line-dasharray': [3, 2],
            },
          });
        }

        setMapReady(true);
      } catch {
        setMapReady(true);
      }
    };

    map.on('load', () => {
      void loadVectorOverlays();
    });

    // Silently ignore offline external tile errors so offline vector base stays crisp
    map.on('error', () => {});

    map.on('mousemove', (ev: maplibregl.MapMouseEvent) => {
      setCursorCoords({ lat: ev.lngLat.lat, lng: ev.lngLat.lng });
    });

    map.on('click', (ev: maplibregl.MapMouseEvent) => {
      const { lat, lng } = ev.lngLat;
      if (challengeRef.current && onGuessRef.current) {
        const distKm = haversineKm(
          lat,
          lng,
          challengeRef.current.lat,
          challengeRef.current.lng
        );
        onGuessRef.current(lat, lng, distKm);
        return;
      }
      if (rulerRef.current) {
        setRulerPts((prev) => (prev.length >= 2 ? [{ lat, lng }] : [...prev, { lat, lng }]));
      }
    });

    return () => {
      markersRef.current.forEach((m) => m.remove());
      markersRef.current = [];
      map.remove();
      mapRef.current = null;
      setMapReady(false);
    };
  }, [basemap, theme]);

  // Smooth FlyTo on focusCoords change
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !focusCoords) return;
    map.flyTo({
      center: [focusCoords.lng, focusCoords.lat],
      zoom: focusCoords.zoom ?? 4.6,
      duration: 950,
    });
  }, [focusCoords?.lat, focusCoords?.lng, focusCoords?.zoom]);

  // Sync visibility layers
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady) return;
    const setVis = (id: string, visible: boolean) => {
      if (map.getLayer(id)) {
        map.setLayoutProperty(id, 'visibility', visible ? 'visible' : 'none');
      }
    };
    setVis('ne-rivers-layer', showRivers);
    setVis('exam-rivers-layer', showRivers);
    setVis('tectonic-layer', showTectonic);
    setVis('history-routes-layer', showRoutes);
  }, [mapReady, showRivers, showTectonic, showRoutes]);

  // Update ruler GeoJSON line
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady) return;
    const src = map.getSource('ruler-line') as maplibregl.GeoJSONSource | undefined;
    if (!src) return;
    if (rulerPts.length === 2) {
      src.setData({
        type: 'FeatureCollection',
        features: [
          {
            type: 'Feature',
            properties: {},
            geometry: {
              type: 'LineString',
              coordinates: [
                [rulerPts[0].lng, rulerPts[0].lat],
                [rulerPts[1].lng, rulerPts[1].lat],
              ],
            },
          },
        ],
      });
    } else {
      src.setData({ type: 'FeatureCollection', features: [] });
    }
  }, [mapReady, rulerPts]);

  // Sync clickable HTML markers for Passes, Landmarks, and History Waypoints
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady) return;

    markersRef.current.forEach((m) => m.remove());
    markersRef.current = [];

    const addPin = (
      id: string,
      lat: number,
      lng: number,
      badge: string,
      bgColor: string,
      feature: MapSelectedFeature
    ) => {
      const el = document.createElement('button');
      el.type = 'button';
      el.className =
        'px-1.5 py-0.5 rounded-md text-[10px] font-bold shadow-md border border-white/70 transition-transform hover:scale-110 cursor-pointer whitespace-nowrap';
      el.style.backgroundColor = bgColor;
      el.style.color = '#f8fafc';
      const revealed = !hideLabelsQuiz || revealedQuizIds[id];
      el.textContent = revealed ? badge : '?';

      el.addEventListener('click', (e) => {
        e.stopPropagation();
        if (challengeRef.current && onGuessRef.current) {
          const dist = haversineKm(
            lat,
            lng,
            challengeRef.current.lat,
            challengeRef.current.lng
          );
          onGuessRef.current(lat, lng, dist);
          return;
        }
        if (hideLabelsQuiz) {
          setRevealedQuizIds((prev) => ({ ...prev, [id]: true }));
        }
        setSelectedFeature(feature);
        onSelectRef.current?.(feature);
      });

      const marker = new maplibregl.Marker({ element: el })
        .setLngLat([lng, lat])
        .addTo(map);
      markersRef.current.push(marker);
    };

    if (showPasses) {
      for (const p of MOUNTAIN_PASSES) {
        addPin(
          p.id,
          p.lat,
          p.lng,
          p.nameEn,
          '#b45309',
          {
            id: p.id,
            nameHi: `${p.nameEn} (${p.elevationM} m)`,
            nameEn: `${p.nameEn} (${p.elevationM} m)`,
            subtitleHi: `${p.stateOrUt} · ${p.connects}`,
            detailHi: p.examFact,
            lat: p.lat,
            lng: p.lng,
            elevationM: p.elevationM,
            wikiQuery: p.nameEn,
          }
        );
      }
    }

    if (showLandmarks) {
      const filtered = INDIA_SPECIAL_LANDMARKS.filter((l) => {
        if (activeLayerPreset === 'india_frontiers') {
          return l.layer === 'india_frontiers';
        }
        if (activeLayerPreset === 'parks_ramsar_soils') {
          return l.layer === 'parks_ramsar_soils';
        }
        if (activeLayerPreset === 'tectonic_volcanoes') {
          return l.layer === 'tectonic_volcanoes';
        }
        if (activeLayerPreset === 'history_sites') {
          return l.layer === 'history_sites' || l.layer === 'unesco_static';
        }
        if (activeLayerPreset === 'unesco_static') {
          return l.layer === 'unesco_static';
        }
        return true;
      });
      for (const l of filtered) {
        addPin(
          l.id,
          l.lat,
          l.lng,
          l.nameEn.split('(')[0].trim().slice(0, 18),
          l.layer === 'parks_ramsar_soils'
            ? '#059669'
            : l.layer === 'tectonic_volcanoes'
              ? '#dc2626'
              : '#e11d48',
          {
            id: l.id,
            nameHi: l.nameEn,
            nameEn: l.nameEn,
            subtitleHi: `${l.lat.toFixed(2)}°N, ${l.lng.toFixed(2)}°E`,
            detailHi: l.detailHi,
            lat: l.lat,
            lng: l.lng,
            wikiQuery: l.wikiQuery,
          }
        );
      }
    }

    if (showRoutes) {
      for (const hr of HISTORY_ROUTES) {
        if (yearFilter !== null && hr.yearNumeric > yearFilter + 120) continue;
        hr.waypoints.forEach((wp, idx) => {
          addPin(
            `${hr.id}_${idx}`,
            wp.lat,
            wp.lng,
            `${idx + 1}. ${wp.nameEn.split('(')[0].trim()}`,
            hr.color,
            {
              id: `${hr.id}_${idx}`,
              nameHi: `${wp.nameEn} (${wp.year})`,
              nameEn: `${wp.nameEn} (${wp.year})`,
              subtitleHi: hr.titleEn,
              detailHi: wp.noteHi,
              lat: wp.lat,
              lng: wp.lng,
              wikiQuery: wp.nameEn.split('(')[0].trim(),
            }
          );
        });
      }
    }
  }, [
    mapReady,
    showPasses,
    showLandmarks,
    showRoutes,
    activeLayerPreset,
    hideLabelsQuiz,
    revealedQuizIds,
    yearFilter,
  ]);

  const rulerDistanceKm = useMemo(() => {
    if (rulerPts.length !== 2) return null;
    return haversineKm(rulerPts[0].lat, rulerPts[0].lng, rulerPts[1].lat, rulerPts[1].lng);
  }, [rulerPts]);

  // Top 8 highest passes for Elevation Profile chart when Passes layer active
  const elevationPasses = useMemo(
    () => [...MOUNTAIN_PASSES].sort((a, b) => b.elevationM - a.elevationM).slice(0, 8),
    []
  );

  return (
    <div className="space-y-3">
      {/* Basemap & Interactive Layers Toolbar */}
      <div className="atlas-surface-alt rounded-xl p-2.5 border border-[var(--border-subtle)] space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          {/* Basemap Switcher */}
          <div className="flex flex-wrap items-center gap-1">
            {[
              { id: 'offline_relief', label: 'Offline Vector' },
              { id: 'satellite', label: 'Satellite' },
              { id: 'topo', label: 'Topo Relief' },
              { id: 'osm', label: 'Street Map' },
            ].map((b) => (
              <button
                key={b.id}
                type="button"
                onClick={() => setBasemap(b.id as BasemapMode)}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap cursor-pointer ${
                  basemap === b.id
                    ? 'accent-btn'
                    : 'atlas-surface text-[var(--ink-secondary)]'
                }`}
              >
                {b.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                setRulerMode((v) => !v);
                setRulerPts([]);
              }}
              className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                rulerMode ? 'bg-rose-600 text-slate-50' : 'atlas-surface'
              }`}
              title="Click two points on the map to measure distance"
            >
              <Ruler className="w-3.5 h-3.5" />
              Distance Ruler
            </button>

            <button
              type="button"
              onClick={() => {
                setHideLabelsQuiz((v) => !v);
                setRevealedQuizIds({});
              }}
              className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                hideLabelsQuiz
                  ? 'bg-amber-500/20 text-amber-700 dark:text-amber-300 border border-amber-500/40'
                  : 'atlas-surface'
              }`}
            >
              {hideLabelsQuiz ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              Hide Pins (?) Quiz
            </button>

            <button
              type="button"
              onClick={() => setCurtainMode((v) => !v)}
              className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                curtainMode ? 'bg-amber-600 text-slate-50' : 'atlas-surface'
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              Curtain Wipe
            </button>

            {onSwitchTo3D && (
              <button
                type="button"
                onClick={onSwitchTo3D}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg accent-btn text-xs font-bold cursor-pointer"
              >
                <Globe2 className="w-3.5 h-3.5" />
                3D Globe
              </button>
            )}
          </div>
        </div>

        {/* Overlay Toggles */}
        <div className="flex flex-wrap items-center gap-1.5 pt-1 border-t border-[var(--border-subtle)]">
          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[var(--ink-muted)] mr-1">
            <Layers className="w-3.5 h-3.5" /> Layers:
          </span>
          <button
            type="button"
            onClick={() => setShowPasses((v) => !v)}
            className={`inline-flex items-center gap-1 px-2 py-1 rounded text-[11px] font-bold cursor-pointer ${
              showPasses ? 'bg-amber-600 text-slate-50' : 'atlas-surface'
            }`}
          >
            <Mountain className="w-3 h-3" /> 30+ Passes
          </button>
          <button
            type="button"
            onClick={() => setShowRivers((v) => !v)}
            className={`inline-flex items-center gap-1 px-2 py-1 rounded text-[11px] font-bold cursor-pointer ${
              showRivers ? 'bg-sky-600 text-slate-50' : 'atlas-surface'
            }`}
          >
            <Waves className="w-3 h-3" /> Rivers & Dams
          </button>
          <button
            type="button"
            onClick={() => setShowLandmarks((v) => !v)}
            className={`inline-flex items-center gap-1 px-2 py-1 rounded text-[11px] font-bold cursor-pointer ${
              showLandmarks ? 'bg-emerald-600 text-slate-50' : 'atlas-surface'
            }`}
          >
            <Landmark className="w-3 h-3" /> Parks / Ramsar / Sites
          </button>
          <button
            type="button"
            onClick={() => setShowRoutes((v) => !v)}
            className={`inline-flex items-center gap-1 px-2 py-1 rounded text-[11px] font-bold cursor-pointer ${
              showRoutes ? 'accent-btn' : 'atlas-surface'
            }`}
          >
            <Route className="w-3 h-3" /> History Trails
          </button>
          <button
            type="button"
            onClick={() => setShowTectonic((v) => !v)}
            className={`inline-flex items-center gap-1 px-2 py-1 rounded text-[11px] font-bold cursor-pointer ${
              showTectonic ? 'bg-orange-600 text-slate-50' : 'atlas-surface'
            }`}
          >
            <Target className="w-3 h-3" /> Tectonic Plates
          </button>
        </div>
      </div>

      {/* Map Canvas Container */}
      <div className="relative rounded-2xl overflow-hidden border border-[var(--border-strong)]">
        <div
          ref={mapHostRef}
          className={`w-full h-[400px] sm:h-[470px] ${
            challengeTarget || rulerMode ? 'cursor-crosshair' : ''
          }`}
        />

        {/* Before/After Curtain Wipe Overlay (Physical vs Political comparison legend & split filter) */}
        {curtainMode && (
          <>
            <div
              className="pointer-events-none absolute inset-y-0 left-0 bg-amber-900/12 border-r-2 border-amber-400"
              style={{ width: `${curtainPct}%` }}
            >
              <span className="inline-block m-3 px-2 py-0.5 rounded bg-[#090B11]/90 text-amber-300 text-[10px] font-bold">
                Physical & Latitude Layer ({curtainPct}%)
              </span>
            </div>
            <input
              type="range"
              min={10}
              max={90}
              value={curtainPct}
              onChange={(e) => setCurtainPct(Number(e.target.value))}
              aria-label="Curtain comparison slider"
              className="absolute bottom-12 left-4 right-4 z-20 accent-amber-400 cursor-ew-resize"
            />
          </>
        )}

        {/* Live Telemetry & Ruler Badge */}
        <div className="pointer-events-none absolute top-3 left-3 flex flex-wrap items-center gap-2 z-10">
          <span className="px-2.5 py-1 rounded-lg bg-[#090B11]/95 text-slate-100 text-[11px] font-mono-num border border-white/15">
            {cursorCoords
              ? `${cursorCoords.lat.toFixed(2)}°N, ${cursorCoords.lng.toFixed(2)}°E`
              : 'MapLibre Real Vector Atlas'}
          </span>

          {rulerMode && (
            <span className="px-2.5 py-1 rounded-lg bg-rose-600/95 text-slate-50 text-xs font-bold">
              {rulerPts.length === 0
                ? 'Ruler: Pick point A'
                : rulerPts.length === 1
                  ? 'Ruler: Pick point B'
                  : `Distance = ${Math.round(rulerDistanceKm || 0)} km`}
            </span>
          )}

          {challengeTarget && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-rose-600/95 text-slate-50 text-xs font-bold shadow">
              <Target className="w-3.5 h-3.5" />
              Find on Map: {challengeTarget.labelEn || challengeTarget.labelHi}
            </span>
          )}
        </div>

        {/* Selected Pin Inspector Floating Card */}
        {selectedFeature && (
          <div className="absolute bottom-3 left-3 right-3 sm:right-auto sm:max-w-md z-20 rounded-xl bg-[#090B11]/95 text-slate-100 p-3.5 border border-white/20 space-y-1.5 shadow-xl">
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="font-display font-bold text-sm text-amber-300">
                  {selectedFeature.nameEn}
                </div>
                <div className="text-[11px] text-slate-300">{selectedFeature.subtitleHi}</div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedFeature(null)}
                className="text-xs text-slate-400 hover:text-slate-100 cursor-pointer"
              >
                Close
              </button>
            </div>
            <p className="font-hindi text-xs text-slate-200 leading-relaxed">
              {selectedFeature.detailHi}
            </p>
          </div>
        )}
      </div>

      {/* Elevation Profile Chart for Himalayan Passes when Passes Layer is Active */}
      {showPasses && (
        <div className="atlas-surface-alt rounded-xl p-3 space-y-2">
          <div className="flex items-center justify-between text-xs font-bold">
            <span className="inline-flex items-center gap-1.5 text-amber-600 dark:text-amber-400">
              <Mountain className="w-4 h-4" />
              Himalayan Pass Elevation Profile (Meters)
            </span>
            <span className="text-[11px] text-[var(--ink-muted)]">Click any bar to fly</span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2 pt-1">
            {elevationPasses.map((p) => {
              const heightPct = Math.max(25, Math.round((p.elevationM / 5900) * 100));
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    mapRef.current?.flyTo({ center: [p.lng, p.lat], zoom: 7.5, duration: 900 });
                    setSelectedFeature({
                      id: p.id,
                      nameHi: `${p.nameEn} (${p.elevationM} m)`,
                      nameEn: `${p.nameEn} (${p.elevationM} m)`,
                      subtitleHi: `${p.stateOrUt} · ${p.connects}`,
                      detailHi: p.examFact,
                      lat: p.lat,
                      lng: p.lng,
                      elevationM: p.elevationM,
                    });
                  }}
                  className="atlas-surface rounded-lg p-2 flex flex-col justify-end text-left hover:border-amber-500/60 transition-colors cursor-pointer h-28"
                >
                  <div className="flex-1 flex items-end w-full">
                    <div
                      className="w-full rounded-t bg-gradient-to-t from-amber-600 to-rose-400"
                      style={{ height: `${heightPct}%` }}
                    />
                  </div>
                  <div className="font-mono-num text-[10px] font-bold text-amber-600 dark:text-amber-300 mt-1">
                    {p.elevationM}m
                  </div>
                  <div className="text-[10px] font-semibold truncate w-full">
                    {p.nameEn.replace(' Pass', '')}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
