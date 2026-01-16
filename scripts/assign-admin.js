#!/usr/bin/env node
// Usage: SUPABASE_URL=... SUPABASE_SERVICE_ROLE_KEY=... ADMIN_EMAIL=you@example.com node scripts/assign-admin.js

const { createClient } = require('@supabase/supabase-js');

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
  const { data: users, error: userError } = await supabase.auth.admin.listUsers({ email });
  if (userError) {
    console.error('Error fetching user:', userError);
    process.exit(1);
  }

  if (!users || users.length === 0) {
    console.error('No user found with that email');
    process.exit(1);
  }

  const userId = users[0].id;

  // Insert or upsert role
  const { error: insertError } = await supabase.from('user_roles').upsert({ user_id: userId, role: 'admin' }, { onConflict: 'user_id' });

  if (insertError) {
    console.error('Error inserting role:', insertError);
    process.exit(1);
  }

  console.log('Assigned admin to user:', email, userId);
}

main().catch(err => { console.error(err); process.exit(1); });
