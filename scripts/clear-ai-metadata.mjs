// Remove ai_api_key_claude e ai_provider do user_metadata de todos os
// utilizadores. Corre uma vez, depois de a IA ter sido removida da app.
//
// O GoTrue do Supabase funde (merge) o user_metadata em updateUserById —
// uma chave só é removida quando é enviada explicitamente com valor null.
// Por isso este script envia { ai_api_key_claude: null, ai_provider: null }
// em vez de apagar as chaves do objeto local antes de o enviar.
//
// Uso:
//   SUPABASE_URL=... SUPABASE_SERVICE_ROLE_KEY=... node scripts/clear-ai-metadata.mjs
//
// A service_role key tem poderes de administrador. Nunca a commitar.

import { createClient } from '@supabase/supabase-js';

const url = process.env.SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!url || !serviceKey) {
  console.error('Faltam SUPABASE_URL e/ou SUPABASE_SERVICE_ROLE_KEY.');
  process.exit(1);
}

const admin = createClient(url, serviceKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

let page = 1;
let limpos = 0;

for (;;) {
  const { data, error } = await admin.auth.admin.listUsers({ page, perPage: 200 });
  if (error) {
    console.error('Erro a listar utilizadores:', error.message);
    process.exit(1);
  }
  if (data.users.length === 0) break;

  for (const user of data.users) {
    const meta = user.user_metadata ?? {};
    if (!('ai_api_key_claude' in meta) && !('ai_provider' in meta)) continue;

    const { error: updateError } = await admin.auth.admin.updateUserById(user.id, {
      user_metadata: { ai_api_key_claude: null, ai_provider: null },
    });

    if (updateError) {
      console.error(`Falhou para ${user.id}:`, updateError.message);
    } else {
      limpos += 1;
      console.log(`Limpo: ${user.id}`);
    }
  }

  page += 1;
}

console.log(`\nFeito. ${limpos} utilizador(es) limpo(s).`);
