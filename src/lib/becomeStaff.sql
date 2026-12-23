-- ============================================================
-- PROMOTE A USER TO ADMIN OR MODERATOR
-- Run in Supabase SQL Editor
--
-- 1. Sign up as a normal user on the app first (creates auth.users row)
-- 2. Find your auth user ID: Supabase Dashboard → Authentication → Users
-- 3. Replace the UUID below, then run:
-- ============================================================

-- Promote to admin
UPDATE auth.users
SET raw_user_meta_data = jsonb_set(
  COALESCE(raw_user_meta_data, '{}'::jsonb),
  '{role}',
  '"admin"'
)
WHERE email = 'your-email@example.com';

-- Promote to moderator
UPDATE auth.users
SET raw_user_meta_data = jsonb_set(
  COALESCE(raw_user_meta_data, '{}'::jsonb),
  '{role}',
  '"moderator"'
)
WHERE email = 'your-email@example.com';

-- Also ensure a profiles row exists with the matching role
INSERT INTO public.profiles (id, username, email, role)
SELECT id, email, email, 'admin'
FROM auth.users
WHERE email = 'your-email@example.com'
ON CONFLICT (id) DO UPDATE SET role = 'admin';

-- IMPORTANT: after changing user_metadata.role, the user must sign out and sign in again
-- for the JWT to reflect the new role — or just reload; the AuthProvider reads from
-- session.user.user_metadata which refreshes on session change.