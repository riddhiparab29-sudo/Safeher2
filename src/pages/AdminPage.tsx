import { useEffect, useState, useMemo } from 'react';
import { Shield, Check, X, Trash2, Users, AlertCircle, BarChart3, FileText } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { Card, Badge, Skeleton } from '@/components/ui';
import { Modal } from '@/components/ui/Modal';
import { useToast } from '@/context/ToastContext';
import { useAuth } from '@/context/AuthContext';
import { supabase, CATEGORY_LABELS, CATEGORY_COLORS, type IncidentReport, type IncidentCategory } from '@/lib/supabase';

export function AdminPage() {
  const { toast } = useToast();
  const { session } = useAuth();
  const [reports, setReports] = useState<IncidentReport[]>([]);
  const [users, setUsers] = useState<{ id: string; full_name: string | null; role: string; created_at: string }[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<'reports' | 'users' | 'analytics'>('reports');
  const [selected, setSelected] = useState<IncidentReport | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);

  const load = () => {
    setLoading(true);
    Promise.all([
      supabase.from('incident_reports').select('*').order('created_at', { ascending: false }),
      supabase.from('profiles').select('id, full_name, role, created_at').order('created_at', { ascending: false }),
    ]).then(([r, u]) => {
      setReports((r.data as IncidentReport[]) ?? []);
      setUsers((u.data as { id: string; full_name: string | null; role: string; created_at: string }[]) ?? []);
      setLoading(false);
    });
  };

  useEffect(load, []);

  const setStatus = async (id: string, status: 'approved' | 'rejected') => {
    const { error } = await supabase.from('incident_reports').update({ status }).eq('id', id);
    if (error) { toast(error.message, 'error'); return; }
    toast(`Report ${status}`, 'success');
    load();
  };

  const deleteReport = async (id: string) => {
    await supabase.from('incident_reports').delete().eq('id', id);
    setConfirmDelete(null);
    toast('Report deleted', 'info');
    load();
  };

  const toggleUserRole = async (id: string, role: string) => {
    const newRole = role === 'admin' ? 'user' : 'admin';
    const { error } = await supabase.from('profiles').update({ role: newRole }).eq('id', id);
    if (error) { toast(error.message, 'error'); return; }
    toast('User role updated', 'success');
    load();
  };

  const byCategory = useMemo(() => {
    const counts: Record<string, number> = {};
    reports.forEach((r) => { counts[r.category] = (counts[r.category] ?? 0) + 1; });
    return Object.entries(counts).map(([k, v]) => ({ name: CATEGORY_LABELS[k as IncidentCategory], count: v, color: CATEGORY_COLORS[k as IncidentCategory] }));
  }, [reports]);

  const stats = [
    { label: 'Total Reports', value: reports.length, icon: FileText, color: 'from-violet-500 to-fuchsia-500' },
    { label: 'Pending', value: reports.filter((r) => r.status === 'pending').length, icon: AlertCircle, color: 'from-amber-500 to-orange-500' },
    { label: 'Approved', value: reports.filter((r) => r.status === 'approved').length, icon: Check, color: 'from-emerald-500 to-teal-500' },
    { label: 'Users', value: users.length, icon: Users, color: 'from-blue-500 to-cyan-500' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-600 to-fuchsia-500 shadow-lg">
          <Shield className="h-6 w-6 text-white" />
        </div>
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">Admin Panel</h1>
          <p className="text-slate-600 dark:text-slate-400">Moderate reports, manage users, and view platform analytics.</p>
        </div>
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

      {/* Tabs */}
      <div className="flex gap-2">
        {(['reports', 'users', 'analytics'] as const).map((t) => (
          <button key={t} onClick={() => setTab(t)} className={`rounded-2xl px-4 py-2 text-sm font-semibold capitalize transition-all ${tab === t ? 'bg-violet-600 text-white shadow-lg' : 'bg-white/60 text-slate-600 hover:bg-white dark:bg-slate-800/60 dark:text-slate-300'}`}>{t}</button>
        ))}
      </div>

      {loading ? <Skeleton className="h-64" /> : (
        <>
          {tab === 'reports' && (
            <Card className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="border-b border-slate-200/70 text-left text-xs uppercase tracking-wider text-slate-500 dark:border-slate-800">
                    <tr>
                      <th className="p-4">Category</th>
                      <th className="p-4">Location</th>
                      <th className="p-4">Date</th>
                      <th className="p-4">Status</th>
                      <th className="p-4">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {reports.length === 0 && (
                      <tr><td colSpan={5} className="p-10 text-center text-slate-400">No reports yet.</td></tr>
                    )}
                    {reports.map((r) => (
                      <tr key={r.id} className="border-b border-slate-100 last:border-0 dark:border-slate-800/60">
                        <td className="p-4">
                          <button onClick={() => setSelected(r)} className="flex items-center gap-2 font-semibold text-slate-800 dark:text-slate-100 hover:text-violet-600">
                            <span className="h-2.5 w-2.5 rounded-full" style={{ background: CATEGORY_COLORS[r.category] }} />
                            {CATEGORY_LABELS[r.category]}
                          </button>
                        </td>
                        <td className="p-4 text-slate-600 dark:text-slate-300">{r.location_name ?? '—'}</td>
                        <td className="p-4 text-slate-500">{new Date(r.created_at).toLocaleDateString()}</td>
                        <td className="p-4"><Badge color={r.status === 'approved' ? 'emerald' : r.status === 'rejected' ? 'rose' : 'amber'}>{r.status}</Badge></td>
                        <td className="p-4">
                          <div className="flex gap-1">
                            <button onClick={() => setStatus(r.id, 'approved')} className="rounded-lg bg-emerald-50 p-2 text-emerald-600 hover:bg-emerald-100 dark:bg-emerald-500/10" title="Approve"><Check className="h-4 w-4" /></button>
                            <button onClick={() => setStatus(r.id, 'rejected')} className="rounded-lg bg-rose-50 p-2 text-rose-600 hover:bg-rose-100 dark:bg-rose-500/10" title="Reject (fake)"><X className="h-4 w-4" /></button>
                            <button onClick={() => setConfirmDelete(r.id)} className="rounded-lg bg-slate-100 p-2 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300" title="Delete"><Trash2 className="h-4 w-4" /></button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          )}

          {tab === 'users' && (
            <Card className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="border-b border-slate-200/70 text-left text-xs uppercase tracking-wider text-slate-500 dark:border-slate-800">
                    <tr>
                      <th className="p-4">User</th>
                      <th className="p-4">Role</th>
                      <th className="p-4">Joined</th>
                      <th className="p-4">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map((u) => (
                      <tr key={u.id} className="border-b border-slate-100 last:border-0 dark:border-slate-800/60">
                        <td className="p-4">
                          <div className="flex items-center gap-3">
                            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-fuchsia-500 text-sm font-bold text-white">{(u.full_name?.[0] ?? 'U').toUpperCase()}</div>
                            <div>
                              <p className="font-semibold text-slate-800 dark:text-slate-100">{u.full_name ?? 'Unknown'}</p>
                              <p className="text-xs text-slate-400">{u.id.slice(0, 8)}...</p>
                            </div>
                          </div>
                        </td>
                        <td className="p-4"><Badge color={u.role === 'admin' ? 'violet' : 'slate'}>{u.role}</Badge></td>
                        <td className="p-4 text-slate-500">{new Date(u.created_at).toLocaleDateString()}</td>
                        <td className="p-4">
                          <button onClick={() => toggleUserRole(u.id, u.role)} disabled={u.id === session?.user?.id} className="btn-ghost !px-3 !py-1.5 text-xs disabled:opacity-40">
                            {u.role === 'admin' ? 'Demote to user' : 'Promote to admin'}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          )}

          {tab === 'analytics' && (
            <Card>
              <h2 className="mb-4 flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white"><BarChart3 className="h-4 w-4 text-violet-500" /> Reports by category</h2>
              {byCategory.length === 0 ? <p className="py-12 text-center text-sm text-slate-400">No data yet</p> : (
                <ResponsiveContainer width="100%" height={320}>
                  <BarChart data={byCategory}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 12 }} allowDecimals={false} />
                    <Tooltip />
                    <Bar dataKey="count" fill="#8b5cf6" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </Card>
          )}
        </>
      )}

      {/* Report detail modal */}
      <Modal open={!!selected} onClose={() => setSelected(null)} title="Report details">
        {selected && (
          <div className="space-y-3">
            <Badge color={selected.status === 'approved' ? 'emerald' : selected.status === 'rejected' ? 'rose' : 'amber'}>{selected.status}</Badge>
            <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">{CATEGORY_LABELS[selected.category]}</p>
            {selected.location_name && <p className="text-sm text-slate-600 dark:text-slate-300">{selected.location_name}</p>}
            <p className="text-xs text-slate-500">{new Date(selected.occurred_at).toLocaleString()}</p>
            {selected.description && <p className="rounded-xl bg-slate-50 p-3 text-sm text-slate-700 dark:bg-slate-800/60 dark:text-slate-200">{selected.description}</p>}
            {selected.image_url && <img src={selected.image_url} alt="report" className="max-h-64 rounded-2xl object-cover" />}
            {selected.anonymous && <p className="text-xs text-slate-400">Reported anonymously</p>}
            <div className="flex gap-2 pt-2">
              <button onClick={() => { setStatus(selected.id, 'approved'); setSelected(null); }} className="btn-primary flex-1 !bg-emerald-600 !from-emerald-600 !to-teal-500"><Check className="h-4 w-4" /> Approve</button>
              <button onClick={() => { setStatus(selected.id, 'rejected'); setSelected(null); }} className="btn-ghost flex-1"><X className="h-4 w-4" /> Reject</button>
            </div>
          </div>
        )}
      </Modal>

      {/* Delete confirm */}
      <Modal open={!!confirmDelete} onClose={() => setConfirmDelete(null)} title="Delete report?">
        <p className="text-sm text-slate-600 dark:text-slate-400">This permanently removes the report. This action cannot be undone.</p>
        <div className="mt-6 flex gap-3">
          <button onClick={() => setConfirmDelete(null)} className="btn-ghost flex-1">Cancel</button>
          <button onClick={() => deleteReport(confirmDelete!)} className="btn-danger flex-1"><Trash2 className="h-4 w-4" /> Delete</button>
        </div>
      </Modal>
    </div>
  );
}
