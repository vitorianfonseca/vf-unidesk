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

  // Find user by email (Admin API). Handle different response shapes.
  const listRes = await supabase.auth.admin.listUsers({ email });
  const userError = listRes.error || null;
  if (userError) {
    console.error('Error fetching user:', userError);
    process.exit(1);
  }

  // supabase-js may return { data: { users: [] } } or { users: [] } or { data: [] }
  const users = (listRes?.data && (listRes.data.users || listRes.data)) || listRes?.users || listRes?.data || [];

  if (!users || users.length === 0) {
    console.error('No user found with that email');
    process.exit(1);
  }

  const userId = users[0].id || users[0]?.user?.id || users[0]?.uid || users[0]?.user_id;
  if (!userId) {
    console.error('Unable to determine user id from response:', users[0]);
    process.exit(1);
  }

  // Insert or upsert role
  const { error: insertError } = await supabase.from('user_roles').upsert({ user_id: userId, role: 'admin' }, { onConflict: 'user_id' });

  if (insertError) {
    console.error('Error inserting role:', insertError);
    process.exit(1);
  }

  console.log('Assigned admin to user:', email, userId);
}

main().catch(err => { console.error(err); process.exit(1); });
