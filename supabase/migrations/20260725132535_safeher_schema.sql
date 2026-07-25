/*
# SafeHer — Women's Safety App Schema

## Overview
Creates the full data model for SafeHer: a women's safety platform with incident reporting,
emergency contacts, AI chat history, SOS logs, notifications, and admin moderation.

## New Tables
1. `profiles` — extends auth.users with display name, avatar, phone, notification prefs, role.
2. `emergency_contacts` — user's personal emergency contacts (name, phone, relation, is_primary).
3. `incident_reports` — community-reported safety incidents (category, description, location, image, anonymous flag, moderation status).
4. `chat_history` — AI safety assistant conversation messages (role, content).
5. `notifications` — in-app notifications (title, message, type, read flag).
6. `sos_logs` — emergency SOS activations with location and status.
7. `locations` — curated named locations with safety scores (used for safe route + analytics).

## Security
- RLS enabled on every table.
- profiles / emergency_contacts / chat_history / notifications / sos_logs are owner-scoped (auth.uid() = user_id).
- incident_reports: anyone authenticated can read (community map); only owner can insert/update/delete.
  Admins (profiles.role = 'admin') can update status (approve/reject) and delete any report.
- locations: readable by all authenticated (shared reference data); only admins can write.

## Notes
- Owner columns default to auth.uid() so inserts omitting user_id succeed.
- incident_reports.user_id is nullable to support anonymous reports (stored as null when anonymous).
  Anonymous reports are readable by all (no ownership key), but only the original reporter or admin can delete.
*/

-- PROFILES
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text,
  phone text,
  avatar_url text,
  notify_email boolean NOT NULL DEFAULT true,
  notify_push boolean NOT NULL DEFAULT true,
  notify_sms boolean NOT NULL DEFAULT false,
  role text NOT NULL DEFAULT 'user' CHECK (role IN ('user','admin')),
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "select_own_profile" ON profiles;
CREATE POLICY "select_own_profile" ON profiles FOR SELECT TO authenticated USING (auth.uid() = id);
DROP POLICY IF EXISTS "insert_own_profile" ON profiles;
CREATE POLICY "insert_own_profile" ON profiles FOR INSERT TO authenticated WITH CHECK (auth.uid() = id);
DROP POLICY IF EXISTS "update_own_profile" ON profiles;
CREATE POLICY "update_own_profile" ON profiles FOR UPDATE TO authenticated USING (auth.uid() = id) WITH CHECK (auth.uid() = id);

-- EMERGENCY CONTACTS
CREATE TABLE IF NOT EXISTS emergency_contacts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  name text NOT NULL,
  phone text NOT NULL,
  relation text,
  is_primary boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE emergency_contacts ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "select_own_contacts" ON emergency_contacts;
CREATE POLICY "select_own_contacts" ON emergency_contacts FOR SELECT TO authenticated USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "insert_own_contacts" ON emergency_contacts;
CREATE POLICY "insert_own_contacts" ON emergency_contacts FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "update_own_contacts" ON emergency_contacts;
CREATE POLICY "update_own_contacts" ON emergency_contacts FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "delete_own_contacts" ON emergency_contacts;
CREATE POLICY "delete_own_contacts" ON emergency_contacts FOR DELETE TO authenticated USING (auth.uid() = user_id);

-- INCIDENT REPORTS
CREATE TABLE IF NOT EXISTS incident_reports (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  category text NOT NULL CHECK (category IN ('harassment','stalking','poor_lighting','unsafe_road','suspicious_activity','theft','other')),
  description text,
  image_url text,
  lat double precision,
  lng double precision,
  location_name text,
  occurred_at timestamptz NOT NULL DEFAULT now(),
  anonymous boolean NOT NULL DEFAULT false,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','approved','rejected')),
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE incident_reports ENABLE ROW LEVEL SECURITY;
-- Anyone authenticated can read all reports (community safety map)
DROP POLICY IF EXISTS "read_all_reports" ON incident_reports;
CREATE POLICY "read_all_reports" ON incident_reports FOR SELECT TO authenticated USING (true);
-- Insert: owner must match (or be null for anonymous — but anon inserts still need a session, so user_id set by default)
DROP POLICY IF EXISTS "insert_reports" ON incident_reports;
CREATE POLICY "insert_reports" ON incident_reports FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id OR user_id IS NULL);
-- Update: owner or admin
DROP POLICY IF EXISTS "update_reports" ON incident_reports;
CREATE POLICY "update_reports" ON incident_reports FOR UPDATE TO authenticated USING (auth.uid() = user_id OR EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin')) WITH CHECK (true);
-- Delete: owner or admin
DROP POLICY IF EXISTS "delete_reports" ON incident_reports;
CREATE POLICY "delete_reports" ON incident_reports FOR DELETE TO authenticated USING (auth.uid() = user_id OR EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin'));

-- CHAT HISTORY
CREATE TABLE IF NOT EXISTS chat_history (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  role text NOT NULL CHECK (role IN ('user','assistant')),
  content text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE chat_history ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "select_own_chat" ON chat_history;
CREATE POLICY "select_own_chat" ON chat_history FOR SELECT TO authenticated USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "insert_own_chat" ON chat_history;
CREATE POLICY "insert_own_chat" ON chat_history FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "delete_own_chat" ON chat_history;
CREATE POLICY "delete_own_chat" ON chat_history FOR DELETE TO authenticated USING (auth.uid() = user_id);

-- NOTIFICATIONS
CREATE TABLE IF NOT EXISTS notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  title text NOT NULL,
  message text,
  type text NOT NULL DEFAULT 'info',
  read boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "select_own_notifications" ON notifications;
CREATE POLICY "select_own_notifications" ON notifications FOR SELECT TO authenticated USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "insert_own_notifications" ON notifications;
CREATE POLICY "insert_own_notifications" ON notifications FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "update_own_notifications" ON notifications;
CREATE POLICY "update_own_notifications" ON notifications FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "delete_own_notifications" ON notifications;
CREATE POLICY "delete_own_notifications" ON notifications FOR DELETE TO authenticated USING (auth.uid() = user_id);

-- SOS LOGS
CREATE TABLE IF NOT EXISTS sos_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  lat double precision,
  lng double precision,
  location_name text,
  contacts_notified integer NOT NULL DEFAULT 0,
  status text NOT NULL DEFAULT 'sent' CHECK (status IN ('sent','failed','cancelled')),
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE sos_logs ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "select_own_sos" ON sos_logs;
CREATE POLICY "select_own_sos" ON sos_logs FOR SELECT TO authenticated USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "insert_own_sos" ON sos_logs;
CREATE POLICY "insert_own_sos" ON sos_logs FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

-- LOCATIONS (shared reference data)
CREATE TABLE IF NOT EXISTS locations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  lat double precision NOT NULL,
  lng double precision NOT NULL,
  safety_score integer NOT NULL DEFAULT 50 CHECK (safety_score BETWEEN 0 AND 100),
  category text,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE locations ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "read_locations" ON locations;
CREATE POLICY "read_locations" ON locations FOR SELECT TO authenticated USING (true);
DROP POLICY IF EXISTS "admin_write_locations" ON locations;
CREATE POLICY "admin_write_locations" ON locations FOR INSERT TO authenticated WITH CHECK (EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin'));
DROP POLICY IF EXISTS "admin_update_locations" ON locations;
CREATE POLICY "admin_update_locations" ON locations FOR UPDATE TO authenticated USING (EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin'));

-- Indexes
CREATE INDEX IF NOT EXISTS idx_incident_reports_category ON incident_reports(category);
CREATE INDEX IF NOT EXISTS idx_incident_reports_status ON incident_reports(status);
CREATE INDEX IF NOT EXISTS idx_incident_reports_created ON incident_reports(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_emergency_contacts_user ON emergency_contacts(user_id);
CREATE INDEX IF NOT EXISTS idx_chat_history_user ON chat_history(user_id, created_at);
CREATE INDEX IF NOT EXISTS idx_notifications_user ON notifications(user_id, read);
CREATE INDEX IF NOT EXISTS idx_sos_logs_user ON sos_logs(user_id, created_at DESC);

-- Seed some shared locations for the safe-route / analytics demo
INSERT INTO locations (name, lat, lng, safety_score, category) VALUES
('City Center', 28.6139, 77.2090, 72, 'commercial'),
('Riverside Park', 28.5921, 77.2295, 45, 'park'),
('Tech Hub', 28.5355, 77.3910, 80, 'commercial'),
('Old Market', 28.6304, 77.2177, 38, 'market'),
('University Campus', 28.5449, 77.1928, 85, 'educational'),
('Metro Station North', 28.6420, 77.2167, 70, 'transit'),
('Lakeside Road', 28.6100, 77.2300, 55, 'residential'),
('Industrial Zone', 28.6500, 77.2500, 30, 'industrial')
ON CONFLICT DO NOTHING;
