// Edge Function: admin-users
// Operasi akun Supabase Auth (buat / ubah / hapus) yang membutuhkan service role.
// Service role TIDAK pernah dikirim ke browser — fungsi ini memverifikasi JWT
// pemanggil dan menegakkan aturan RBAC yang sama dengan domain aplikasi.

import { createClient } from 'npm:@supabase/supabase-js@2';

const SUPABASE_URL = Deno.env.get('SUPABASE_URL') ?? '';

// Utamakan secret key baru (sb_secret_...) dari SUPABASE_SECRET_KEYS (nama `default`).
// Fallback ke SUPABASE_SERVICE_ROLE_KEY hanya untuk kompatibilitas lingkungan lama.
function resolveServiceKey() {
  const raw = Deno.env.get('SUPABASE_SECRET_KEYS') ?? '';
  if (raw) {
    try {
      const keys = JSON.parse(raw) as Record<string, string>;
      if (keys.default) return keys.default;
      const first = Object.values(keys).find(Boolean);
      if (first) return first;
    } catch {
      // abaikan JSON tidak valid dan coba fallback legacy
    }
  }
  return Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';
}

const SERVICE_ROLE_KEY = resolveServiceKey();
const ALLOWED_ORIGIN = Deno.env.get('ALLOWED_ORIGIN') ?? '*';

const ROLES = ['super_admin', 'admin', 'editor', 'subscriber'];
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const CORS_HEADERS: Record<string, string> = {
  'Access-Control-Allow-Origin': ALLOWED_ORIGIN,
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' },
  });
}

function validatePassword(value: string) {
  if (value.length < 10) return 'Kata sandi minimal 10 karakter.';
  if (!/[A-Z]/.test(value)) return 'Kata sandi harus mengandung huruf kapital.';
  if (!/[a-z]/.test(value)) return 'Kata sandi harus mengandung huruf kecil.';
  if (!/\d/.test(value)) return 'Kata sandi harus mengandung angka.';
  if (!/[^A-Za-z0-9]/.test(value)) return 'Kata sandi harus mengandung simbol (mis. ! atau ?).';
  return '';
}

function assignableRoles(actorRole: string) {
  if (actorRole === 'super_admin') return ROLES;
  if (actorRole === 'admin') return ['editor', 'subscriber'];
  return [];
}

function canManageUser(actor: { id: string; role: string }, target: { id: string; role: string }) {
  if (actor.id === target.id) return false;
  if (actor.role === 'super_admin') return true;
  if (actor.role === 'admin') {
    return target.role === 'editor' || target.role === 'subscriber';
  }
  return false;
}

function mapProfile(row: Record<string, unknown>) {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    role: row.role,
    status: row.status,
    phone: row.phone ?? '',
    bio: row.bio ?? '',
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    lastLoginAt: row.last_login_at,
  };
}

function friendlyAuthError(message: string) {
  const lower = message.toLowerCase();
  if (lower.includes('already') && (lower.includes('registered') || lower.includes('exists'))) {
    return 'Email sudah digunakan akun lain.';
  }
  if (lower.includes('password')) return 'Kata sandi tidak memenuhi kebijakan keamanan.';
  if (lower.includes('email')) return 'Alamat email tidak valid atau gagal diperbarui.';
  return message || 'Operasi akun gagal diproses.';
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: CORS_HEADERS });
  }
  if (req.method !== 'POST') {
    return json({ error: 'Metode tidak didukung.' }, 405);
  }

  if (!SUPABASE_URL || !SERVICE_ROLE_KEY) {
    return json({ error: 'Konfigurasi Edge Function belum lengkap.' }, 500);
  }

  try {
    const authHeader = req.headers.get('Authorization') ?? '';
    const token = authHeader.replace(/^Bearer\s+/i, '').trim();
    if (!token) return json({ error: 'Sesi tidak ditemukan. Silakan masuk kembali.' }, 401);

    const admin = createClient(SUPABASE_URL, SERVICE_ROLE_KEY, {
      auth: { persistSession: false, autoRefreshToken: false },
    });

    const { data: callerAuth, error: callerError } = await admin.auth.getUser(token);
    if (callerError || !callerAuth?.user) {
      return json({ error: 'Sesi tidak valid atau sudah berakhir.' }, 401);
    }

    const { data: caller, error: callerProfileError } = await admin
      .from('profiles')
      .select('id, role, status, name, email')
      .eq('id', callerAuth.user.id)
      .maybeSingle();

    if (callerProfileError) return json({ error: 'Gagal membaca profil pemanggil.' }, 500);
    if (!caller || caller.status !== 'active') {
      return json({ error: 'Akun Anda tidak aktif atau belum memiliki profil.' }, 403);
    }
    if (caller.role !== 'super_admin' && caller.role !== 'admin') {
      return json({ error: 'Anda tidak memiliki izin mengelola pengguna.' }, 403);
    }

    const body = await req.json().catch(() => null);
    if (!body || typeof body !== 'object') {
      return json({ error: 'Permintaan tidak valid.' }, 400);
    }

    const action = String((body as Record<string, unknown>).action ?? '');
    const payload = ((body as Record<string, unknown>).payload ?? {}) as Record<string, unknown>;

    if (action === 'create') {
      const name = String(payload.name ?? '').trim();
      const email = String(payload.email ?? '').trim().toLowerCase();
      const role = String(payload.role ?? 'subscriber');
      const status = payload.status === 'disabled' ? 'disabled' : 'active';
      const phone = String(payload.phone ?? '').trim();
      const bio = String(payload.bio ?? '').trim();
      const password = String(payload.password ?? '');

      if (!name) return json({ error: 'Nama pengguna wajib diisi.' }, 400);
      if (!EMAIL_PATTERN.test(email)) return json({ error: 'Alamat email tidak valid.' }, 400);
      if (!ROLES.includes(role)) return json({ error: 'Role tidak dikenal.' }, 400);
      if (!assignableRoles(caller.role).includes(role)) {
        return json({ error: 'Role tersebut tidak dapat diberikan oleh akun Anda.' }, 403);
      }
      const passwordError = validatePassword(password);
      if (passwordError) return json({ error: passwordError }, 400);

      const { data: existing } = await admin
        .from('profiles')
        .select('id')
        .eq('email', email)
        .maybeSingle();
      if (existing) return json({ error: 'Email sudah digunakan akun lain.' }, 409);

      const { data: created, error: createError } = await admin.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
        user_metadata: { name },
      });
      if (createError || !created?.user) {
        return json({ error: friendlyAuthError(createError?.message ?? '') }, 400);
      }

      const userId = created.user.id;
      const { data: profile, error: profileError } = await admin
        .from('profiles')
        .update({ name, email, role, status, phone, bio })
        .eq('id', userId)
        .select('*')
        .single();

      if (profileError || !profile) {
        await admin.auth.admin.deleteUser(userId);
        return json({ error: 'Gagal menyimpan profil pengguna baru.' }, 500);
      }

      if (status === 'disabled') {
        await admin.auth.admin.updateUserById(userId, { ban_duration: '876000h' });
      }

      return json({ user: mapProfile(profile) });
    }

    if (action === 'update') {
      const id = String(payload.id ?? '').trim();
      if (!id) return json({ error: 'ID pengguna wajib diisi.' }, 400);

      const { data: target, error: targetError } = await admin
        .from('profiles')
        .select('*')
        .eq('id', id)
        .maybeSingle();
      if (targetError) return json({ error: 'Gagal membaca data pengguna.' }, 500);
      if (!target) return json({ error: 'Pengguna tidak ditemukan.' }, 404);
      if (!canManageUser(caller, target)) {
        return json({ error: 'Akun ini berada di luar kewenangan Anda. Super Admin dapat mengelolanya.' }, 403);
      }

      const nextRole = payload.role !== undefined ? String(payload.role) : target.role;
      const nextStatus = payload.status !== undefined
        ? (payload.status === 'disabled' ? 'disabled' : 'active')
        : target.status;
      if (!ROLES.includes(nextRole)) return json({ error: 'Role tidak dikenal.' }, 400);
      if (!assignableRoles(caller.role).includes(nextRole)) {
        return json({ error: 'Role tersebut tidak dapat diberikan oleh akun Anda.' }, 403);
      }

      const name = payload.name !== undefined ? String(payload.name).trim() : target.name;
      const email = payload.email !== undefined
        ? String(payload.email).trim().toLowerCase()
        : target.email;
      if (!name) return json({ error: 'Nama pengguna wajib diisi.' }, 400);
      if (!EMAIL_PATTERN.test(email)) return json({ error: 'Alamat email tidak valid.' }, 400);

      if (email !== target.email) {
        const { data: duplicate } = await admin
          .from('profiles')
          .select('id')
          .eq('email', email)
          .neq('id', id)
          .maybeSingle();
        if (duplicate) return json({ error: 'Email sudah digunakan akun lain.' }, 409);
      }

      const losesSuperAccess = target.role === 'super_admin' &&
        (nextRole !== 'super_admin' || nextStatus !== 'active');
      if (losesSuperAccess) {
        const { count } = await admin
          .from('profiles')
          .select('id', { count: 'exact', head: true })
          .eq('role', 'super_admin')
          .eq('status', 'active')
          .neq('id', id);
        if (!count) {
          return json({ error: 'Sistem harus memiliki minimal satu Super Admin aktif.' }, 400);
        }
      }

      const nextPassword = payload.password ? String(payload.password) : '';
      if (nextPassword) {
        const passwordError = validatePassword(nextPassword);
        if (passwordError) return json({ error: passwordError }, 400);
      }

      const authPatch: Record<string, unknown> = {};
      if (name !== target.name) authPatch.user_metadata = { name };
      if (email !== target.email) {
        authPatch.email = email;
        authPatch.email_confirm = true;
      }
      if (nextPassword) authPatch.password = nextPassword;
      if (nextStatus !== target.status) {
        authPatch.ban_duration = nextStatus === 'disabled' ? '876000h' : 'none';
      }

      if (Object.keys(authPatch).length) {
        const { error: authError } = await admin.auth.admin.updateUserById(id, authPatch);
        if (authError) return json({ error: friendlyAuthError(authError.message) }, 400);
      }

      const profilePatch = {
        name,
        email,
        role: nextRole,
        status: nextStatus,
        phone: payload.phone !== undefined ? String(payload.phone).trim() : target.phone,
        bio: payload.bio !== undefined ? String(payload.bio).trim() : target.bio,
      };
      const { data: profile, error: profileError } = await admin
        .from('profiles')
        .update(profilePatch)
        .eq('id', id)
        .select('*')
        .single();
      if (profileError || !profile) {
        return json({ error: 'Profil pengguna gagal diperbarui.' }, 500);
      }

      return json({ user: mapProfile(profile) });
    }

    if (action === 'delete') {
      const id = String(payload.id ?? '').trim();
      if (!id) return json({ error: 'ID pengguna wajib diisi.' }, 400);

      const { data: target, error: targetError } = await admin
        .from('profiles')
        .select('*')
        .eq('id', id)
        .maybeSingle();
      if (targetError) return json({ error: 'Gagal membaca data pengguna.' }, 500);
      if (!target) return json({ error: 'Pengguna tidak ditemukan.' }, 404);
      if (!canManageUser(caller, target)) {
        return json({ error: 'Akun ini berada di luar kewenangan Anda.' }, 403);
      }

      if (target.role === 'super_admin') {
        const { count } = await admin
          .from('profiles')
          .select('id', { count: 'exact', head: true })
          .eq('role', 'super_admin')
          .eq('status', 'active')
          .neq('id', id);
        if (!count) {
          return json({ error: 'Super Admin aktif terakhir tidak dapat dihapus.' }, 400);
        }
      }

      const { error: deleteError } = await admin.auth.admin.deleteUser(id);
      if (deleteError) return json({ error: friendlyAuthError(deleteError.message) }, 400);

      return json({ ok: true });
    }

    return json({ error: 'Aksi tidak dikenal.' }, 400);
  } catch (error) {
    console.error('admin-users error', error);
    return json({ error: 'Terjadi kesalahan pada server pengguna.' }, 500);
  }
});
