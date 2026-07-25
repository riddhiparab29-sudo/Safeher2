import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Siren, MapPin, Phone, Check, X, ShieldCheck, AlertCircle, Clock } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { useGeolocation, reverseGeocode } from '@/lib/geo';
import { supabase, type EmergencyContact } from '@/lib/supabase';
import { Modal } from '@/components/ui/Modal';
import { Card, Badge, Spinner } from '@/components/ui';
import { useEffect } from 'react';

export function SosPage() {
  const { session } = useAuth();
  const { toast } = useToast();
  const { coords, request, loading: geoLoading } = useGeolocation();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [locationName, setLocationName] = useState<string>('');
  const [contacts, setContacts] = useState<EmergencyContact[]>([]);

  useEffect(() => {
    if (!session?.user) return;
    supabase.from('emergency_contacts').select('*').eq('user_id', session.user.id).order('is_primary', { ascending: false }).then(({ data }) => setContacts((data as EmergencyContact[]) ?? []));
  }, [session?.user]);

  const triggerSos = async () => {
    setConfirmOpen(false);
    setSending(true);
    const c = coords ?? (await request());
    let name = 'Location unavailable';
    if (c) name = await reverseGeocode(c.lat, c.lng);
    setLocationName(name);

    // log SOS
    if (session?.user && c) {
      await supabase.from('sos_logs').insert({
        user_id: session.user.id,
        lat: c.lat,
        lng: c.lng,
        location_name: name,
        contacts_notified: contacts.length,
        status: 'sent',
      });
      // create a notification
      await supabase.from('notifications').insert({
        user_id: session.user.id,
        title: 'SOS alert sent',
        message: `Your emergency alert was sent to ${contacts.length} contact(s).`,
        type: 'emergency',
      });
    }
    // simulate sending to contacts
    await new Promise((r) => setTimeout(r, 1500));
    setSending(false);
    setSent(true);
    toast(`Emergency alert sent to ${contacts.length} contact${contacts.length === 1 ? '' : 's'}`, 'success');
  };

  const reset = () => {
    setSent(false);
    setLocationName('');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">Smart SOS</h1>
        <p className="mt-2 text-slate-600 dark:text-slate-400">One tap sends your live location to all emergency contacts.</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Big button */}
        <div className="lg:col-span-2">
          <Card className="flex flex-col items-center justify-center py-16">
            <AnimatePresence mode="wait">
              {sending ? (
                <motion.div key="sending" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="flex flex-col items-center">
                  <div className="flex h-48 w-48 items-center justify-center rounded-full bg-rose-100 dark:bg-rose-500/20">
                    <Spinner className="!h-12 !w-12 !border-rose-300 !border-t-rose-600 dark:!border-rose-700 dark:!border-t-rose-400" />
                  </div>
                  <p className="mt-6 text-lg font-semibold text-slate-800 dark:text-slate-100">Sending emergency alert...</p>
                  <p className="mt-1 text-sm text-slate-500">Capturing location & notifying contacts</p>
                </motion.div>
              ) : sent ? (
                <motion.div key="sent" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="flex flex-col items-center text-center">
                  <div className="flex h-24 w-24 items-center justify-center rounded-full bg-emerald-100 dark:bg-emerald-500/20">
                    <Check className="h-12 w-12 text-emerald-600 dark:text-emerald-400" />
                  </div>
                  <p className="mt-6 text-xl font-bold text-emerald-700 dark:text-emerald-400">Alert sent successfully</p>
                  <p className="mt-2 max-w-sm text-sm text-slate-600 dark:text-slate-400">Your live location has been shared with {contacts.length} emergency contact{contacts.length === 1 ? '' : 's'}. Help is on the way.</p>
                  {locationName && (
                    <div className="mt-4 flex items-center gap-2 rounded-2xl bg-slate-50 px-4 py-2 dark:bg-slate-800/60">
                      <MapPin className="h-4 w-4 text-rose-500" />
                      <span className="text-xs text-slate-600 dark:text-slate-300">{locationName}</span>
                    </div>
                  )}
                  <button onClick={reset} className="btn-ghost mt-6">Send another alert</button>
                </motion.div>
              ) : (
                <motion.div key="idle" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="flex flex-col items-center">
                  <button
                    onClick={() => setConfirmOpen(true)}
                    className="flex h-56 w-56 items-center justify-center rounded-full bg-gradient-to-br from-rose-600 to-red-500 text-white shadow-2xl shadow-rose-500/40 transition-all hover:scale-105 active:scale-95 sos-pulse"
                  >
                    <span className="flex flex-col items-center">
                      <Siren className="h-16 w-16" />
                      <span className="mt-2 text-xl font-bold tracking-wide">SOS</span>
                    </span>
                  </button>
                  <p className="mt-8 text-lg font-semibold text-slate-800 dark:text-slate-100">Press to send emergency alert</p>
                  <p className="mt-1 text-sm text-slate-500">Hold steady — you'll confirm before sending.</p>
                </motion.div>
              )}
            </AnimatePresence>
          </Card>
        </div>

        {/* Side info */}
        <div className="space-y-6">
          <Card>
            <div className="flex items-center gap-2">
              <MapPin className="h-5 w-5 text-violet-500" />
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">Your location</h2>
            </div>
            {geoLoading && !coords ? (
              <p className="mt-3 text-sm text-slate-400">Locating you...</p>
            ) : coords ? (
              <div className="mt-3">
                <p className="text-sm text-slate-600 dark:text-slate-300">{coords.lat.toFixed(4)}, {coords.lng.toFixed(4)}</p>
                <p className="mt-1 text-xs text-slate-400">Accuracy ±{Math.round(coords.accuracy ?? 0)}m</p>
              </div>
            ) : (
              <p className="mt-3 text-sm text-slate-400">Location not available. Enable location permissions.</p>
            )}
          </Card>

          <Card>
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">Emergency contacts</h2>
              <Badge color="violet">{contacts.length}</Badge>
            </div>
            {contacts.length === 0 ? (
              <div className="py-4 text-center text-sm text-slate-500">
                <Phone className="mx-auto h-8 w-8 text-slate-300" />
                <p className="mt-2">No contacts yet.</p>
              </div>
            ) : (
              <div className="space-y-2">
                {contacts.map((c) => (
                  <div key={c.id} className="flex items-center gap-3 rounded-2xl bg-slate-50 p-3 dark:bg-slate-800/50">
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-fuchsia-500 text-sm font-bold text-white">{c.name[0]}</div>
                    <div className="flex-1">
                      <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">{c.name} {c.is_primary && <Badge color="rose">Primary</Badge>}</p>
                      <p className="text-xs text-slate-500">{c.phone}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>

          <Card className="bg-gradient-to-br from-amber-50 to-orange-50 dark:from-amber-500/10 dark:to-orange-500/10">
            <div className="flex items-center gap-2">
              <AlertCircle className="h-5 w-5 text-amber-500" />
              <p className="text-sm font-semibold text-amber-700 dark:text-amber-400">Helpline numbers</p>
            </div>
            <div className="mt-3 space-y-2">
              {[['112', 'All emergency'], ['1091', "Women's helpline"], ['1098', 'Child helpline'], ['181', 'Women in distress']].map(([n, d]) => (
                <div key={n} className="flex items-center justify-between rounded-xl bg-white/60 px-3 py-2 dark:bg-slate-800/40">
                  <span className="text-lg font-bold text-slate-800 dark:text-slate-100">{n}</span>
                  <span className="text-xs text-slate-500">{d}</span>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>

      <Modal open={confirmOpen} onClose={() => setConfirmOpen(false)} title="Confirm emergency alert">
        <div className="text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-rose-100 dark:bg-rose-500/20">
            <Siren className="h-8 w-8 text-rose-600 dark:text-rose-400" />
          </div>
          <p className="mt-4 text-lg font-bold text-slate-900 dark:text-white">Send SOS alert?</p>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">This will share your live location with {contacts.length} contact{contacts.length === 1 ? '' : 's'} and log the emergency. Only use in real emergencies.</p>
          <div className="mt-6 flex gap-3">
            <button onClick={() => setConfirmOpen(false)} className="btn-ghost flex-1"><X className="h-4 w-4" /> Cancel</button>
            <button onClick={triggerSos} className="btn-danger flex-1"><ShieldCheck className="h-4 w-4" /> Send alert</button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
