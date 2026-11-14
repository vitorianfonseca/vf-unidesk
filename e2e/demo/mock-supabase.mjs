// Substitui o Supabase no browser de teste: interceta auth, REST, storage e
// funções, e responde a partir de uma base de dados em memória.
// Não toca em nenhum backend real.

import { buildFixtures, USER_ID, USER_EMAIL } from './fixtures.mjs';

const b64url = (obj) => Buffer.from(JSON.stringify(obj)).toString('base64url');

function fakeSession() {
  const nowS = Math.floor(Date.now() / 1000);
  const exp = nowS + 60 * 60 * 24 * 365;
  const user = {
    id: USER_ID,
    aud: 'authenticated',
    role: 'authenticated',
    email: USER_EMAIL,
    email_confirmed_at: new Date(Date.now() - 864e5 * 60).toISOString(),
    app_metadata: { provider: 'email', providers: ['email'] },
    user_metadata: { first_name: 'Vitória', last_name: 'Fonseca' },
    identities: [],
    created_at: new Date(Date.now() - 864e5 * 60).toISOString(),
    updated_at: new Date().toISOString(),
  };
  const access_token = [
    b64url({ alg: 'HS256', typ: 'JWT' }),
    b64url({ sub: USER_ID, aud: 'authenticated', role: 'authenticated', email: USER_EMAIL, exp, iat: nowS }),
    'demo-signature',
  ].join('.');
  return { access_token, refresh_token: 'demo-refresh', token_type: 'bearer', expires_in: exp - nowS, expires_at: exp, user };
}

function cast(raw) {
  if (raw === 'null') return null;
  if (raw === 'true') return true;
  if (raw === 'false') return false;
  return raw;
}

const loose = (a, b) => (a === null || a === undefined ? b === null : String(a) === String(b));

function cmp(a, b) {
  if (a === null || a === undefined) return -1;
  if (b === null || b === undefined) return 1;
  const na = Number(a); const nb = Number(b);
  if (!Number.isNaN(na) && !Number.isNaN(nb) && typeof a !== 'boolean') return na - nb;
  return String(a) < String(b) ? -1 : String(a) > String(b) ? 1 : 0;
}

function likeToRegex(pattern, flags) {
  const escaped = pattern.replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/[%*]/g, '.*');
  return new RegExp(`^${escaped}$`, flags);
}

/** Um filtro PostgREST do tipo `eq.valor`, `in.(a,b)`, `not.is.null`… */
function matches(value, expr) {
  let negate = false;
  let rest = expr;
  if (rest.startsWith('not.')) { negate = true; rest = rest.slice(4); }
  const dot = rest.indexOf('.');
  const op = rest.slice(0, dot);
  const arg = rest.slice(dot + 1);
  let ok;
  switch (op) {
    case 'eq': ok = loose(value, cast(arg)) && !(value === null && arg !== 'null'); break;
    case 'neq': ok = !loose(value, cast(arg)); break;
    case 'gt': ok = value !== null && cmp(value, arg) > 0; break;
    case 'gte': ok = value !== null && cmp(value, arg) >= 0; break;
    case 'lt': ok = value !== null && cmp(value, arg) < 0; break;
    case 'lte': ok = value !== null && cmp(value, arg) <= 0; break;
    case 'is': ok = (value ?? null) === cast(arg); break;
    case 'in': {
      const list = arg.replace(/^\(|\)$/g, '').split(',').map((s) => s.replace(/^"|"$/g, ''));
      ok = list.some((item) => loose(value, item));
      break;
    }
    case 'like': ok = typeof value === 'string' && likeToRegex(arg, '').test(value); break;
    case 'ilike': ok = typeof value === 'string' && likeToRegex(arg, 'i').test(value); break;
    default: ok = true;
  }
  return negate ? !ok : ok;
}

const RESERVED = new Set(['select', 'order', 'limit', 'offset', 'on_conflict', 'columns']);

function filterRows(rows, params) {
  let out = rows;
  for (const [key, expr] of params) {
    if (RESERVED.has(key)) continue;
    if (key === 'or' || key === 'and') continue; // a app não usa
    out = out.filter((row) => matches(row[key] ?? null, expr));
  }
  return out;
}

function orderRows(rows, params) {
  const order = params.get('order');
  if (!order) return rows;
  const keys = order.split(',').map((part) => {
    const [col, dir] = part.split('.');
    return { col, desc: dir === 'desc' };
  });
  return [...rows].sort((a, b) => {
    for (const { col, desc } of keys) {
      const c = cmp(a[col], b[col]);
      if (c !== 0) return desc ? -c : c;
    }
    return 0;
  });
}

function embed(db, table, rows, select) {
  if (table === 'courses' && select && select.includes('institution')) {
    return rows.map((r) => ({ ...r, institution: db.institutions.find((i) => i.id === r.institution_id) ?? null }));
  }
  return rows;
}

const newId = () => crypto.randomUUID();

const slugify = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

function runRpc(db, fn, args) {
  const now = new Date().toISOString();
  const stamp = { created_at: now, updated_at: now };
  switch (fn) {
    case 'get_user_role': return 'user';
    case 'has_role': return false;
    case 'create_subject': {
      const row = {
        id: newId(), user_id: USER_ID, name: args.p_name, abbreviation: args.p_abbreviation ?? null,
        slug: slugify(args.p_abbreviation || args.p_name), code: args.p_code ?? null, color: args.p_color ?? null,
        credits: args.p_credits ?? null, professor: args.p_professor ?? null, room: args.p_room ?? null,
        semester: args.p_semester ?? null, academic_year: args.p_academic_year ?? null, schedule: null,
        min_attendance_pct: 75, ...stamp,
      };
      db.subjects.push(row);
      return row.id;
    }
    case 'update_subject': {
      const row = db.subjects.find((s) => s.id === args.p_id || s.id === args.p_subject_id);
      if (row) {
        for (const [k, v] of Object.entries(args)) {
          const col = k.replace(/^p_/, '');
          if (col in row && col !== 'id') row[col] = v;
        }
        row.updated_at = now;
      }
      return row?.id ?? null;
    }
    case 'create_note': {
      const row = {
        id: newId(), user_id: USER_ID, subject_id: args.p_subject_id, folder_id: args.p_folder_id ?? null,
        parent_id: null, title: args.p_title, content: args.p_content ?? null, content_type: 'blocknote',
        is_favorite: args.p_is_favorite ?? false, deleted_at: null, ...stamp,
      };
      db.notes.push(row);
      return row.id;
    }
    case 'update_note': {
      const row = db.notes.find((n) => n.id === args.p_id || n.id === args.p_note_id);
      if (row) {
        if (args.p_title !== undefined) row.title = args.p_title;
        if (args.p_content !== undefined) row.content = args.p_content;
        row.updated_at = now;
      }
      return row?.id ?? null;
    }
    case 'create_folder': {
      const row = { id: newId(), user_id: USER_ID, subject_id: args.p_subject_id, parent_id: args.p_parent_id ?? null, name: args.p_name, ...stamp };
      db.folders.push(row);
      return row.id;
    }
    case 'create_file': {
      const row = {
        id: newId(), user_id: USER_ID, subject_id: args.p_subject_id, folder_id: args.p_folder_id ?? null,
        name: args.p_name, file_path: args.p_file_path, file_type: args.p_file_type ?? null, file_size: args.p_file_size ?? null, ...stamp,
      };
      db.files.push(row);
      return row.id;
    }
    default: return null;
  }
}

const CORS = {
  'access-control-allow-origin': '*',
  'access-control-allow-headers': '*',
  'access-control-allow-methods': 'GET,POST,PATCH,PUT,DELETE,HEAD,OPTIONS',
  'access-control-expose-headers': 'content-range',
};

const json = (route, status, body, headers = {}) =>
  route.fulfill({ status, headers: { 'content-type': 'application/json', ...CORS, ...headers }, body: body === undefined ? '' : JSON.stringify(body) });

/**
 * @param {import('playwright').Page} page
 * @param {{ supabaseUrl: string, empty?: boolean, offline?: boolean, signedIn?: boolean, now?: Date }} options
 * @returns {Promise<{ db: Record<string, any[]>, unhandled: string[] }>}
 */
export async function mockSupabase(page, { supabaseUrl, empty = false, offline = false, signedIn = true, now } = {}) {
  const origin = new URL(supabaseUrl).origin;
  const ref = new URL(supabaseUrl).hostname.split('.')[0];
  const db = buildFixtures({ now, empty });
  const unhandled = [];
  const session = fakeSession();

  if (signedIn) {
    await page.addInitScript(([key, value]) => {
      try { window.localStorage.setItem(key, value); } catch { /* sem localStorage */ }
    }, [`sb-${ref}-auth-token`, JSON.stringify(session)]);
  }

  // O realtime não existe aqui: fecha-se o socket sem erro de consola.
  await page.routeWebSocket(`${origin.replace(/^http/, 'ws')}/**`, (ws) => {
    ws.onMessage(() => {});
  });

  await page.route(`${origin}/**`, async (route) => {
    const req = route.request();
    const url = new URL(req.url());
    const method = req.method();

    if (offline) return route.abort('internetdisconnected');
    if (method === 'OPTIONS') return route.fulfill({ status: 204, headers: CORS });

    // ── Auth ────────────────────────────────────────────────────────────
    if (url.pathname.startsWith('/auth/v1/')) {
      const path = url.pathname.slice('/auth/v1/'.length);
      if (path === 'user' && method === 'GET') return signedIn ? json(route, 200, session.user) : json(route, 401, { message: 'not authenticated' });
      if (path === 'token') {
        const body = req.postDataJSON?.() ?? {};
        if (url.searchParams.get('grant_type') === 'password' && body.password === 'errada') {
          return json(route, 400, { error: 'invalid_grant', error_description: 'Invalid login credentials', msg: 'Invalid login credentials' });
        }
        return json(route, 200, session);
      }
      if (path === 'signup') return json(route, 200, session);
      if (path === 'recover') return json(route, 200, {});
      if (path === 'user' && method === 'PUT') return json(route, 200, session.user);
      if (path === 'logout') return route.fulfill({ status: 204, headers: CORS });
      return json(route, 200, {});
    }

    // ── RPC ─────────────────────────────────────────────────────────────
    if (url.pathname.startsWith('/rest/v1/rpc/')) {
      const fn = url.pathname.slice('/rest/v1/rpc/'.length);
      return json(route, 200, runRpc(db, fn, req.postDataJSON?.() ?? {}));
    }

    // ── Tabelas ─────────────────────────────────────────────────────────
    if (url.pathname.startsWith('/rest/v1/')) {
      const table = url.pathname.slice('/rest/v1/'.length);
      if (!db[table]) db[table] = [];
      const params = url.searchParams;
      const headers = req.headers();
      const wantsObject = (headers.accept ?? '').includes('vnd.pgrst.object');
      const prefer = headers.prefer ?? '';
      const stampNow = new Date().toISOString();

      const reply = (rows, status = 200) => {
        const shaped = embed(db, table, rows, params.get('select'));
        const range = { 'content-range': `0-${Math.max(shaped.length - 1, 0)}/${shaped.length}` };
        if (wantsObject) {
          if (shaped.length !== 1) {
            return json(route, 406, { code: 'PGRST116', message: 'JSON object requested, multiple (or no) rows returned', details: `The result contains ${shaped.length} rows`, hint: null });
          }
          return json(route, status, shaped[0], range);
        }
        return json(route, status, shaped, range);
      };

      if (method === 'GET' || method === 'HEAD') {
        let rows = orderRows(filterRows(db[table], params), params);
        const total = rows.length;
        const offset = Number(params.get('offset') ?? 0);
        const limit = params.get('limit');
        rows = rows.slice(offset, limit ? offset + Number(limit) : undefined);
        if (method === 'HEAD') {
          return route.fulfill({ status: 200, headers: { ...CORS, 'content-range': `0-${Math.max(total - 1, 0)}/${total}` } });
        }
        return reply(rows);
      }

      if (method === 'POST') {
        const body = req.postDataJSON();
        const items = Array.isArray(body) ? body : [body];
        const inserted = items.map((item) => ({
          id: newId(),
          created_at: stampNow,
          ...(table === 'attendance' || table === 'notifications' ? {} : { updated_at: stampNow }),
          ...(table === 'notes' ? { deleted_at: null, content_type: 'blocknote', parent_id: null } : {}),
          ...(table === 'notifications' ? { read: false } : {}),
          ...item,
        }));
        db[table].push(...inserted);
        if (prefer.includes('return=representation')) return reply(inserted, 201);
        return route.fulfill({ status: 201, headers: CORS });
      }

      if (method === 'PATCH') {
        const body = req.postDataJSON();
        const target = filterRows(db[table], params);
        for (const row of target) {
          Object.assign(row, body);
          if ('updated_at' in row) row.updated_at = stampNow;
        }
        if (prefer.includes('return=representation')) return reply(target);
        return route.fulfill({ status: 204, headers: CORS });
      }

      if (method === 'DELETE') {
        const target = new Set(filterRows(db[table], params));
        db[table] = db[table].filter((row) => !target.has(row));
        if (prefer.includes('return=representation')) return reply([...target]);
        return route.fulfill({ status: 204, headers: CORS });
      }
    }

    // ── Storage e funções ───────────────────────────────────────────────
    if (url.pathname.startsWith('/storage/v1/object/sign/')) {
      return json(route, 200, { signedURL: `/object/sign/demo?token=demo` });
    }
    if (url.pathname.startsWith('/storage/v1/')) {
      if (method === 'GET') return route.fulfill({ status: 404, headers: CORS, body: '' });
      return json(route, 200, { Key: 'demo/ficheiro', path: 'demo/ficheiro' });
    }
    if (url.pathname.startsWith('/functions/v1/')) return json(route, 200, { ok: true, events: [] });

    unhandled.push(`${method} ${url.pathname}`);
    return json(route, 200, {});
  });

  return { db, unhandled };
}
