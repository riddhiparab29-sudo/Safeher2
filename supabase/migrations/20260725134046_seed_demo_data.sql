/*
# Seed demo incident reports and promote demo admin

## Overview
Adds sample approved incident reports so the Community Safety Map, Analytics, and Admin Panel
display meaningful data out of the box for the hackathon demo. Also promotes one existing
user to admin role so the Admin Panel is reachable.

## Changes
1. Promotes an existing profile to admin role (idempotent — only if a profile exists).
2. Inserts demo incident reports across categories and locations around the seeded
   `locations` (Delhi-area coordinates). All marked `approved` so they appear on the
   community map immediately.

## Security
No RLS or schema changes. Inserts use real existing user ids as `user_id` so ownership
policies are satisfied; reports are non-anonymous for simplicity.
*/

-- Promote the most recently created profile to admin (demo purposes)
UPDATE profiles
SET role = 'admin'
WHERE id = (SELECT id FROM profiles ORDER BY created_at DESC LIMIT 1);

-- Seed demo incident reports tied to existing users
INSERT INTO incident_reports (user_id, category, description, lat, lng, location_name, occurred_at, anonymous, status)
SELECT u.id, r.category, r.description, r.lat, r.lng, r.location_name, r.occurred_at, r.anonymous, 'approved'
FROM (VALUES
  ('harassment', 'Catcalling and following near the market entrance at night.', 28.6304, 77.2177, 'Old Market', NOW() - INTERVAL '2 days', false),
  ('poor_lighting', 'Street lights broken for 3 weeks on this stretch.', 28.5921, 77.2295, 'Riverside Park', NOW() - INTERVAL '5 days', true),
  ('suspicious_activity', 'A man was loitering and watching women near the metro exit.', 28.6420, 77.2167, 'Metro Station North', NOW() - INTERVAL '1 day', false),
  ('theft', 'Phone snatched while waiting for a bus.', 28.6139, 77.2090, 'City Center', NOW() - INTERVAL '3 days', false),
  ('unsafe_road', 'No footpath and fast traffic — dangerous to walk after sunset.', 28.6500, 77.2500, 'Industrial Zone', NOW() - INTERVAL '6 days', true),
  ('stalking', 'Someone followed me for 15 minutes on the way home.', 28.6100, 77.2300, 'Lakeside Road', NOW() - INTERVAL '4 days', false),
  ('harassment', 'Group of men making inappropriate comments near campus gate.', 28.5449, 77.1928, 'University Campus', NOW() - INTERVAL '8 days', false),
  ('theft', 'Bag stolen from a crowded bus stop.', 28.5355, 77.3910, 'Tech Hub', NOW() - INTERVAL '10 days', true),
  ('poor_lighting', 'Entire alley is pitch dark after 7pm.', 28.5921, 77.2295, 'Riverside Park', NOW() - INTERVAL '12 days', false),
  ('suspicious_activity', 'Unmarked van parked suspiciously near the park for several nights.', 28.6304, 77.2177, 'Old Market', NOW() - INTERVAL '15 days', false)
) AS r(category, description, lat, lng, location_name, occurred_at, anonymous)
CROSS JOIN (SELECT id FROM profiles ORDER BY created_at DESC LIMIT 1) u
WHERE NOT EXISTS (SELECT 1 FROM incident_reports LIMIT 1);
