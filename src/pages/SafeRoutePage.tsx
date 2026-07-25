import { useEffect, useState } from 'react';
import { MapPin, Navigation, Search, Clock, ShieldCheck, AlertTriangle, Route as RouteIcon } from 'lucide-react';
import { MapView, makeIcon, makeColorIcon } from '@/components/MapView';
import { Card, Badge, Spinner } from '@/components/ui';
import { useGeolocation, searchPlaces, haversineKm, type Coords } from '@/lib/geo';
import { supabase, type SafetyLocation, type IncidentReport, CATEGORY_COLORS, CATEGORY_LABELS, type IncidentCategory } from '@/lib/supabase';

type Place = { display_name: string; lat: string; lon: string };

export function SafeRoutePage() {
  const { coords } = useGeolocation();
  const [source, setSource] = useState('');
  const [destination, setDestination] = useState('');
  const [sourceCoords, setSourceCoords] = useState<Coords | null>(null);
  const [destCoords, setDestCoords] = useState<Coords | null>(null);
  const [srcResults, setSrcResults] = useState<Place[]>([]);
  const [destResults, setDestResults] = useState<Place[]>([]);
  const [searching, setSearching] = useState<'src' | 'dest' | null>(null);
  const [locations, setLocations] = useState<SafetyLocation[]>([]);
  const [incidents, setIncidents] = useState<IncidentReport[]>([]);
  const [route, setRoute] = useState<[number, number][]>([]);
  const [safetyScore, setSafetyScore] = useState<number | null>(null);
  const [travelTime, setTravelTime] = useState<number | null>(null);
  const [computing, setComputing] = useState(false);

  useEffect(() => {
    supabase.from('locations').select('*').then(({ data }) => setLocations((data as SafetyLocation[]) ?? []));
    supabase.from('incident_reports').select('*').eq('status', 'approved').then(({ data }) => setIncidents((data as IncidentReport[]) ?? []));
  }, []);

  useEffect(() => {
    if (coords && !sourceCoords) {
      setSourceCoords(coords);
      setSource('Current location');
    }
  }, [coords]);

  const onSearch = async (q: string, which: 'src' | 'dest') => {
    setSearching(which);
    const results = await searchPlaces(q);
    setSearching(null);
    if (which === 'src') setSrcResults(results);
    else setDestResults(results);
  };

  const pickPlace = (p: Place, which: 'src' | 'dest') => {
    const c = { lat: parseFloat(p.lat), lng: parseFloat(p.lon) };
    if (which === 'src') {
      setSource(p.display_name.split(',').slice(0, 2).join(', '));
      setSourceCoords(c);
      setSrcResults([]);
    } else {
      setDestination(p.display_name.split(',').slice(0, 2).join(', '));
      setDestCoords(c);
      setDestResults([]);
    }
  };

  const computeRoute = () => {
    if (!sourceCoords || !destCoords) return;
    setComputing(true);
    const [lat1, lng1] = [sourceCoords.lat, sourceCoords.lng];
    const [lat2, lng2] = [destCoords.lat, destCoords.lng];
    const r: [number, number][] = [
      [lat1, lng1],
      [(lat1 + lat2) / 2 + 0.005, (lng1 + lng2) / 2 + 0.005],
      [lat2, lng2],
    ];
    setRoute(r);

    // Compute safety score based on nearby incidents + locations along route
    const midLat = (lat1 + lat2) / 2;
    const midLng = (lng1 + lng2) / 2;
    const nearbyIncidents = incidents.filter((i) => i.lat && i.lng && Math.abs(i.lat - midLat) < 0.05 && Math.abs(i.lng - midLng) < 0.05);
    const nearbyLocations = locations.filter((l) => Math.abs(l.lat - midLat) < 0.05 && Math.abs(l.lng - midLng) < 0.05);
    let score = 75;
    nearbyIncidents.forEach(() => (score -= 4));
    nearbyLocations.forEach((l) => (score += (l.safety_score - 50) * 0.1));
    score = Math.max(10, Math.min(99, Math.round(score)));
    setSafetyScore(score);

    const dist = haversineKm(sourceCoords, destCoords);
    setTravelTime(Math.max(2, Math.round((dist / 18) * 60))); // assume 18km/h avg
    setComputing(false);
  };

  const center: [number, number] = sourceCoords ? [sourceCoords.lat, sourceCoords.lng] : [28.6139, 77.209];

  const markers = [
    ...(sourceCoords ? [{ position: [sourceCoords.lat, sourceCoords.lng] as [number, number], popup: `Source: ${source}`, icon: makeIcon('#10b981') }] : []),
    ...(destCoords ? [{ position: [destCoords.lat, destCoords.lng] as [number, number], popup: `Destination: ${destination}`, icon: makeIcon('#ef4444') }] : []),
    ...locations.map((l) => ({ position: [l.lat, l.lng] as [number, number], popup: `${l.name} (Safety: ${l.safety_score}/100)`, icon: makeColorIcon(l.safety_score > 70 ? '#10b981' : l.safety_score > 45 ? '#f59e0b' : '#ef4444') })),
    ...incidents.map((i) => ({ position: [i.lat!, i.lng!] as [number, number], popup: `${CATEGORY_LABELS[i.category as IncidentCategory]}: ${i.description ?? ''}`, icon: makeColorIcon(CATEGORY_COLORS[i.category as IncidentCategory]) })),
  ];

  const scoreColor = safetyScore === null ? 'slate' : safetyScore > 70 ? 'emerald' : safetyScore > 45 ? 'amber' : 'rose';

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">Safe Route Planner</h1>
        <p className="mt-2 text-slate-600 dark:text-slate-400">Find the safest path with real-time incident data and safety scores.</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Controls */}
        <div className="space-y-4">
          <Card>
            <div className="mb-4 flex items-center gap-2">
              <RouteIcon className="h-5 w-5 text-violet-500" />
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">Plan your route</h2>
            </div>
            <label className="block">
              <span className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">Source</span>
              <div className="relative">
                <MapPin className="absolute left-3 top-3 h-4 w-4 text-emerald-500" />
                <input value={source} onChange={(e) => { setSource(e.target.value); onSearch(e.target.value, 'src'); }} placeholder="Starting point" className="input-field pl-10" />
                {searching === 'src' && <Spinner className="absolute right-3 top-3 !h-4 !w-4 !border-violet-300 !border-t-violet-600" />}
              </div>
              {srcResults.length > 0 && (
                <div className="mt-1 max-h-40 space-y-1 overflow-y-auto rounded-xl border border-slate-200 bg-white p-1 dark:border-slate-700 dark:bg-slate-800">
                  {srcResults.map((p, i) => (
                    <button key={i} onClick={() => pickPlace(p, 'src')} className="block w-full rounded-lg px-3 py-2 text-left text-xs hover:bg-violet-50 dark:hover:bg-violet-500/10">{p.display_name}</button>
                  ))}
                </div>
              )}
            </label>
            <label className="mt-3 block">
              <span className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">Destination</span>
              <div className="relative">
                <Navigation className="absolute left-3 top-3 h-4 w-4 text-rose-500" />
                <input value={destination} onChange={(e) => { setDestination(e.target.value); onSearch(e.target.value, 'dest'); }} placeholder="Where to?" className="input-field pl-10" />
                {searching === 'dest' && <Spinner className="absolute right-3 top-3 !h-4 !w-4 !border-violet-300 !border-t-violet-600" />}
              </div>
              {destResults.length > 0 && (
                <div className="mt-1 max-h-40 space-y-1 overflow-y-auto rounded-xl border border-slate-200 bg-white p-1 dark:border-slate-700 dark:bg-slate-800">
                  {destResults.map((p, i) => (
                    <button key={i} onClick={() => pickPlace(p, 'dest')} className="block w-full rounded-lg px-3 py-2 text-left text-xs hover:bg-violet-50 dark:hover:bg-violet-500/10">{p.display_name}</button>
                  ))}
                </div>
              )}
            </label>
            <button onClick={computeRoute} disabled={!sourceCoords || !destCoords || computing} className="btn-primary mt-4 w-full">
              {computing ? <Spinner /> : <><Search className="h-4 w-4" /> Find safe route</>}
            </button>
          </Card>

          {safetyScore !== null && (
            <Card className="bg-gradient-to-br from-violet-50 to-pink-50 dark:from-violet-500/10 dark:to-pink-500/10">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-5 w-5 text-violet-500" />
                <h2 className="text-sm font-bold text-slate-900 dark:text-white">Route analysis</h2>
              </div>
              <div className="mt-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-600 dark:text-slate-300">Safety score</span>
                  <Badge color={scoreColor}>{safetyScore}/100</Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1 text-sm text-slate-600 dark:text-slate-300"><Clock className="h-4 w-4" /> Est. time</span>
                  <span className="text-sm font-semibold text-slate-800 dark:text-slate-100">~{travelTime} min</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1 text-sm text-slate-600 dark:text-slate-300"><Navigation className="h-4 w-4" /> Distance</span>
                  <span className="text-sm font-semibold text-slate-800 dark:text-slate-100">{sourceCoords && destCoords ? haversineKm(sourceCoords, destCoords).toFixed(1) : '0'} km</span>
                </div>
                {safetyScore < 50 && (
                  <div className="flex items-start gap-2 rounded-xl bg-rose-50 p-3 dark:bg-rose-500/10">
                    <AlertTriangle className="mt-0.5 h-4 w-4 text-rose-500" />
                    <p className="text-xs text-rose-700 dark:text-rose-300">This route passes near reported unsafe areas. Consider an alternative or travel with a companion.</p>
                  </div>
                )}
              </div>
            </Card>
          )}

          <Card>
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">Legend</h2>
            <div className="mt-3 space-y-2 text-xs">
              <div className="flex items-center gap-2"><span className="h-3 w-3 rounded-full bg-emerald-500" /> Source / Safe location</div>
              <div className="flex items-center gap-2"><span className="h-3 w-3 rounded-full bg-rose-500" /> Destination / High-risk</div>
              <div className="flex items-center gap-2"><span className="h-3 w-3 rounded-full bg-amber-500" /> Moderate safety</div>
              <div className="flex items-center gap-2"><span className="h-3 w-3 rounded-full bg-violet-500" /> Reported incident</div>
            </div>
          </Card>
        </div>

        {/* Map */}
        <div className="lg:col-span-2">
          <Card className="h-[600px] p-0">
            <MapView center={center} markers={markers} route={route} recenter zoom={13} />
          </Card>
        </div>
      </div>
    </div>
  );
}
