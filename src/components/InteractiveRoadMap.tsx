import { useEffect, useRef, useState } from 'react';
import {
  APIProvider,
  Map as GoogleMap,
  useMap,
  useMapsLibrary,
} from '@vis.gl/react-google-maps';
import {
  ChevronRight,
  Compass,
  ExternalLink,
  Fuel,
  Hotel,
  Loader2,
  MapPin,
  Navigation,
  RefreshCw,
  Utensils,
} from 'lucide-react';
import {
  DESTINATIONS,
  Destination,
  GOING_WAYPOINTS,
  GoingWaypoint,
  TRIP_SUMMARY,
} from '../data/tripData';
import DestinationArtwork from './DestinationArtwork';

type RouteMode = 'going' | 'return' | 'both';

interface InteractiveRoadMapProps {
  onSelectDestination: (destination: Destination) => void;
}

interface GoingPinMeta {
  waypoint: GoingWaypoint;
  address: string;
}

interface ReturnPinMeta {
  order: number;
  name: string;
  subtitle: string;
  address: string;
  destination?: Destination;
}

const GOING_ROUTE_PINS: GoingPinMeta[] = [
  { waypoint: GOING_WAYPOINTS[0], address: 'Silwani, Madhya Pradesh, India' },
  { waypoint: GOING_WAYPOINTS[2], address: 'Sagar, Madhya Pradesh, India' },
  { waypoint: GOING_WAYPOINTS[4], address: 'Jhansi, Uttar Pradesh, India' },
  { waypoint: GOING_WAYPOINTS[6], address: 'Agra, Uttar Pradesh, India' },
  { waypoint: GOING_WAYPOINTS[8], address: 'Murthal, Sonipat, Haryana, India' },
  { waypoint: GOING_WAYPOINTS[10], address: 'Karnal, Haryana, India' },
  { waypoint: GOING_WAYPOINTS[12], address: 'Ludhiana, Punjab, India' },
  { waypoint: GOING_WAYPOINTS[14], address: 'Pathankot, Punjab, India' },
  { waypoint: GOING_WAYPOINTS[17], address: 'Jammu, Jammu and Kashmir, India' },
  { waypoint: GOING_WAYPOINTS[19], address: 'Katra, Jammu and Kashmir, India' },
];

const RETURN_ROUTE_PINS: ReturnPinMeta[] = [
  {
    order: 1,
    name: 'Katra (Vaishno Devi)',
    subtitle: 'Wapsi Start · Day 4',
    address: 'Katra, Jammu and Kashmir, India',
    destination: DESTINATIONS[0],
  },
  {
    order: 2,
    name: 'Jammu',
    subtitle: 'Katra se 47 km · Bahu Fort & Kaladi',
    address: 'Jammu, Jammu and Kashmir, India',
    destination: DESTINATIONS[1],
  },
  {
    order: 3,
    name: 'Rishikesh',
    subtitle: 'Jammu se 605 km · Ram Jhula & Ganga Aarti',
    address: 'Rishikesh, Uttarakhand, India',
    destination: DESTINATIONS[2],
  },
  {
    order: 4,
    name: 'Neelkanth Mahadev',
    subtitle: 'Rishikesh se 20 km Pahadi Detour',
    address: 'Neelkanth Mahadev Temple, Uttarakhand, India',
    destination: DESTINATIONS[3],
  },
  {
    order: 5,
    name: 'Haridwar',
    subtitle: 'Rishikesh se 33 km · Har Ki Pauri',
    address: 'Haridwar, Uttarakhand, India',
    destination: DESTINATIONS[4],
  },
  {
    order: 6,
    name: 'Fatehpur Sikri',
    subtitle: 'Haridwar se 429 km · Buland Darwaza',
    address: 'Fatehpur Sikri, Uttar Pradesh, India',
    destination: DESTINATIONS[5],
  },
  {
    order: 7,
    name: 'Agra',
    subtitle: 'Fatehpur Sikri se 37 km · Taj Mahal',
    address: 'Agra, Uttar Pradesh, India',
    destination: DESTINATIONS[6],
  },
  {
    order: 8,
    name: 'Mathura',
    subtitle: 'Agra se 62 km · Shri Krishna Janmabhoomi',
    address: 'Mathura, Uttar Pradesh, India',
    destination: DESTINATIONS[7],
  },
  {
    order: 9,
    name: 'Vrindavan',
    subtitle: 'Mathura se 16 km · Banke Bihari & Prem Mandir',
    address: 'Vrindavan, Uttar Pradesh, India',
    destination: DESTINATIONS[8],
  },
  {
    order: 10,
    name: 'Gwalior',
    subtitle: 'Vrindavan se 185 km · Gwalior Fort & Palace',
    address: 'Gwalior, Madhya Pradesh, India',
    destination: DESTINATIONS[9],
  },
  {
    order: 11,
    name: 'Datia',
    subtitle: 'Gwalior se 79 km · Maa Pitambara Peeth',
    address: 'Datia, Madhya Pradesh, India',
    destination: DESTINATIONS[10],
  },
  {
    order: 12,
    name: 'Orchha',
    subtitle: 'Datia se 48 km · Ram Raja Mandir & Chhatris',
    address: 'Orchha, Madhya Pradesh, India',
    destination: DESTINATIONS[11],
  },
  {
    order: 13,
    name: 'Silwani (Ghar Wapsi)',
    subtitle: 'Orchha se 387 km · Day 13 Home',
    address: 'Silwani, Madhya Pradesh, India',
  },
];

interface LiveRouteStats {
  distanceKm: number;
  durationText: string;
}

interface CachedRouteEntry {
  route: google.maps.routes.Route;
  stats: LiveRouteStats;
}

function formatDuration(durationMillis?: number | null): string {
  if (!durationMillis || durationMillis <= 0) return '';
  const totalMinutes = Math.round(durationMillis / 60000);
  const hours = Math.floor(totalMinutes / 60);
  const mins = totalMinutes % 60;
  return `${hours}h ${mins}m`;
}

function isQuotaError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err);
  return (
    msg.includes('OVER_QUERY_LIMIT') ||
    msg.includes('RESOURCE_EXHAUSTED') ||
    msg.includes('Quota') ||
    msg.includes('429')
  );
}

interface LiveRoutesLayerProps {
  routeMode: RouteMode;
  focusRequest: { kind: 'going' | 'return'; index: number; seq: number } | null;
  fitTrigger: number;
  onPinClick: (kind: 'going' | 'return', index: number) => void;
  onStatsUpdate: (kind: 'going' | 'return', stats: LiveRouteStats) => void;
  onStatusChange: (loading: boolean, error: string | null) => void;
}

function LiveRoutesLayer({
  routeMode,
  focusRequest,
  fitTrigger,
  onPinClick,
  onStatsUpdate,
  onStatusChange,
}: LiveRoutesLayerProps) {
  const map = useMap();
  const routesLib = useMapsLibrary('routes');
  const markerLib = useMapsLibrary('marker');
  const coreLib = useMapsLibrary('core');

  // Imperative overlay refs (never stored in React state to avoid infinite re-renders)
  const polylinesRef = useRef<google.maps.Polyline[]>([]);
  const markersRef = useRef<google.maps.marker.AdvancedMarkerElement[]>([]);
  const markerPositionsRef = useRef<
    Record<string, google.maps.LatLng | google.maps.LatLngLiteral>
  >({});

  // In-memory route cache for the current browser session so switching Going/Return/Both never re-fetches
  const routeCacheRef = useRef<Record<'going' | 'return', CachedRouteEntry | null>>({
    going: null,
    return: null,
  });
  const inFlightRef = useRef<
    Record<'going' | 'return', Promise<CachedRouteEntry | null> | null>
  >({
    going: null,
    return: null,
  });
  const failedKindRef = useRef<Record<'going' | 'return', boolean>>({
    going: false,
    return: false,
  });

  // Callback refs to keep useEffect dependencies strictly primitive
  const onPinClickRef = useRef(onPinClick);
  const onStatsUpdateRef = useRef(onStatsUpdate);
  const onStatusChangeRef = useRef(onStatusChange);

  useEffect(() => {
    onPinClickRef.current = onPinClick;
    onStatsUpdateRef.current = onStatsUpdate;
    onStatusChangeRef.current = onStatusChange;
  });

  // Focus camera smoothly on a specific stop when user taps a chip below the map
  useEffect(() => {
    if (!focusRequest || !map) return;
    const key = `${focusRequest.kind}-${focusRequest.index}`;
    const pos = markerPositionsRef.current[key];
    if (pos) {
      map.panTo(pos);
      const currentZoom = map.getZoom() ?? 6;
      if (currentZoom < 9) {
        map.setZoom(9);
      }
    }
  }, [focusRequest, map]);

  // Fit bounds on demand when user clicks "Poora Route Fit Karein"
  useEffect(() => {
    if (fitTrigger === 0 || !map || !coreLib) return;
    const bounds = new coreLib.LatLngBounds();
    let hasBounds = false;
    const activeKinds: Array<'going' | 'return'> =
      routeMode === 'both' ? ['going', 'return'] : [routeMode];

    activeKinds.forEach((k) => {
      const cached = routeCacheRef.current[k];
      if (cached?.route.viewport) {
        bounds.union(cached.route.viewport);
        hasBounds = true;
      }
    });
    if (hasBounds) {
      map.fitBounds(bounds, 44);
    }
  }, [fitTrigger, map, coreLib, routeMode]);

  // Compute and render live Google Maps Routes + Numbered AdvancedMarkers
  useEffect(() => {
    if (!map || !routesLib || !markerLib || !coreLib) return;

    let cancelled = false;

    const clearOverlays = () => {
      polylinesRef.current.forEach((p) => p.setMap(null));
      polylinesRef.current = [];
      markersRef.current.forEach((m) => {
        m.map = null;
      });
      markersRef.current = [];
      markerPositionsRef.current = {};
    };

    const fetchRouteForKind = async (
      kind: 'going' | 'return',
    ): Promise<CachedRouteEntry | null> => {
      if (routeCacheRef.current[kind]) {
        return routeCacheRef.current[kind];
      }
      if (failedKindRef.current[kind]) {
        return null;
      }
      if (inFlightRef.current[kind]) {
        return inFlightRef.current[kind];
      }

      const addresses =
        kind === 'going'
          ? GOING_ROUTE_PINS.map((p) => p.address)
          : RETURN_ROUTE_PINS.map((p) => p.address);

      const request: google.maps.routes.ComputeRoutesRequest = {
        origin: addresses[0],
        destination: addresses[addresses.length - 1],
        intermediates: addresses.slice(1, -1).map((location) => ({ location })),
        travelMode: 'DRIVING',
        fields: ['path', 'distanceMeters', 'durationMillis', 'viewport', 'legs'],
      };

      const promise = routesLib.Route.computeRoutes(request)
        .then((res) => {
          inFlightRef.current[kind] = null;
          const primaryRoute = res?.routes?.[0];
          if (!primaryRoute) return null;
          const stats: LiveRouteStats = {
            distanceKm: Math.round((primaryRoute.distanceMeters ?? 0) / 1000),
            durationText: formatDuration(primaryRoute.durationMillis),
          };
          const entry: CachedRouteEntry = { route: primaryRoute, stats };
          routeCacheRef.current[kind] = entry;
          onStatsUpdateRef.current(kind, stats);
          return entry;
        })
        .catch((err: unknown) => {
          inFlightRef.current[kind] = null;
          failedKindRef.current[kind] = true;
          if (isQuotaError(err)) {
            window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
          }
          throw err;
        });

      inFlightRef.current[kind] = promise;
      return promise;
    };

    const render = async () => {
      const kindsToRender: Array<'going' | 'return'> =
        routeMode === 'both' ? ['going', 'return'] : [routeMode];

      const needsFetch = kindsToRender.some((k) => !routeCacheRef.current[k]);
      if (needsFetch) {
        onStatusChangeRef.current(true, null);
      }

      try {
        const entries = await Promise.all(kindsToRender.map((k) => fetchRouteForKind(k)));
        if (cancelled) return;

        clearOverlays();

        const combinedBounds = new coreLib.LatLngBounds();
        let hasBounds = false;

        for (let idx = 0; idx < kindsToRender.length; idx++) {
          const kind = kindsToRender[idx];
          const entry = entries[idx];
          if (!entry) continue;

          const { route } = entry;
          const strokeColor = kind === 'going' ? '#15614B' : '#D95D1E';

          // Draw real Google Maps highway polylines
          const polylines = route.createPolylines();
          polylines.forEach((polyline) => {
            polyline.setOptions({
              strokeColor,
              strokeOpacity: routeMode === 'both' ? 0.85 : 0.95,
              strokeWeight: routeMode === 'both' ? 5 : 6,
              zIndex: kind === 'return' ? 20 : 10,
            });
            polyline.setMap(map);
          });
          polylinesRef.current.push(...polylines);

          if (route.viewport) {
            combinedBounds.union(route.viewport);
            hasBounds = true;
          }

          // Create clickable numbered AdvancedMarkerElement pins via native route helper
          const pinMetaList = kind === 'going' ? GOING_ROUTE_PINS : RETURN_ROUTE_PINS;

          const markers = await route.createWaypointAdvancedMarkers(
            (defaultOptions, details) => {
              const markerIdx = details.index;
              const isStart = markerIdx === 0;
              const isEnd = markerIdx === details.totalMarkers - 1;
              const pinLabel =
                kind === 'going'
                  ? GOING_ROUTE_PINS[markerIdx]?.waypoint.name ?? `Stop ${markerIdx + 1}`
                  : RETURN_ROUTE_PINS[markerIdx]?.name ?? `Stop ${markerIdx + 1}`;

              const pinBg = isStart
                ? '#181D24'
                : isEnd
                  ? '#B91C1C'
                  : kind === 'going'
                    ? '#15614B'
                    : '#D95D1E';

              const pin = new markerLib.PinElement({
                glyphText: String(markerIdx + 1),
                glyphColor: '#FFFFFF',
                background: pinBg,
                borderColor: '#FFFFFF',
                scale: isStart || isEnd ? 1.15 : 1.0,
              });

              return {
                ...defaultOptions,
                title: pinLabel,
                map,
                content: pin,
                zIndex: isStart || isEnd ? 40 : kind === 'return' ? 30 : 20,
              };
            },
          );

          if (cancelled) {
            markers.forEach((m) => {
              m.map = null;
            });
            return;
          }

          markers.forEach((marker, mIdx) => {
            if (marker.position) {
              markerPositionsRef.current[`${kind}-${mIdx}`] = marker.position;
            }
            if (mIdx < pinMetaList.length) {
              // Standard 'click' event works reliably on weekly channel (CF7)
              marker.addListener('click', () => {
                onPinClickRef.current(kind, mIdx);
                if (marker.position) {
                  map.panTo(marker.position);
                }
              });
            }
          });
          markersRef.current.push(...markers);
        }

        if (hasBounds) {
          map.fitBounds(combinedBounds, 44);
        }

        onStatusChangeRef.current(false, null);
      } catch (err: unknown) {
        if (cancelled) return;
        console.error('Routes API render error:', err);
        onStatusChangeRef.current(
          false,
          'Live route load nahi ho paya — network check karein ya niche Google Maps link kholein.',
        );
      }
    };

    void render();

    return () => {
      cancelled = true;
    };
  }, [map, routesLib, markerLib, coreLib, routeMode]);

  // Clean up overlays only on component unmount
  useEffect(() => {
    return () => {
      polylinesRef.current.forEach((p) => p.setMap(null));
      polylinesRef.current = [];
      markersRef.current.forEach((m) => {
        m.map = null;
      });
      markersRef.current = [];
    };
  }, []);

  return null;
}

export default function InteractiveRoadMap({ onSelectDestination }: InteractiveRoadMapProps) {
  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined;

  const [routeMode, setRouteMode] = useState<RouteMode>('going');
  const [selectedGoingIdx, setSelectedGoingIdx] = useState<number>(4); // Murthal/Sonipat default
  const [selectedReturnIdx, setSelectedReturnIdx] = useState<number>(2); // Rishikesh default
  const [lastClickedKind, setLastClickedKind] = useState<'going' | 'return'>('going');
  const [focusRequest, setFocusRequest] = useState<{
    kind: 'going' | 'return';
    index: number;
    seq: number;
  } | null>(null);
  const [fitTrigger, setFitTrigger] = useState<number>(0);

  const [mapLoading, setMapLoading] = useState<boolean>(false);
  const [mapError, setMapError] = useState<string | null>(null);
  const [liveStats, setLiveStats] = useState<
    Record<'going' | 'return', LiveRouteStats | null>
  >({
    going: null,
    return: null,
  });

  const handleModeSwitch = (mode: RouteMode) => {
    setRouteMode(mode);
    if (mode === 'going') setLastClickedKind('going');
    if (mode === 'return') setLastClickedKind('return');
  };

  const handlePinSelect = (kind: 'going' | 'return', index: number, panMap = false) => {
    setLastClickedKind(kind);
    if (kind === 'going') {
      setSelectedGoingIdx(index);
    } else {
      setSelectedReturnIdx(index);
    }
    if (panMap) {
      setFocusRequest((prev) => ({ kind, index, seq: (prev?.seq ?? 0) + 1 }));
    }
  };

  const activeKind: 'going' | 'return' =
    routeMode === 'both' ? lastClickedKind : routeMode;

  const selectedGoingPin = GOING_ROUTE_PINS[selectedGoingIdx] ?? GOING_ROUTE_PINS[0];
  const selectedReturnPin = RETURN_ROUTE_PINS[selectedReturnIdx] ?? RETURN_ROUTE_PINS[0];

  const mapsLinkForQuery = (q: string) =>
    `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;

  return (
    <section id="road-map" className="scroll-mt-20 space-y-5">
      {/* Header + 3-Way Route Switcher (Going | Return | Both) */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-xs font-medium text-[#15614B]">
            Live Google Maps Route · Jaane ka + Wapsi Aane ka Circuit
          </p>
          <h2 className="mt-1 text-2xl font-bold tracking-tight text-[#181D24] sm:text-3xl">
            Actual Road Map: Jaana (1,406 km) aur Aana (1,948 km)
          </h2>
          <p className="mt-1.5 max-w-2xl text-sm text-[#4B5563]">
            Niche diye buttons se <strong>Jaane ka Rasta</strong>, <strong>Wapsi Aane ka Ghumna</strong>, ya <strong>Dono Raste Ek Saath</strong> real Google Map par dekhein. Kisi bhi number pin par tap karein!
          </p>
        </div>

        {/* 3-Mode Segmented Control */}
        <div
          role="tablist"
          aria-label="Route Direction Selector"
          className="grid grid-cols-3 rounded-xl bg-[#E8ECF0] p-1 sm:inline-flex"
        >
          <button
            role="tab"
            type="button"
            aria-selected={routeMode === 'going'}
            onClick={() => handleModeSwitch('going')}
            className={`min-h-[44px] whitespace-nowrap rounded-lg px-3 py-2 text-xs font-semibold transition-colors sm:px-4 sm:text-sm ${
              routeMode === 'going'
                ? 'bg-[#15614B] text-white shadow-sm'
                : 'text-[#374151] hover:text-[#181D24]'
            }`}
          >
            Jaane ka (1,406 km)
          </button>
          <button
            role="tab"
            type="button"
            aria-selected={routeMode === 'return'}
            onClick={() => handleModeSwitch('return')}
            className={`min-h-[44px] whitespace-nowrap rounded-lg px-3 py-2 text-xs font-semibold transition-colors sm:px-4 sm:text-sm ${
              routeMode === 'return'
                ? 'bg-[#D95D1E] text-white shadow-sm'
                : 'text-[#374151] hover:text-[#181D24]'
            }`}
          >
            Wapsi Aana (1,948 km)
          </button>
          <button
            role="tab"
            type="button"
            aria-selected={routeMode === 'both'}
            onClick={() => handleModeSwitch('both')}
            className={`min-h-[44px] whitespace-nowrap rounded-lg px-3 py-2 text-xs font-semibold transition-colors sm:px-4 sm:text-sm ${
              routeMode === 'both'
                ? 'bg-[#181D24] text-white shadow-sm'
                : 'text-[#374151] hover:text-[#181D24]'
            }`}
          >
            Dono Raste
          </button>
        </div>
      </div>

      {/* Main Split: Live Google Map (Left/Top) + Interactive Stop Details Panel (Right/Bottom) */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:items-start">
        {/* LIVE INTERACTIVE GOOGLE MAP CANVAS */}
        <div className="overflow-hidden rounded-2xl border border-[#DCE2E8] bg-white lg:col-span-8">
          {/* Map Top Legend & Controls Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#ECEFF3] px-4 py-3">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-medium text-[#374151]">
              {(routeMode === 'going' || routeMode === 'both') && (
                <span className="inline-flex items-center gap-1.5">
                  <span className="inline-block h-2.5 w-5 rounded-full bg-[#15614B]" />
                  <span>
                    Jaane ka: Silwani → Katra (
                    {liveStats.going
                      ? `${liveStats.going.distanceKm.toLocaleString('en-IN')} km · ${liveStats.going.durationText}`
                      : '1,406 km · 22h 39m'}
                    )
                  </span>
                </span>
              )}
              {(routeMode === 'return' || routeMode === 'both') && (
                <span className="inline-flex items-center gap-1.5">
                  <span className="inline-block h-2.5 w-5 rounded-full bg-[#D95D1E]" />
                  <span>
                    Wapsi Aana: Katra → Silwani (
                    {liveStats.return
                      ? `${liveStats.return.distanceKm.toLocaleString('en-IN')} km · ${liveStats.return.durationText}`
                      : '1,948 km · 12 Stops'}
                    )
                  </span>
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={() => setFitTrigger((c) => c + 1)}
              className="inline-flex min-h-[36px] items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#DCE2E8] bg-[#FAFBFD] px-3 py-1 text-xs font-semibold text-[#181D24] transition-colors hover:border-[#181D24]"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>Fit Full Route</span>
            </button>
          </div>

          {/* Explicit Height Map Container (CF2 compliance) */}
          <div className="relative h-[420px] w-full bg-[#E8EEF3] sm:h-[500px] lg:h-[560px]">
            {apiKey ? (
              <APIProvider apiKey={apiKey} language="en" region="IN">
                <GoogleMap
                  mapId="DEMO_MAP_ID"
                  internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
                  defaultCenter={{ lat: 28.1, lng: 77.4 }}
                  defaultZoom={5}
                  gestureHandling="cooperative"
                  mapTypeControl={true}
                  streetViewControl={false}
                  fullscreenControl={true}
                  className="h-full w-full"
                >
                  <LiveRoutesLayer
                    routeMode={routeMode}
                    focusRequest={focusRequest}
                    fitTrigger={fitTrigger}
                    onPinClick={(kind, idx) => handlePinSelect(kind, idx, false)}
                    onStatsUpdate={(kind, stats) =>
                      setLiveStats((prev) => ({ ...prev, [kind]: stats }))
                    }
                    onStatusChange={(loading, error) => {
                      setMapLoading(loading);
                      setMapError(error);
                    }}
                  />
                </GoogleMap>
              </APIProvider>
            ) : (
              <div className="flex h-full flex-col items-center justify-center p-6 text-center">
                <p className="text-sm font-semibold text-[#181D24]">
                  Google Maps API key abhi load nahi hui hai.
                </p>
                <p className="mt-1 text-xs text-[#5B6675]">
                  Page refresh karein ya niche diye gaye direct Google Maps route links use karein.
                </p>
              </div>
            )}

            {/* Loading Overlay */}
            {mapLoading && (
              <div className="pointer-events-none absolute left-3 top-3 z-10 inline-flex items-center gap-2 rounded-xl bg-white/95 px-3.5 py-2 text-xs font-semibold text-[#181D24] shadow-md backdrop-blur-sm">
                <Loader2 className="h-4 w-4 animate-spin text-[#D95D1E]" />
                <span>Real highway road calculate ho raha hai...</span>
              </div>
            )}

            {/* Error Notice */}
            {mapError && !mapLoading && (
              <div className="absolute bottom-3 left-3 right-3 z-10 rounded-xl border border-[#F2C9A8] bg-[#FFF8F2]/95 px-3.5 py-2.5 text-xs font-medium text-[#7C2D12] shadow-sm">
                {mapError}
              </div>
            )}
          </div>

          {/* Horizontal Quick Pin Jumper Strip directly below the map */}
          <div className="border-t border-[#ECEFF3] bg-[#FAFBFD] px-4 py-3">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-semibold text-[#181D24]">
                {activeKind === 'going'
                  ? 'Jaane ke Main Pins (Tap karke map par zoom karein):'
                  : 'Wapsi Aane ke 13 Pins (Tap karke map par zoom karein):'}
              </p>
              {routeMode === 'both' && (
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setLastClickedKind('going')}
                    className={`rounded-md px-2 py-1 text-[11px] font-semibold ${
                      lastClickedKind === 'going'
                        ? 'bg-[#15614B] text-white'
                        : 'text-[#4B5563] hover:text-[#181D24]'
                    }`}
                  >
                    Jaane Pins
                  </button>
                  <button
                    type="button"
                    onClick={() => setLastClickedKind('return')}
                    className={`rounded-md px-2 py-1 text-[11px] font-semibold ${
                      lastClickedKind === 'return'
                        ? 'bg-[#D95D1E] text-white'
                        : 'text-[#4B5563] hover:text-[#181D24]'
                    }`}
                  >
                    Wapsi Pins
                  </button>
                </div>
              )}
            </div>

            <div className="no-scrollbar mt-2.5 flex items-center gap-2 overflow-x-auto pb-1">
              {activeKind === 'going'
                ? GOING_ROUTE_PINS.map((pin, idx) => {
                    const isSelected = idx === selectedGoingIdx;
                    return (
                      <button
                        key={pin.waypoint.id}
                        type="button"
                        onClick={() => handlePinSelect('going', idx, true)}
                        className={`min-h-[40px] shrink-0 whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                          isSelected
                            ? 'bg-[#15614B] text-white'
                            : 'border border-[#DCE2E8] bg-white text-[#374151] hover:border-[#15614B]'
                        }`}
                      >
                        <span className="mr-1.5 font-mono opacity-80">{idx + 1}.</span>
                        {pin.waypoint.name.replace(' (Start)', '').replace(' (Mata Vaishno Devi)', '')}
                      </button>
                    );
                  })
                : RETURN_ROUTE_PINS.map((pin, idx) => {
                    const isSelected = idx === selectedReturnIdx;
                    return (
                      <button
                        key={pin.name}
                        type="button"
                        onClick={() => handlePinSelect('return', idx, true)}
                        className={`min-h-[40px] shrink-0 whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                          isSelected
                            ? 'bg-[#D95D1E] text-white'
                            : 'border border-[#DCE2E8] bg-white text-[#374151] hover:border-[#D95D1E]'
                        }`}
                      >
                        <span className="mr-1.5 font-mono opacity-80">{pin.order}.</span>
                        {pin.name}
                      </button>
                    );
                  })}
            </div>
          </div>
        </div>

        {/* RIGHT INSPECTOR CARD FOR THE SELECTED MAP PIN */}
        <div className="space-y-4 lg:col-span-4">
          {activeKind === 'going' ? (
            <div className="rounded-2xl border border-[#DCE2E8] bg-white p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-mono text-xs font-semibold text-[#15614B] tabular-nums">
                    Jaane ka Pin #{selectedGoingIdx + 1} · {selectedGoingPin.waypoint.highway} ·{' '}
                    {selectedGoingPin.waypoint.approxKmFromStart.toLocaleString('en-IN')} km
                  </p>
                  <h3 className="mt-1 text-xl font-bold text-[#181D24]">
                    {selectedGoingPin.waypoint.name}
                  </h3>
                  <p className="text-xs text-[#5B6675]">{selectedGoingPin.waypoint.state}</p>
                </div>
                <a
                  href={mapsLinkForQuery(selectedGoingPin.waypoint.mapsQuery)}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${selectedGoingPin.waypoint.name} open in Google Maps`}
                  className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-[#DCE2E8] text-[#181D24] transition-colors hover:bg-[#F3F5F8]"
                >
                  <ExternalLink className="h-4 w-4" />
                </a>
              </div>

              {selectedGoingPin.waypoint.haltRole && (
                <p className="mt-3 text-sm font-semibold text-[#B44610]">
                  {selectedGoingPin.waypoint.haltRole}
                </p>
              )}

              <div className="mt-4 space-y-3 border-t border-[#ECEFF3] pt-4 text-xs text-[#374151]">
                {selectedGoingPin.waypoint.foodStop && (
                  <div className="flex gap-2.5">
                    <Utensils className="mt-0.5 h-4 w-4 shrink-0 text-[#D95D1E]" />
                    <div>
                      <p className="font-semibold text-[#181D24]">Kya Khayein</p>
                      <p className="mt-0.5 leading-relaxed text-[#4B5563]">
                        {selectedGoingPin.waypoint.foodStop}
                      </p>
                      {selectedGoingPin.waypoint.foodPrice && (
                        <p className="mt-0.5 font-mono font-semibold text-[#15614B]">
                          {selectedGoingPin.waypoint.foodPrice}
                        </p>
                      )}
                    </div>
                  </div>
                )}

                {selectedGoingPin.waypoint.facilities && (
                  <div className="flex gap-2.5">
                    <Fuel className="mt-0.5 h-4 w-4 shrink-0 text-[#15614B]" />
                    <div>
                      <p className="font-semibold text-[#181D24]">Fuel, Washroom &amp; Stay</p>
                      <p className="mt-0.5 leading-relaxed text-[#4B5563]">
                        {selectedGoingPin.waypoint.facilities}
                      </p>
                    </div>
                  </div>
                )}

                {selectedGoingPin.waypoint.tip && (
                  <div className="rounded-xl bg-[#F4F6F8] p-3 leading-relaxed">
                    <span className="font-semibold text-[#181D24]">Driver Tip: </span>
                    {selectedGoingPin.waypoint.tip}
                  </div>
                )}
              </div>

              <div className="mt-4 flex flex-col gap-2 border-t border-[#ECEFF3] pt-4">
                <a
                  href={TRIP_SUMMARY.googleMapsOnwardUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[#15614B] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#104D3B]"
                >
                  <Navigation className="h-4 w-4 shrink-0" />
                  <span>Google Maps App: Jaane ka Route</span>
                </a>
                <button
                  type="button"
                  onClick={() => handleModeSwitch('return')}
                  className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-[#DCE2E8] bg-white px-4 py-2 text-xs font-semibold text-[#D95D1E] transition-colors hover:border-[#D95D1E]"
                >
                  <Compass className="h-4 w-4 shrink-0" />
                  <span>Ab Wapsi Aane ka Map Dekhein →</span>
                </button>
              </div>
            </div>
          ) : (
            /* RETURN CIRCUIT SELECTED STOP CARD */
            <div className="overflow-hidden rounded-2xl border border-[#DCE2E8] bg-white">
              {selectedReturnPin.destination ? (
                <>
                  <DestinationArtwork
                    destination={selectedReturnPin.destination}
                    className="h-44 w-full"
                  />
                  <div className="p-5">
                    <p className="font-mono text-xs font-semibold text-[#D95D1E] tabular-nums">
                      Wapsi Pin #{selectedReturnPin.order} ·{' '}
                      {selectedReturnPin.destination.prevStopName} se{' '}
                      {selectedReturnPin.destination.kmFromPrev.toLocaleString('en-IN')} km
                    </p>
                    <h3 className="mt-1 text-xl font-bold text-[#181D24]">
                      {selectedReturnPin.destination.name}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-[#4B5563]">
                      {selectedReturnPin.destination.shortSummary}
                    </p>

                    <div className="mt-4 space-y-2.5 border-t border-[#ECEFF3] pt-3.5 text-xs text-[#374151]">
                      <div className="flex items-start gap-2">
                        <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#D95D1E]" />
                        <span>
                          <strong>Must See: </strong>
                          {selectedReturnPin.destination.places
                            .map((p) => p.name.split('(')[0].trim())
                            .join(', ')}
                        </span>
                      </div>
                      <div className="flex items-start gap-2">
                        <Utensils className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#15614B]" />
                        <span>
                          <strong>Famous Food: </strong>
                          {selectedReturnPin.destination.famousFood[0].dish} (
                          {selectedReturnPin.destination.famousFood[0].priceRange})
                        </span>
                      </div>
                      <div className="flex items-start gap-2">
                        <Hotel className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#5B6675]" />
                        <span className="font-mono text-[11px] tabular-nums">
                          {selectedReturnPin.destination.stay.budgetPrice}
                        </span>
                      </div>
                    </div>

                    <div className="mt-4 flex flex-col gap-2 border-t border-[#ECEFF3] pt-4">
                      <button
                        type="button"
                        onClick={() => onSelectDestination(selectedReturnPin.destination!)}
                        className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[#D95D1E] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#B84B14]"
                      >
                        <span>Full Guide, Tickets &amp; Food Prices</span>
                        <ChevronRight className="h-4 w-4 shrink-0" />
                      </button>
                      <a
                        href={TRIP_SUMMARY.googleMapsReturnUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-[#DCE2E8] bg-white px-4 py-2 text-xs font-semibold text-[#181D24] transition-colors hover:border-[#181D24]"
                      >
                        <Navigation className="h-4 w-4 shrink-0" />
                        <span>Google Maps App: Wapsi Circuit</span>
                      </a>
                    </div>
                  </div>
                </>
              ) : (
                <div className="p-5">
                  <p className="font-mono text-xs font-semibold text-[#15614B] tabular-nums">
                    Wapsi Pin #13 · Orchha se 387 km · Day 13
                  </p>
                  <h3 className="mt-1 text-xl font-bold text-[#181D24]">
                    Silwani — Surakshit Ghar Wapsi!
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-[#4B5563]">
                    Orchha → Jhansi Bypass → Lalitpur → Sagar (lunch &amp; chai break) → Jaisinagar → Silwani. Poora shortest round trip lagbhag{' '}
                    <strong className="font-mono text-[#181D24]">3,354 km</strong>.
                  </p>
                  <a
                    href={TRIP_SUMMARY.googleMapsReturnUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-4 inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[#D95D1E] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#B84B14]"
                  >
                    <Navigation className="h-4 w-4 shrink-0" />
                    <span>Google Maps App: Wapsi Circuit</span>
                  </a>
                </div>
              )}
            </div>
          )}

          {/* Compact 160 km Savings + Night Halt Note */}
          <div className="rounded-2xl border border-[#DCE2E8] bg-[#181D24] p-4 text-white">
            <p className="font-mono text-[11px] font-medium text-[#F5B076] tabular-nums">
              160 km Bachat · 1,406 km Shortest vs 1,566 km Bhopal
            </p>
            <p className="mt-1 text-xs leading-relaxed text-[#CBD5E1]">
              Jaate waqt <strong className="text-white">Ludhiana (1,025 km)</strong> ya{' '}
              <strong className="text-white">Pathankot (1,195 km)</strong> me raat rukein. Wapsi me poora 12-city sightseeing circuit aaram se 11 din me cover karein!
            </p>
          </div>
        </div>
      </div>

      {/* Compact Horizontal Summary of All 20 Going Towns (clean reference without vertical timeline clutter) */}
      <div className="rounded-2xl border border-[#DCE2E8] bg-white p-4 sm:p-5">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
          <h3 className="text-sm font-bold text-[#181D24]">
            Jaane ke Saare 20 Shehar / Highway Corridor (Silwani → Katra)
          </h3>
          <span className="font-mono text-xs text-[#15614B] tabular-nums">
            SH62 → SH20 → NH44 → NH144
          </span>
        </div>
        <p className="mt-2 text-xs leading-relaxed text-[#4B5563]">
          {GOING_WAYPOINTS.map((w, idx) => (
            <span key={w.id}>
              <span className={w.isMajorHalt ? 'font-semibold text-[#181D24]' : ''}>
                {w.order}. {w.name.replace(' (Start)', '').replace(' (Mata Vaishno Devi)', '')}
              </span>
              {idx < GOING_WAYPOINTS.length - 1 ? ' → ' : ''}
            </span>
          ))}
        </p>
      </div>
    </section>
  );
}
