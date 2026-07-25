import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL as string;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string;

export const supabase = createClient(url, anonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
});

export type Profile = {
  id: string;
  full_name: string | null;
  phone: string | null;
  avatar_url: string | null;
  notify_email: boolean;
  notify_push: boolean;
  notify_sms: boolean;
  role: 'user' | 'admin';
  created_at: string;
};

export type EmergencyContact = {
  id: string;
  user_id: string;
  name: string;
  phone: string;
  relation: string | null;
  is_primary: boolean;
  created_at: string;
};

export type IncidentCategory =
  | 'harassment'
  | 'stalking'
  | 'poor_lighting'
  | 'unsafe_road'
  | 'suspicious_activity'
  | 'theft'
  | 'other';

export type IncidentStatus = 'pending' | 'approved' | 'rejected';

export type IncidentReport = {
  id: string;
  user_id: string | null;
  category: IncidentCategory;
  description: string | null;
  image_url: string | null;
  lat: number | null;
  lng: number | null;
  location_name: string | null;
  occurred_at: string;
  anonymous: boolean;
  status: IncidentStatus;
  created_at: string;
};

export type ChatMessage = {
  id: string;
  user_id: string;
  role: 'user' | 'assistant';
  content: string;
  created_at: string;
};

export type AppNotification = {
  id: string;
  user_id: string;
  title: string;
  message: string | null;
  type: string;
  read: boolean;
  created_at: string;
};

export type SosLog = {
  id: string;
  user_id: string;
  lat: number | null;
  lng: number | null;
  location_name: string | null;
  contacts_notified: number;
  status: 'sent' | 'failed' | 'cancelled';
  created_at: string;
};

export type SafetyLocation = {
  id: string;
  name: string;
  lat: number;
  lng: number;
  safety_score: number;
  category: string | null;
  created_at: string;
};

export const CATEGORY_LABELS: Record<IncidentCategory, string> = {
  harassment: 'Harassment',
  stalking: 'Stalking',
  poor_lighting: 'Poor Street Lighting',
  unsafe_road: 'Unsafe Road',
  suspicious_activity: 'Suspicious Activity',
  theft: 'Theft',
  other: 'Other',
};

export const CATEGORY_COLORS: Record<IncidentCategory, string> = {
  harassment: '#ec4899',
  stalking: '#a855f7',
  poor_lighting: '#f59e0b',
  unsafe_road: '#ef4444',
  suspicious_activity: '#6366f1',
  theft: '#10b981',
  other: '#64748b',
};
