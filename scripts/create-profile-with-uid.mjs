#!/usr/bin/env node
import { createClient } from '@supabase/supabase-js';

async function main() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const userId = process.env.USER_ID;

  if (!url || !key || !userId) {
    console.error('Missing env vars. Provide SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, USER_ID');
    process.exit(1);
  }

  const supabase = createClient(url, key);

  const payload = {
    user_id: userId,
    onboarding_completed: false,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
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
