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

  const listRes = await supabase.auth.admin.listUsers({ email });
  const users = (listRes?.data && (listRes.data.users || listRes.data)) || listRes?.users || listRes?.data || [];

  if (!users || users.length === 0) {
    console.error('No user found with that email');
    process.exit(1);
  }

  const user = users[0];
  const userId = user.id || user.user?.id || user.uid || user.user_id;
  if (!userId) {
    console.error('Unable to determine user id from response:', user);
    process.exit(1);
  }

  const payload = {
    user_id: userId,
    onboarding_completed: false,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    first_name: user.user_metadata?.name || null,
    avatar_url: user.user_metadata?.picture || null,
    language: 'pt',
    theme: 'system'
  };

  const { data, error } = await supabase
    .from('profiles')
    .upsert(payload, { onConflict: 'user_id' })
    .select()
    .single();

  if (error) {
    console.error('Error upserting profile:', error);
    process.exit(1);
  }

  console.log('Profile upserted:', JSON.stringify(data, null, 2));
}

main().catch(err => { console.error(err); process.exit(1); });
