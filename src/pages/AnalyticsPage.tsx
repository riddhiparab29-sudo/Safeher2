import { useEffect, useState, useMemo } from 'react';
import { BarChart, Bar, PieChart, Pie, Cell, LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend } from 'recharts';
import { TrendingUp, MapPin, AlertCircle, ShieldCheck, Download } from 'lucide-react';
import { Card, Badge, Skeleton } from '@/components/ui';
import { supabase, CATEGORY_LABELS, CATEGORY_COLORS, type IncidentReport, type IncidentCategory } from '@/lib/supabase';
import jsPDF from 'jspdf';

export function AnalyticsPage() {
  const [reports, setReports] = useState<IncidentReport[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.from('incident_reports').select('*').order('created_at', { ascending: false }).then(({ data }) => {
      setReports((data as IncidentReport[]) ?? []);
      setLoading(false);
    });
  }, []);

  const byCategory = useMemo(() => {
    const counts: Record<string, number> = {};
    reports.forEach((r) => { counts[r.category] = (counts[r.category] ?? 0) + 1; });
    return Object.entries(counts).map(([k, v]) => ({ name: CATEGORY_LABELS[k as IncidentCategory], value: v, color: CATEGORY_COLORS[k as IncidentCategory] }));
  }, [reports]);

  const monthly = useMemo(() => {
    const months: Record<string, number> = {};
    reports.forEach((r) => {
      const d = new Date(r.created_at);
      const key = `${d.toLocaleString('default', { month: 'short' })} ${d.getFullYear()}`;
      months[key] = (months[key] ?? 0) + 1;
    });
    return Object.entries(months).map(([k, v]) => ({ month: k, reports: v }));
  }, [reports]);

  const topLocations = useMemo(() => {
    const counts: Record<string, number> = {};
    reports.forEach((r) => { if (r.location_name) counts[r.location_name] = (counts[r.location_name] ?? 0) + 1; });
    return Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([k, v]) => ({ name: k, count: v }));
  }, [reports]);

  const safetyScore = useMemo(() => {
    if (reports.length === 0) return 85;
    const recent = reports.filter((r) => Date.now() - new Date(r.created_at).getTime() < 30 * 86400000).length;
    return Math.max(20, 90 - recent * 3);
  }, [reports]);

  const exportPDF = () => {
    const doc = new jsPDF();
    doc.setFontSize(22);
    doc.text('SafeHer Analytics Report', 20, 25);
    doc.setFontSize(12);
    doc.text(`Generated: ${new Date().toLocaleString()}`, 20, 35);
    doc.text(`Total Reports: ${reports.length}`, 20, 50);
    doc.text(`Safety Score: ${safetyScore}/100`, 20, 60);
    doc.text('Reports by Category:', 20, 75);
    byCategory.forEach((c, i) => doc.text(`  - ${c.name}: ${c.value}`, 20, 85 + i * 8));
    doc.text('Top Reported Locations:', 20, 85 + byCategory.length * 8 + 10);
    topLocations.forEach((l, i) => doc.text(`  - ${l.name}: ${l.count}`, 20, 95 + byCategory.length * 8 + i * 8));
    doc.save('safeher-analytics.pdf');
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-24" />
        <div className="grid gap-6 lg:grid-cols-2"><Skeleton className="h-72" /><Skeleton className="h-72" /></div>
      </div>
    );
  }

  const stats = [
    { label: 'Total Reports', value: reports.length, icon: AlertCircle, color: 'from-violet-500 to-fuchsia-500' },
    { label: 'Approved', value: reports.filter((r) => r.status === 'approved').length, icon: ShieldCheck, color: 'from-emerald-500 to-teal-500' },
    { label: 'Pending', value: reports.filter((r) => r.status === 'pending').length, icon: TrendingUp, color: 'from-amber-500 to-orange-500' },
    { label: 'Safety Score', value: `${safetyScore}/100`, icon: ShieldCheck, color: 'from-blue-500 to-cyan-500' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">Safety Analytics</h1>
          <p className="mt-2 text-slate-600 dark:text-slate-400">Insights from community reports to help you stay informed.</p>
        </div>
        <button onClick={exportPDF} className="btn-ghost"><Download className="h-4 w-4" /> Export PDF</button>
      </div>

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((s) => (
          <Card key={s.label} hover>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">{s.label}</p>
                <p className="mt-1 text-3xl font-bold text-slate-900 dark:text-white">{s.value}</p>
              </div>
              <div className={`flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br ${s.color} shadow-lg`}>
                <s.icon className="h-6 w-6 text-white" />
              </div>
            </div>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Category pie */}
        <Card>
          <h2 className="mb-4 text-sm font-bold text-slate-900 dark:text-white">Reports by category</h2>
          {byCategory.length === 0 ? <p className="py-12 text-center text-sm text-slate-400">No data yet</p> : (
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie data={byCategory} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={90} innerRadius={50} label>
                  {byCategory.map((c) => <Cell key={c.name} fill={c.color} />)}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          )}
        </Card>

        {/* Monthly trend */}
        <Card>
          <h2 className="mb-4 text-sm font-bold text-slate-900 dark:text-white">Monthly report trends</h2>
          {monthly.length === 0 ? <p className="py-12 text-center text-sm text-slate-400">No data yet</p> : (
            <ResponsiveContainer width="100%" height={280}>
              <LineChart data={monthly}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} allowDecimals={false} />
                <Tooltip />
                <Line type="monotone" dataKey="reports" stroke="#8b5cf6" strokeWidth={3} dot={{ fill: '#8b5cf6', r: 5 }} />
              </LineChart>
            </ResponsiveContainer>
          )}
        </Card>

        {/* Top locations */}
        <Card>
          <h2 className="mb-4 flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white"><MapPin className="h-4 w-4 text-rose-500" /> Most reported locations</h2>
          {topLocations.length === 0 ? <p className="py-12 text-center text-sm text-slate-400">No data yet</p> : (
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={topLocations} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" horizontal={false} />
                <XAxis type="number" tick={{ fontSize: 12 }} allowDecimals={false} />
                <YAxis type="category" dataKey="name" tick={{ fontSize: 11 }} width={100} />
                <Tooltip />
                <Bar dataKey="count" fill="#ec4899" radius={[0, 8, 8, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </Card>

        {/* Safety score gauge */}
        <Card className="flex flex-col items-center justify-center">
          <h2 className="mb-4 text-sm font-bold text-slate-900 dark:text-white">Area safety score</h2>
          <div className="relative flex h-48 w-48 items-center justify-center">
            <svg className="h-full w-full -rotate-90" viewBox="0 0 100 100">
              <circle cx="50" cy="50" r="42" fill="none" stroke="#e2e8f0" strokeWidth="8" className="dark:stroke-slate-700" />
              <circle cx="50" cy="50" r="42" fill="none" stroke="url(#scoreGrad)" strokeWidth="8" strokeLinecap="round" strokeDasharray={`${(safetyScore / 100) * 264} 264`} />
              <defs>
                <linearGradient id="scoreGrad" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#8b5cf6" />
                  <stop offset="100%" stopColor="#ec4899" />
                </linearGradient>
              </defs>
            </svg>
            <div className="absolute text-center">
              <p className="text-4xl font-bold text-slate-900 dark:text-white">{safetyScore}</p>
              <p className="text-xs text-slate-500">out of 100</p>
            </div>
          </div>
          <Badge color={safetyScore > 70 ? 'emerald' : safetyScore > 45 ? 'amber' : 'rose'}>{safetyScore > 70 ? 'Safe area' : safetyScore > 45 ? 'Moderate' : 'Exercise caution'}</Badge>
        </Card>
      </div>
    </div>
  );
}
