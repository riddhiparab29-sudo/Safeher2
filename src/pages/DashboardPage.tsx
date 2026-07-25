import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Siren,
  Bot,
  Map,
  FilePlus,
  Phone,
  ShieldCheck,
  MapPin,
  Clock,
  TrendingUp,
  Sparkles,
  AlertTriangle,
  ArrowRight,
  Navigation,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { supabase, type IncidentReport, type EmergencyContact, CATEGORY_LABELS, CATEGORY_COLORS, type IncidentCategory } from '@/lib/supabase';
import { Card, Badge, Skeleton } from '@/components/ui';
import { useGeolocation, reverseGeocode } from '@/lib/geo';

const SAFETY_TIPS = [
  'Share your live location with a trusted contact before traveling at night.',
  'Stay in well-lit, busy areas. Avoid shortcuts through isolated lanes.',
  'Keep 112 on speed dial. Your phone can dial emergency numbers even when locked.',
  'Trust your instincts. If a situation feels off, leave immediately.',
  'Carry a fully charged power bank and keep your phone topped up.',
  'Save the SafeHer AI assistant for quick safety advice anytime.',
  'When using rideshare, verify the vehicle number and share trip details.',
  'Learn basic self-defence moves — a firm "NO" and targeting weak points work.',
];

const NEARBY_ALERTS = [
  { title: 'Poor lighting reported', area: 'Old Market', time: '2h ago', severity: 'amber' as const },
  { title: 'Suspicious activity', area: 'Riverside Park', time: '5h ago', severity: 'rose' as const },
  { title: 'Theft reported near metro', area: 'Metro Station North', time: '1d ago', severity: 'violet' as const },
];

const quickActions = [
  { to: '/app/sos', label: 'SOS', icon: Siren, color: 'from-rose-500 to-red-500' },
  { to: '/app/assistant', label: 'AI Assistant', icon: Bot, color: 'from-violet-500 to-fuchsia-500' },
  { to: '/app/safe-route', label: 'Safe Route', icon: Map, color: 'from-blue-500 to-cyan-500' },
  { to: '/app/report', label: 'Report', icon: FilePlus, color: 'from-emerald-500 to-teal-500' },
  { to: '/app/contacts', label: 'Contacts', icon: Phone, color: 'from-pink-500 to-rose-500' },
  { to: '/app/analytics', label: 'Analytics', icon: TrendingUp, color: 'from-amber-500 to-orange-500' },
];

export function DashboardPage() {
  const { profile, session } = useAuth();
  const { coords } = useGeolocation();
  const [reports, setReports] = useState<IncidentReport[]>([]);
  const [contacts, setContacts] = useState<EmergencyContact[]>([]);
  const [loading, setLoading] = useState(true);
  const [locationName, setLocationName] = useState<string>('Locating...');
  const [tipIndex, setTipIndex] = useState(0);

  useEffect(() => {
    const tip = Math.floor((Date.now() / 86400000)) % SAFETY_TIPS.length;
    setTipIndex(tip);
  }, []);

  useEffect(() => {
    if (!session?.user) return;
    Promise.all([
      supabase.from('incident_reports').select('*').eq('user_id', session.user.id).order('created_at', { ascending: false }).limit(5),
      supabase.from('emergency_contacts').select('*').eq('user_id', session.user.id).order('created_at', { ascending: true }),
    ]).then(([r, c]) => {
      setReports((r.data as IncidentReport[]) ?? []);
      setContacts((c.data as EmergencyContact[]) ?? []);
      setLoading(false);
    });
  }, [session?.user]);

  useEffect(() => {
    if (coords) reverseGeocode(coords.lat, coords.lng).then(setLocationName);
  }, [coords]);

  const firstName = profile?.full_name?.split(' ')[0] ?? 'there';
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';

  return (
    <div className="space-y-6">
      {/* Welcome banner */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-violet-600 to-fuchsia-500 p-8 text-white shadow-xl shadow-violet-500/20">
        <div className="absolute -right-8 -top-8 h-40 w-40 rounded-full bg-white/10 blur-2xl" />
        <div className="relative flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm text-white/80">{greeting},</p>
            <h1 className="mt-1 text-3xl font-bold">{firstName}! Stay safe today.</h1>
            <p className="mt-2 max-w-md text-white/80">Here's your safety snapshot. Remember: {SAFETY_TIPS[tipIndex]}</p>
          </div>
          <Link to="/app/sos" className="inline-flex items-center gap-2 rounded-2xl bg-white px-5 py-3 text-sm font-bold text-rose-600 shadow-lg transition-all hover:-translate-y-0.5">
            <Siren className="h-4 w-4" /> Emergency SOS
          </Link>
        </div>
      </motion.div>

      {/* Quick actions */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
        {quickActions.map((a, i) => (
          <motion.div key={a.to} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
            <Link to={a.to} className="glass-card group flex flex-col items-center gap-3 p-5 transition-all hover:-translate-y-1 hover:shadow-xl">
              <div className={`flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br ${a.color} shadow-lg transition-transform group-hover:scale-110`}>
                <a.icon className="h-6 w-6 text-white" />
              </div>
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">{a.label}</span>
            </Link>
          </motion.div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Left col */}
        <div className="space-y-6 lg:col-span-2">
          {/* Profile + tip */}
          <div className="grid gap-6 sm:grid-cols-2">
            <Card>
              <div className="flex items-center gap-4">
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-600 to-fuchsia-500 text-2xl font-bold text-white">
                  {(profile?.full_name?.[0] ?? 'U').toUpperCase()}
                </div>
                <div>
                  <p className="text-lg font-bold text-slate-900 dark:text-white">{profile?.full_name ?? 'User'}</p>
                  <p className="text-sm text-slate-500">{session?.user?.email}</p>
                  <Badge color="violet">{profile?.role === 'admin' ? 'Administrator' : 'Member'}</Badge>
                </div>
              </div>
              <div className="mt-4 grid grid-cols-3 gap-2 text-center">
                <div className="rounded-xl bg-slate-50 p-2 dark:bg-slate-800/60">
                  <p className="text-xl font-bold text-violet-600">{reports.length}</p>
                  <p className="text-[10px] text-slate-500">Reports</p>
                </div>
                <div className="rounded-xl bg-slate-50 p-2 dark:bg-slate-800/60">
                  <p className="text-xl font-bold text-pink-600">{contacts.length}</p>
                  <p className="text-[10px] text-slate-500">Contacts</p>
                </div>
                <div className="rounded-xl bg-slate-50 p-2 dark:bg-slate-800/60">
                  <p className="text-xl font-bold text-emerald-600">82</p>
                  <p className="text-[10px] text-slate-500">Safety</p>
                </div>
              </div>
            </Card>

            <Card className="bg-gradient-to-br from-violet-50 to-pink-50 dark:from-violet-500/10 dark:to-pink-500/10">
              <div className="flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-violet-500" />
                <p className="text-sm font-semibold text-violet-700 dark:text-violet-300">Safety Tip of the Day</p>
              </div>
              <p className="mt-4 text-lg font-medium text-slate-800 dark:text-slate-100">{SAFETY_TIPS[tipIndex]}</p>
              <Link to="/app/assistant" className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-violet-600 hover:underline">
                Ask AI for more tips <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </Card>
          </div>

          {/* Recent reports */}
          <Card>
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">Recent incident reports</h2>
              <Link to="/app/community-map" className="text-sm font-semibold text-violet-600 hover:underline">View all</Link>
            </div>
            {loading ? (
              <div className="space-y-3">
                {[...Array(3)].map((_, i) => <Skeleton key={i} className="h-16" />)}
              </div>
            ) : reports.length === 0 ? (
              <div className="py-8 text-center">
                <ShieldCheck className="mx-auto h-10 w-10 text-slate-300" />
                <p className="mt-3 text-sm text-slate-500">No reports yet. Your community is quiet.</p>
                <Link to="/app/report" className="btn-primary mt-4 inline-flex">Report an incident</Link>
              </div>
            ) : (
              <div className="space-y-2">
                {reports.map((r) => (
                  <div key={r.id} className="flex items-center gap-3 rounded-2xl bg-slate-50 p-3 dark:bg-slate-800/50">
                    <div className="h-10 w-1.5 rounded-full" style={{ background: CATEGORY_COLORS[r.category as IncidentCategory] }} />
                    <div className="flex-1">
                      <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">{CATEGORY_LABELS[r.category as IncidentCategory]}</p>
                      <p className="text-xs text-slate-500">{r.location_name ?? 'Location not set'} · {new Date(r.created_at).toLocaleDateString()}</p>
                    </div>
                    <Badge color={r.status === 'approved' ? 'emerald' : r.status === 'rejected' ? 'rose' : 'amber'}>{r.status}</Badge>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>

        {/* Right col */}
        <div className="space-y-6">
          {/* Current location */}
          <Card>
            <div className="flex items-center gap-2">
              <Navigation className="h-5 w-5 text-violet-500" />
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">Current location</h2>
            </div>
            <div className="mt-3 flex items-start gap-2">
              <MapPin className="mt-0.5 h-4 w-4 text-rose-500" />
              <p className="text-sm text-slate-600 dark:text-slate-300">{locationName}</p>
            </div>
            {coords && (
              <p className="mt-2 text-xs text-slate-400">{coords.lat.toFixed(4)}, {coords.lng.toFixed(4)} · ±{Math.round(coords.accuracy ?? 0)}m</p>
            )}
          </Card>

          {/* Nearby alerts */}
          <Card>
            <div className="mb-3 flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-amber-500" />
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">Nearby alerts</h2>
            </div>
            <div className="space-y-2">
              {NEARBY_ALERTS.map((a, i) => (
                <div key={i} className="flex items-center gap-3 rounded-2xl bg-slate-50 p-3 dark:bg-slate-800/50">
                  <div className={`h-2 w-2 rounded-full bg-${a.severity}-500`} />
                  <div className="flex-1">
                    <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">{a.title}</p>
                    <p className="text-xs text-slate-500">{a.area}</p>
                  </div>
                  <span className="flex items-center gap-1 text-xs text-slate-400"><Clock className="h-3 w-3" />{a.time}</span>
                </div>
              ))}
            </div>
          </Card>

          {/* SOS shortcut */}
          <Link to="/app/sos" className="block">
            <div className="glass-card flex items-center justify-between p-6 transition-all hover:-translate-y-1 hover:shadow-xl">
              <div>
                <p className="text-sm font-bold text-rose-600">Emergency SOS</p>
                <p className="text-xs text-slate-500">Tap to alert contacts instantly</p>
              </div>
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-rose-600 to-red-500 sos-pulse">
                <Siren className="h-7 w-7 text-white" />
              </div>
            </div>
          </Link>
        </div>
      </div>
    </div>
  );
}
