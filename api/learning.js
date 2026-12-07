import { SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY } from '../js/config.js';

// Only the existing read-only learning RPCs are exposed. No service-role key,
// arbitrary upstream URL, table name, or user ID is accepted.
const RPC = new Set(['lm_progress_summary', 'lm_daily_game_v171']);
const LANG = new Set(['de', 'en', 'es', 'fr', 'it']);
const VERSION = '20.0.0';

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'private, no-store, max-age=0');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Lingua-Backend', VERSION);
  const send = (status, data) => res.status(status).json(data);
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return send(405, { message: 'Method not allowed' });
  }
  const auth = req.headers.authorization;
  if (typeof auth !== 'string' || auth.length > 8192 || !/^Bearer [\w-]+\.[\w-]+\.[\w-]+$/.test(auth)) {
    return send(401, { message: 'Authentication required' });
  }
  if (!/^application\/json(?:\s*;|$)/i.test(req.headers['content-type'] || '')) {
    return send(415, { message: 'JSON required' });
  }
  let body;
  try {
    if (Number(req.headers['content-length'] || 0) > 4096) return send(413, { message: 'Payload too large' });
    body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
    if (!body || JSON.stringify(body).length > 4096) return send(400, { message: 'Invalid payload' });
  } catch { return send(400, { message: 'Invalid JSON' }); }
  const { operation, params } = body;
  if (!RPC.has(operation) || !params || typeof params !== 'object' || Array.isArray(params)
      || !LANG.has(params.p_language) || Object.keys(params).some(k => !['p_language', 'p_tz'].includes(k))) {
    return send(400, { message: 'Invalid learning request' });
  }
  if (Object.hasOwn(params, 'p_tz')) {
    if (typeof params.p_tz !== 'string' || params.p_tz.length > 100) return send(400, { message: 'Invalid timezone' });
    try { new Intl.DateTimeFormat('en', { timeZone: params.p_tz }); }
    catch { return send(400, { message: 'Invalid timezone' }); }
  }
  const headers = { apikey: SUPABASE_PUBLISHABLE_KEY, Authorization: auth, 'Content-Type': 'application/json' };
  const signal = AbortSignal.timeout(9000);
  try {
    // The auth service verifies the JWT; PostgREST receives the original JWT
    // and continues to enforce database grants and RLS.
    const verified = await fetch(SUPABASE_URL + '/auth/v1/user', { headers, signal, redirect: 'error' });
    if (verified.status === 401 || verified.status === 403) return send(401, { message: 'invalid jwt' });
    if (!verified.ok) return send(502, { message: 'Authentication service unavailable' });
    const account = await verified.json();
    if (!account?.id || account.role !== 'authenticated') return send(403, { message: 'Access denied' });
    const upstream = await fetch(SUPABASE_URL + '/rest/v1/rpc/' + operation, {
      method: 'POST', headers, body: JSON.stringify(params), signal, redirect: 'error'
    });
    const data = await upstream.json().catch(() => null);
    if (!upstream.ok) {
      if (upstream.status === 401) return send(401, { message: 'invalid jwt' });
      if (upstream.status === 403) return send(403, { message: 'Access denied' });
      if (upstream.status === 404 || data?.code === 'PGRST202') return send(404, { code: 'PGRST202', message: 'Learning RPC unavailable' });
      return send(502, { message: 'Learning service unavailable' });
    }
    if (data === null) return send(502, { message: 'Invalid learning service response' });
    return send(200, data);
  } catch { return send(503, { message: 'სერვერთან კავშირი ამოიწურა. სცადე მოგვიანებით.' }); }
}
