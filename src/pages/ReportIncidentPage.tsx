import { useEffect, useState } from 'react';
import { MapPin, ImagePlus, Calendar, Send, X, Tag, FileText, Lock, CheckCircle2 } from 'lucide-react';
import { MapView, makeColorIcon } from '@/components/MapView';
import { Card, Spinner } from '@/components/ui';
import { useToast } from '@/context/ToastContext';
import { useAuth } from '@/context/AuthContext';
import { useGeolocation, reverseGeocode } from '@/lib/geo';
import { supabase, CATEGORY_LABELS, CATEGORY_COLORS, type IncidentCategory } from '@/lib/supabase';

const CATEGORIES = Object.keys(CATEGORY_LABELS) as IncidentCategory[];

export function ReportIncidentPage() {
  const { toast } = useToast();
  const { session } = useAuth();
  const { coords } = useGeolocation();
  const [category, setCategory] = useState<IncidentCategory>('harassment');
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [imagePreview, setImagePreview] = useState('');
  const [lat, setLat] = useState<number | null>(null);
  const [lng, setLng] = useState<number | null>(null);
  const [locationName, setLocationName] = useState('');
  const [occurredAt, setOccurredAt] = useState(new Date().toISOString().slice(0, 16));
  const [anonymous, setAnonymous] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (coords && lat === null) {
      setLat(coords.lat);
      setLng(coords.lng);
      reverseGeocode(coords.lat, coords.lng).then(setLocationName);
    }
  }, [coords]);

  const handleImage = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setImagePreview(reader.result as string);
      // In a real app we'd upload to Supabase Storage. For demo, store as data URL (truncated).
      setImageUrl(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const submit = async () => {
    if (!session?.user) return;
    setSubmitting(true);
    const { error } = await supabase.from('incident_reports').insert({
      user_id: anonymous ? null : session.user.id,
      category,
      description,
      image_url: imageUrl || null,
      lat,
      lng,
      location_name: locationName || null,
      occurred_at: new Date(occurredAt).toISOString(),
      anonymous,
      status: 'pending',
    });
    setSubmitting(false);
    if (error) {
      toast(error.message, 'error');
      return;
    }
    // create notification
    await supabase.from('notifications').insert({
      user_id: session.user.id,
      title: 'Incident report submitted',
      message: `Your ${CATEGORY_LABELS[category]} report is pending review.`,
      type: 'report',
    });
    setSubmitted(true);
    toast('Report submitted successfully', 'success');
  };

  if (submitted) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Card className="max-w-md text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 dark:bg-emerald-500/20">
            <CheckCircle2 className="h-8 w-8 text-emerald-600 dark:text-emerald-400" />
          </div>
          <h2 className="mt-4 text-2xl font-bold text-slate-900 dark:text-white">Report submitted</h2>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">Thank you for contributing to community safety. Your report is pending review by our moderators.</p>
          <button onClick={() => { setSubmitted(false); setDescription(''); setImageUrl(''); setImagePreview(''); }} className="btn-primary mt-6">Submit another report</button>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">Report an Incident</h1>
        <p className="mt-2 text-slate-600 dark:text-slate-400">Help make your community safer. Reports are reviewed before appearing on the community map.</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          {/* Category */}
          <Card>
            <div className="mb-3 flex items-center gap-2">
              <Tag className="h-5 w-5 text-violet-500" />
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">Category</h2>
            </div>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {CATEGORIES.map((c) => (
                <button key={c} onClick={() => setCategory(c)} className={`flex items-center gap-2 rounded-2xl border px-3 py-2.5 text-sm font-medium transition-all ${category === c ? 'border-transparent text-white shadow-lg' : 'border-slate-200 text-slate-600 hover:border-violet-300 dark:border-slate-700 dark:text-slate-300'}`} style={category === c ? { background: CATEGORY_COLORS[c] } : {}}>
                  <span className="h-2.5 w-2.5 rounded-full" style={{ background: category === c ? 'white' : CATEGORY_COLORS[c] }} />
                  {CATEGORY_LABELS[c]}
                </button>
              ))}
            </div>
          </Card>

          {/* Description */}
          <Card>
            <div className="mb-3 flex items-center gap-2">
              <FileText className="h-5 w-5 text-violet-500" />
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">Description</h2>
            </div>
            <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={4} placeholder="Describe what happened..." className="input-field resize-none" />
          </Card>

          {/* Image */}
          <Card>
            <div className="mb-3 flex items-center gap-2">
              <ImagePlus className="h-5 w-5 text-violet-500" />
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">Photo (optional)</h2>
            </div>
            {imagePreview ? (
              <div className="relative">
                <img src={imagePreview} alt="preview" className="max-h-64 rounded-2xl object-cover" />
                <button onClick={() => { setImagePreview(''); setImageUrl(''); }} className="absolute right-3 top-3 rounded-full bg-slate-900/60 p-1.5 text-white"><X className="h-4 w-4" /></button>
              </div>
            ) : (
              <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 p-8 text-center transition-colors hover:border-violet-400 dark:border-slate-700">
                <ImagePlus className="h-8 w-8 text-slate-400" />
                <p className="mt-2 text-sm text-slate-500">Click to upload a photo</p>
                <input type="file" accept="image/*" onChange={handleImage} className="hidden" />
              </label>
            )}
          </Card>

          {/* Date */}
          <Card>
            <div className="mb-3 flex items-center gap-2">
              <Calendar className="h-5 w-5 text-violet-500" />
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">When did it happen?</h2>
            </div>
            <input type="datetime-local" value={occurredAt} onChange={(e) => setOccurredAt(e.target.value)} className="input-field" />
          </Card>
        </div>

        {/* Right column */}
        <div className="space-y-6">
          {/* Map */}
          <Card className="p-0">
            <div className="border-b border-slate-200/70 p-4 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <MapPin className="h-5 w-5 text-violet-500" />
                <h2 className="text-sm font-bold text-slate-900 dark:text-white">Location</h2>
              </div>
              <p className="mt-1 text-xs text-slate-500">Click the map to set the incident location.</p>
            </div>
            <div className="h-64">
              <MapView
                center={lat && lng ? [lat, lng] : coords ? [coords.lat, coords.lng] : [28.6139, 77.209]}
                zoom={14}
                markers={lat && lng ? [{ position: [lat, lng], icon: makeColorIcon(CATEGORY_COLORS[category]) }] : []}
                onMapClick={(la, ln) => { setLat(la); setLng(ln); reverseGeocode(la, ln).then(setLocationName); }}
              />
            </div>
            <div className="p-4">
              {locationName && <p className="text-xs text-slate-500">{locationName}</p>}
              {lat && lng && <p className="mt-1 text-xs text-slate-400">{lat.toFixed(4)}, {lng.toFixed(4)}</p>}
            </div>
          </Card>

          {/* Anonymous */}
          <Card>
            <label className="flex items-center gap-3">
              <button onClick={() => setAnonymous((a) => !a)} className={`relative h-6 w-11 rounded-full transition-colors ${anonymous ? 'bg-violet-600' : 'bg-slate-300 dark:bg-slate-700'}`}>
                <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${anonymous ? 'translate-x-5' : 'translate-x-0.5'}`} />
              </button>
              <div>
                <p className="flex items-center gap-1 text-sm font-semibold text-slate-800 dark:text-slate-100"><Lock className="h-3.5 w-3.5" /> Report anonymously</p>
                <p className="text-xs text-slate-500">Your identity won't be attached.</p>
              </div>
            </label>
          </Card>

          <button onClick={submit} disabled={submitting} className="btn-primary w-full">
            {submitting ? <Spinner /> : <><Send className="h-4 w-4" /> Submit report</>}
          </button>
        </div>
      </div>
    </div>
  );
}
