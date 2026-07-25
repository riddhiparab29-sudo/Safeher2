import { useEffect, useState, useMemo } from 'react';
import { Search, Filter, Calendar, MapPin, X } from 'lucide-react';
import { MapView, makeColorIcon } from '@/components/MapView';
import { Card, Badge, Skeleton } from '@/components/ui';
import { Modal } from '@/components/ui/Modal';
import { supabase, CATEGORY_LABELS, CATEGORY_COLORS, type IncidentReport, type IncidentCategory } from '@/lib/supabase';

const CATEGORIES = Object.keys(CATEGORY_LABELS) as IncidentCategory[];

export function CommunityMapPage() {
  const [reports, setReports] = useState<IncidentReport[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [activeCats, setActiveCats] = useState<IncidentCategory[]>([]);
  const [dateFilter, setDateFilter] = useState<'all' | '7d' | '30d'>('all');
  const [selected, setSelected] = useState<IncidentReport | null>(null);

  useEffect(() => {
    supabase.from('incident_reports').select('*').in('status', ['approved', 'pending']).order('created_at', { ascending: false }).then(({ data }) => {
      setReports((data as IncidentReport[]) ?? []);
      setLoading(false);
    });
  }, []);

  const filtered = useMemo(() => {
    let r = reports;
    if (activeCats.length) r = r.filter((x) => activeCats.includes(x.category));
    if (dateFilter !== 'all') {
      const days = dateFilter === '7d' ? 7 : 30;
      const cutoff = Date.now() - days * 86400000;
      r = r.filter((x) => new Date(x.created_at).getTime() > cutoff);
    }
    if (search.trim()) {
      const q = search.toLowerCase();
      r = r.filter((x) => (x.location_name ?? '').toLowerCase().includes(q) || (x.description ?? '').toLowerCase().includes(q));
    }
    return r.filter((x) => x.lat && x.lng);
  }, [reports, activeCats, dateFilter, search]);

  const markers = filtered.map((r) => ({
    position: [r.lat!, r.lng!] as [number, number],
    icon: makeColorIcon(CATEGORY_COLORS[r.category]),
    popup: `${CATEGORY_LABELS[r.category]} — ${r.location_name ?? 'Unknown'}`,
  }));

  const toggleCat = (c: IncidentCategory) => setActiveCats((a) => (a.includes(c) ? a.filter((x) => x !== c) : [...a, c]));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">Community Safety Map</h1>
        <p className="mt-2 text-slate-600 dark:text-slate-400">Real-time incident reports from your community. Click a marker for details.</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-4">
        {/* Filters */}
        <div className="space-y-4">
          <Card>
            <div className="relative">
              <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
              <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search location..." className="input-field pl-10" />
            </div>
          </Card>
          <Card>
            <div className="mb-3 flex items-center gap-2">
              <Filter className="h-4 w-4 text-violet-500" />
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">Category</h2>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {CATEGORIES.map((c) => (
                <button key={c} onClick={() => toggleCat(c)} className={`flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium transition-all ${activeCats.includes(c) ? 'text-white' : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'}`} style={activeCats.includes(c) ? { background: CATEGORY_COLORS[c] } : {}}>
                  <span className="h-2 w-2 rounded-full" style={{ background: activeCats.includes(c) ? 'white' : CATEGORY_COLORS[c] }} />
                  {CATEGORY_LABELS[c]}
                </button>
              ))}
            </div>
          </Card>
          <Card>
            <div className="mb-3 flex items-center gap-2">
              <Calendar className="h-4 w-4 text-violet-500" />
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">Date</h2>
            </div>
            <div className="flex gap-2">
              {([['all', 'All time'], ['7d', '7 days'], ['30d', '30 days']] as const).map(([v, l]) => (
                <button key={v} onClick={() => setDateFilter(v)} className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition-all ${dateFilter === v ? 'bg-violet-600 text-white' : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'}`}>{l}</button>
              ))}
            </div>
          </Card>
          <Card>
            <p className="text-sm font-bold text-slate-900 dark:text-white">{filtered.length} reports shown</p>
            <p className="mt-1 text-xs text-slate-500">Across {new Set(filtered.map((r) => r.category)).size} categories</p>
          </Card>
        </div>

        {/* Map + list */}
        <div className="space-y-6 lg:col-span-3">
          <Card className="h-[500px] p-0">
            {loading ? <div className="flex h-full items-center justify-center"><Skeleton className="h-full w-full !rounded-3xl" /></div> : <MapView center={[28.6139, 77.209]} zoom={11} markers={markers} />}
          </Card>

          <div className="grid gap-3 sm:grid-cols-2">
            {filtered.slice(0, 8).map((r) => (
              <button key={r.id} onClick={() => setSelected(r)} className="glass-card flex items-center gap-3 p-4 text-left transition-all hover:-translate-y-0.5 hover:shadow-lg">
                <div className="h-10 w-1.5 rounded-full" style={{ background: CATEGORY_COLORS[r.category] }} />
                <div className="flex-1">
                  <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">{CATEGORY_LABELS[r.category]}</p>
                  <p className="text-xs text-slate-500">{r.location_name ?? 'Unknown location'}</p>
                </div>
                <Badge color={r.status === 'approved' ? 'emerald' : 'amber'}>{r.status}</Badge>
              </button>
            ))}
            {filtered.length === 0 && !loading && (
              <Card className="sm:col-span-2 py-10 text-center">
                <MapPin className="mx-auto h-10 w-10 text-slate-300" />
                <p className="mt-3 text-sm text-slate-500">No reports match your filters.</p>
              </Card>
            )}
          </div>
        </div>
      </div>

      <Modal open={!!selected} onClose={() => setSelected(null)} title={selected ? CATEGORY_LABELS[selected.category] : ''}>
        {selected && (
          <div className="space-y-3">
            <Badge color={selected.status === 'approved' ? 'emerald' : selected.status === 'rejected' ? 'rose' : 'amber'}>{selected.status}</Badge>
            {selected.location_name && <p className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300"><MapPin className="h-4 w-4 text-rose-500" /> {selected.location_name}</p>}
            <p className="text-sm text-slate-600 dark:text-slate-400"><Calendar className="mr-1 inline h-4 w-4" /> {new Date(selected.occurred_at).toLocaleString()}</p>
            {selected.description && <p className="rounded-xl bg-slate-50 p-3 text-sm text-slate-700 dark:bg-slate-800/60 dark:text-slate-200">{selected.description}</p>}
            {selected.image_url && <img src={selected.image_url} alt="report" className="max-h-64 rounded-2xl object-cover" />}
            {selected.anonymous && <p className="text-xs text-slate-400">Reported anonymously</p>}
          </div>
        )}
      </Modal>
    </div>
  );
}
