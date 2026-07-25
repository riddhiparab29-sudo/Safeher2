import { useEffect, useState } from 'react';
import { Phone, Plus, Pencil, Trash2, Star, X, User, Heart } from 'lucide-react';
import { Card, Badge, Spinner, Skeleton } from '@/components/ui';
import { Modal } from '@/components/ui/Modal';
import { useToast } from '@/context/ToastContext';
import { useAuth } from '@/context/AuthContext';
import { supabase, type EmergencyContact } from '@/lib/supabase';

export function ContactsPage() {
  const { session } = useAuth();
  const { toast } = useToast();
  const [contacts, setContacts] = useState<EmergencyContact[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<EmergencyContact | null>(null);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [relation, setRelation] = useState('');
  const [isPrimary, setIsPrimary] = useState(false);
  const [saving, setSaving] = useState(false);

  const load = () => {
    if (!session?.user) return;
    setLoading(true);
    supabase.from('emergency_contacts').select('*').eq('user_id', session.user.id).order('is_primary', { ascending: false }).then(({ data }) => {
      setContacts((data as EmergencyContact[]) ?? []);
      setLoading(false);
    });
  };

  useEffect(load, [session?.user]);

  const openAdd = () => {
    setEditing(null);
    setName(''); setPhone(''); setRelation(''); setIsPrimary(false);
    setModalOpen(true);
  };

  const openEdit = (c: EmergencyContact) => {
    setEditing(c);
    setName(c.name); setPhone(c.phone); setRelation(c.relation ?? ''); setIsPrimary(c.is_primary);
    setModalOpen(true);
  };

  const save = async () => {
    if (!session?.user || !name.trim() || !phone.trim()) return;
    setSaving(true);
    if (isPrimary) {
      await supabase.from('emergency_contacts').update({ is_primary: false }).eq('user_id', session.user.id).eq('is_primary', true);
    }
    if (editing) {
      const { error } = await supabase.from('emergency_contacts').update({ name, phone, relation, is_primary: isPrimary }).eq('id', editing.id);
      if (error) toast(error.message, 'error');
      else toast('Contact updated', 'success');
    } else {
      const { error } = await supabase.from('emergency_contacts').insert({ user_id: session.user.id, name, phone, relation, is_primary: isPrimary });
      if (error) toast(error.message, 'error');
      else toast('Contact added', 'success');
    }
    setSaving(false);
    setModalOpen(false);
    load();
  };

  const remove = async (c: EmergencyContact) => {
    await supabase.from('emergency_contacts').delete().eq('id', c.id);
    toast('Contact removed', 'info');
    load();
  };

  const setPrimary = async (c: EmergencyContact) => {
    if (!session?.user) return;
    await supabase.from('emergency_contacts').update({ is_primary: false }).eq('user_id', session.user.id).eq('is_primary', true);
    await supabase.from('emergency_contacts').update({ is_primary: true }).eq('id', c.id);
    toast(`${c.name} is now your primary contact`, 'success');
    load();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">Emergency Contacts</h1>
          <p className="mt-2 text-slate-600 dark:text-slate-400">These people get notified instantly when you trigger SOS.</p>
        </div>
        <button onClick={openAdd} className="btn-primary"><Plus className="h-4 w-4" /> Add contact</button>
      </div>

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[...Array(3)].map((_, i) => <Skeleton key={i} className="h-32" />)}
        </div>
      ) : contacts.length === 0 ? (
        <Card className="py-16 text-center">
          <Heart className="mx-auto h-12 w-12 text-slate-300" />
          <p className="mt-4 text-slate-600 dark:text-slate-400">No emergency contacts yet.</p>
          <p className="text-sm text-slate-400">Add trusted people who will be alerted during emergencies.</p>
          <button onClick={openAdd} className="btn-primary mt-6"><Plus className="h-4 w-4" /> Add your first contact</button>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {contacts.map((c) => (
            <Card key={c.id} hover>
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-600 to-fuchsia-500 text-lg font-bold text-white">{c.name[0]}</div>
                  <div>
                    <p className="font-bold text-slate-900 dark:text-white">{c.name}</p>
                    {c.relation && <p className="text-xs text-slate-500">{c.relation}</p>}
                  </div>
                </div>
                {c.is_primary && <Badge color="rose"><Star className="mr-1 h-3 w-3 fill-current" /> Primary</Badge>}
              </div>
              <p className="mt-3 flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300"><Phone className="h-4 w-4 text-violet-500" /> {c.phone}</p>
              <div className="mt-4 flex gap-2">
                {!c.is_primary && <button onClick={() => setPrimary(c)} className="flex-1 rounded-xl bg-rose-50 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-100 dark:bg-rose-500/10 dark:text-rose-300">Set primary</button>}
                <button onClick={() => openEdit(c)} className="rounded-xl bg-slate-100 p-2 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300"><Pencil className="h-4 w-4" /></button>
                <button onClick={() => remove(c)} className="rounded-xl bg-slate-100 p-2 text-rose-500 hover:bg-rose-100 dark:bg-slate-800"><Trash2 className="h-4 w-4" /></button>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit contact' : 'Add emergency contact'}>
        <div className="space-y-4">
          <label className="block">
            <span className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">Name</span>
            <div className="relative">
              <User className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
              <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Contact name" className="input-field pl-10" />
            </div>
          </label>
          <label className="block">
            <span className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">Phone</span>
            <div className="relative">
              <Phone className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
              <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+91..." className="input-field pl-10" />
            </div>
          </label>
          <label className="block">
            <span className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">Relation (optional)</span>
            <input value={relation} onChange={(e) => setRelation(e.target.value)} placeholder="Mother, Sister, Friend..." className="input-field" />
          </label>
          <label className="flex items-center gap-3">
            <button onClick={() => setIsPrimary((p) => !p)} className={`relative h-6 w-11 rounded-full transition-colors ${isPrimary ? 'bg-rose-500' : 'bg-slate-300 dark:bg-slate-700'}`}>
              <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${isPrimary ? 'translate-x-5' : 'translate-x-0.5'}`} />
            </button>
            <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Set as primary emergency contact</span>
          </label>
          <div className="flex gap-3 pt-2">
            <button onClick={() => setModalOpen(false)} className="btn-ghost flex-1"><X className="h-4 w-4" /> Cancel</button>
            <button onClick={save} disabled={saving || !name.trim() || !phone.trim()} className="btn-primary flex-1">{saving ? <Spinner /> : 'Save'}</button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
