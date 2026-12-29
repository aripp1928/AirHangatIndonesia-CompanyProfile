/**
 * Cloudflare Worker full-stack entrypoint.
 *
 * - Menyajikan aset statis hasil build Vite (dist/) melalui binding ASSETS.
 * - Menyediakan endpoint edge same-origin:
 *   - GET  /api/health       : status runtime + konfigurasi Supabase (tanpa rahasia)
 *   - POST /api/admin-users  : proxy terautentikasi ke Supabase Edge Function admin-users
 *
 * Supabase tetap menjadi backend data/auth/storage. Service role key TIDAK
 * disimpan di Worker ini; proxy hanya meneruskan JWT pengguna yang sedang login.
 */

const SUPABASE_URL_FALLBACK = 'https://dhgfpgebisfrrjxajwzf.supabase.co';

function json(body, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      ...extraHeaders,
    },
  });
}

function supabaseBaseUrl(env) {
  return String(env.SUPABASE_URL || SUPABASE_URL_FALLBACK).trim().replace(/\/+$/, '');
}

function handleHealth(request, env) {
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    return json({ error: 'Metode tidak didukung.' }, 405, { Allow: 'GET, HEAD' });
  }
  return json({
    ok: true,
    service: 'air-hangat-indonesia',
    runtime: 'cloudflare-workers',
    supabaseConfigured: Boolean(supabaseBaseUrl(env)),
    timestamp: new Date().toISOString(),
  });
}

async function handleAdminUsers(request, env) {
  if (request.method === 'OPTIONS') {
    return new Response(null, {
      status: 204,
      headers: {
        Allow: 'POST, OPTIONS',
        'Access-Control-Allow-Methods': 'POST, OPTIONS',
        'Access-Control-Allow-Headers': 'authorization, apikey, content-type',
      },
    });
  }
  if (request.method !== 'POST') {
    return json({ error: 'Metode tidak didukung.' }, 405, { Allow: 'POST, OPTIONS' });
  }

  const authorization = request.headers.get('Authorization') || '';
  if (!authorization.trim()) {
    return json({ error: 'Sesi tidak ditemukan. Silakan masuk kembali.' }, 401);
  }

  const headers = new Headers();
  headers.set('Authorization', authorization);
  headers.set('Content-Type', request.headers.get('Content-Type') || 'application/json');

  // Teruskan apikey anon publik dari browser atau binding Worker bila tersedia.
  const apikey = request.headers.get('apikey') || env.SUPABASE_ANON_KEY || '';
  if (apikey) headers.set('apikey', apikey);

  let body;
  try {
    body = await request.arrayBuffer();
  } catch {
    return json({ error: 'Permintaan tidak valid.' }, 400);
  }

  let upstream;
  try {
    upstream = await fetch(`${supabaseBaseUrl(env)}/functions/v1/admin-users`, {
      method: 'POST',
      headers,
      body,
    });
  } catch {
    return json({ error: 'Layanan pengguna sedang tidak dapat dihubungi. Coba lagi.' }, 502);
  }

  const upstreamBody = await upstream.text();
  return new Response(upstreamBody, {
    status: upstream.status,
    headers: {
      'Content-Type': upstream.headers.get('Content-Type') || 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === '/api/health') {
      return handleHealth(request, env);
    }
    if (url.pathname === '/api/admin-users') {
      return handleAdminUsers(request, env);
    }

    return env.ASSETS.fetch(request);
  },
};
