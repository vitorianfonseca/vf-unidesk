#!/usr/bin/env node
import { createClient } from '@supabase/supabase-js';

async function main() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const email = process.env.ADMIN_EMAIL;

  if (!url || !key || !email) {
    console.error('Missing env vars. Provide SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, ADMIN_EMAIL');
    process.exit(1);
  }

  const supabase = createClient(url, key);

  // Find user by email
  const listRes = await supabase.auth.admin.listUsers({ email });
  const users = (listRes?.data && (listRes.data.users || listRes.data)) || listRes?.users || listRes?.data || [];

  if (!users || users.length === 0) {
    console.log('NO_USER');
    process.exit(0);
  }

  const user = users[0];
  const userId = user.id || user.user?.id || user.uid || user.user_id;

  console.log('USER_ID:', userId);
  console.log('USER_RAW:', JSON.stringify(user, null, 2));

  // Check user_roles
  const { data: roles, error: rolesError } = await supabase.from('user_roles').select('*').eq('user_id', userId);
  if (rolesError) {
    console.error('Error fetching user_roles:', rolesError);
  } else {
    console.log('USER_ROLES:', JSON.stringify(roles, null, 2));
  }

  // Check profile
  const { data: profiles, error: profilesError } = await supabase.from('profiles').select('*').eq('user_id', userId);
  if (profilesError) {
    console.error('Error fetching profiles:', profilesError);
  } else {
    console.log('PROFILES:', JSON.stringify(profiles, null, 2));
  }

  // Print note about next steps
  console.log('\n-- Done. If you want me to assign admin or reset onboarding, reply with: assign-admin OR reset-onboarding');
}

main().catch(err => { console.error(err); process.exit(1); });
