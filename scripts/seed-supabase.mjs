/**
 * Seed Supabase (Postgres + Auth) dengan katalog dan konten awal Air Hangat Indonesia.
 *
 * Pemakaian:
 *   node --env-file=.env scripts/seed-supabase.mjs
 *   node --env-file=.env scripts/seed-supabase.mjs --force      # timpa baris seed yang sudah ada
 *   node scripts/seed-supabase.mjs --dry-run                    # validasi data tanpa koneksi
 *
 * Env wajib (mode nyata):
 *   SUPABASE_URL (atau VITE_SUPABASE_URL)
 *   SUPABASE_SERVICE_ROLE_KEY (secret key `sb_secret_...` atau service_role key legacy)
 *   SEED_SUPER_ADMIN_PASSWORD (min. 8 karakter; email default superadmin@airhangatindonesia.com)
 *
 * Opsional:
 *   SEED_SUPER_ADMIN_EMAIL, SEED_SUPER_ADMIN_NAME
 *   SEED_EXTRA_ACCOUNTS=true  -> ikut membuat akun admin/editor/subscriber
 *   SEED_ADMIN_PASSWORD, SEED_EDITOR_PASSWORD, SEED_SUBSCRIBER_PASSWORD
 *
 * Script ini memakai service role key dan TIDAK boleh dijalankan di browser.
 */
import { createClient } from '@supabase/supabase-js';
import { seedContent } from '../src/infrastructure/seedContent.js';
import { seedUsers } from '../src/infrastructure/seedUsers.js';

const args = new Set(process.argv.slice(2));
const dryRun = args.has('--dry-run');
const force = args.has('--force');

const DEMO_PASSWORDS = {
  admin: 'Admin12345!',
  editor: 'Editor123!',
  subscriber: 'Subscriber123!',
};

const env = process.env;
const supabaseUrl = String(env.SUPABASE_URL || env.VITE_SUPABASE_URL || '').replace(/\/+$/, '');
const serviceKey = env.SUPABASE_SECRET_KEY || env.SUPABASE_SERVICE_ROLE_KEY || env.SUPABASE_SERVICE_KEY || '';

function normalizeEmail(value) {
  return String(value ?? '').trim().toLowerCase();
}

function buildAccounts() {
  const accounts = [];
  const superEmail = normalizeEmail(env.SEED_SUPER_ADMIN_EMAIL || 'superadmin@airhangatindonesia.com');
  const superPassword = env.SEED_SUPER_ADMIN_PASSWORD || '';
  if (!dryRun) {
    if (!superPassword) {
      throw new Error('SEED_SUPER_ADMIN_PASSWORD wajib diisi (minimal 8 karakter, gunakan kata sandi kuat).');
    }
    if (superPassword.length < 8) {
      throw new Error('SEED_SUPER_ADMIN_PASSWORD minimal 8 karakter.');
    }
  }
  accounts.push({
    key: 'usr-super',
    email: superEmail,
    password: superPassword,
    role: 'super_admin',
    name: env.SEED_SUPER_ADMIN_NAME || 'Super Admin AHI',
    phone: '+62 811 178 047',
    bio: 'Pemilik penuh sistem CMS.',
  });

  const extra = String(env.SEED_EXTRA_ACCOUNTS || '').toLowerCase() === 'true';
  if (extra) {
    const emailEnvByRole = {
      admin: 'SEED_ADMIN_EMAIL',
      editor: 'SEED_EDITOR_EMAIL',
      subscriber: 'SEED_SUBSCRIBER_EMAIL',
    };
    const passwordEnvByRole = {
      admin: 'SEED_ADMIN_PASSWORD',
      editor: 'SEED_EDITOR_PASSWORD',
      subscriber: 'SEED_SUBSCRIBER_PASSWORD',
    };
    for (const user of seedUsers) {
      if (user.role === 'super_admin') continue;
      const password = env[passwordEnvByRole[user.role]] || DEMO_PASSWORDS[user.role];
      if (!dryRun && password === DEMO_PASSWORDS[user.role]) {
        console.warn(
          `[peringatan] Akun ${user.role} memakai kata sandi demo default. Ganti setelah login pertama.`,
        );
      }
      accounts.push({
        key: user.id,
        email: normalizeEmail(env[emailEnvByRole[user.role]] || user.email),
        password,
        role: user.role,
        name: user.name,
        phone: user.phone || '',
        bio: user.bio || '',
      });
    }
  }
  return accounts;
}

function resolveActor(key, actorIds) {
  if (!key) return null;
  return actorIds.get(key) ?? null;
}

function actorName(key, fallback = '') {
  const user = seedUsers.find((item) => item.id === key);
  return user?.name ?? fallback;
}

function nowIso() {
  return new Date().toISOString();
}

function buildContentRows(accounts, actorIds) {
  const superAccount = accounts[0];
  const fallbackActorId = actorIds.get(superAccount.key) ?? null;
  const fallbackActorName = superAccount.name;
  const seed = seedContent;

  const categories = seed.categories.map((item, index) => ({
    id: item.id,
    slug: item.slug,
    name: item.name,
    tagline: item.tagline ?? '',
    description: item.description ?? '',
    image: item.image ?? '',
    tone: item.tone ?? 'sun',
    featured: item.featured !== false,
    sort_order: item.sortOrder ?? index,
  }));

  const brands = seed.brands.map((item, index) => ({
    id: item.id,
    slug: item.slug,
    name: item.name,
    tagline: item.tagline ?? '',
    logo: item.logo ?? '',
    description: item.description ?? '',
    sort_order: item.sortOrder ?? index,
  }));

  const products = seed.products.map((item, index) => {
    const status = item.status ?? 'published';
    const publishedAt =
      item.publishedAt ?? (status === 'published' ? nowIso() : null);
    return {
      id: item.id,
      slug: item.slug,
      name: item.name,
      brand: item.brand ?? '',
      brand_slug: item.brandSlug ?? '',
      category: item.category ?? '',
      category_slug: item.categorySlug,
      price: item.price ?? '',
      old_price: item.oldPrice ?? '',
      badge: item.badge ?? '',
      image: item.image ?? '',
      excerpt: item.excerpt ?? '',
      description: item.description ?? '',
      specs: item.specs ?? [],
      features: item.features ?? [],
      status,
      featured: Boolean(item.featured),
      is_new: Boolean(item.isNew),
      submitted_for_review: Boolean(item.submittedForReview),
      publish_at: item.publishAt ?? null,
      published_at: publishedAt,
      created_by: resolveActor(item.createdBy, actorIds) ?? fallbackActorId,
      created_by_name: item.createdByName ?? (item.createdBy ? actorName(item.createdBy, fallbackActorName) : fallbackActorName),
      updated_by: resolveActor(item.updatedBy, actorIds) ?? fallbackActorId,
      updated_by_name: item.updatedByName ?? (item.updatedBy ? actorName(item.updatedBy, fallbackActorName) : fallbackActorName),
      sort_order: item.sortOrder ?? index,
    };
  });

  const mapOwned = (item, index, { defaultStatus = 'draft' } = {}) => {
    const status = item.status ?? defaultStatus;
    const createdByKey = item.createdBy ?? null;
    const updatedByKey = item.updatedBy ?? createdByKey;
    const createdByName =
      item.createdByName ?? (createdByKey ? actorName(createdByKey, fallbackActorName) : fallbackActorName);
    const updatedByName =
      item.updatedByName ?? (updatedByKey ? actorName(updatedByKey, fallbackActorName) : createdByName);
    return {
      status,
      submitted_for_review: Boolean(item.submittedForReview),
      publish_at: item.publishAt ?? null,
      published_at: item.publishedAt ?? null,
      created_by: resolveActor(createdByKey, actorIds) ?? fallbackActorId,
      created_by_name: createdByName,
      updated_by: resolveActor(updatedByKey, actorIds) ?? fallbackActorId,
      updated_by_name: updatedByName,
      sort_order: item.sortOrder ?? index,
    };
  };

  const services = seed.services.map((item, index) => ({
    id: item.id,
    icon: item.icon ?? 'sparkles',
    title: item.title,
    summary: item.summary ?? '',
    details: item.details ?? '',
    features: item.features ?? [],
    ...mapOwned(item, index),
  }));

  const testimonials = seed.testimonials.map((item, index) => ({
    id: item.id,
    name: item.name,
    role: item.role ?? '',
    location: item.location ?? '',
    quote: item.quote ?? '',
    rating: item.rating ?? 5,
    product: item.product ?? '',
    tone: item.tone ?? 'sun',
    ...mapOwned(item, index),
  }));

  const articles = seed.articles.map((item, index) => {
    const status = item.status ?? 'draft';
    const owned = mapOwned(item, index);
    return {
      id: item.id,
      slug: item.slug,
      title: item.title,
      category: item.category ?? '',
      excerpt: item.excerpt ?? '',
      content: item.content ?? '',
      image: item.image ?? '',
      author: item.author ?? 'Tim AHI',
      date: item.date ?? null,
      read_time: item.readTime ?? '4 menit',
      status,
      featured: Boolean(item.featured),
      ...owned,
      published_at:
        item.publishedAt ?? (status === 'published' ? (item.date ? `${item.date}T00:00:00.000Z` : nowIso()) : owned.published_at),
    };
  });

  const articleIds = new Set(articles.map((article) => article.id));
  const comments = seed.comments.map((item) => {
    if (!articleIds.has(item.articleId)) {
      throw new Error(`Komentar ${item.id} merujuk artikel yang tidak ada: ${item.articleId}`);
    }
    return {
      id: item.id,
      article_id: item.articleId,
      article_slug: item.articleSlug ?? '',
      article_title: item.articleTitle ?? '',
      author_name: item.authorName,
      author_email: item.authorEmail,
      body: item.body,
      status: item.status ?? 'pending',
      created_at: item.createdAt ?? nowIso(),
    };
  });

  const messages = seed.messages.map((item) => ({
    id: item.id,
    name: item.name,
    email: item.email,
    phone: item.phone ?? '',
    topic: item.topic ?? 'Pertanyaan Umum',
    message: item.message,
    is_read: Boolean(item.read),
    created_at: item.date ?? item.createdAt ?? nowIso(),
  }));

  const mediaAssets = seed.mediaAssets.map((item, index) => ({
    id: item.id,
    name: item.name,
    url: item.url,
    alt: item.alt ?? '',
    category: item.category ?? 'Umum',
    type: item.type ?? 'image',
    source: item.source ?? 'url',
    width: item.width ?? null,
    height: item.height ?? null,
    size_bytes: item.sizeBytes ?? null,
    mime_type: item.mimeType ?? null,
    uploaded_by: resolveActor(item.uploadedBy, actorIds),
    uploaded_by_name: item.uploadedByName ?? (item.uploadedBy ? actorName(item.uploadedBy, '') : ''),
    sort_order: item.sortOrder ?? index,
    created_at: item.createdAt ?? nowIso(),
  }));

  return {
    categories,
    brands,
    products,
    services,
    testimonials,
    articles,
    comments,
    messages,
    mediaAssets,
  };
}

function validateRows(rows) {
  const counts = Object.fromEntries(Object.entries(rows).map(([key, value]) => [key, value.length]));
  if (counts.products !== 273) {
    throw new Error(`Jumlah produk seed tidak sesuai: ${counts.products} (diharapkan 273).`);
  }
  for (const product of rows.products) {
    if (!product.category_slug) {
      throw new Error(`Produk ${product.id} tidak memiliki category_slug.`);
    }
  }
  return counts;
}

async function uploadSeedAccounts(supabase, accounts) {
  const actorIds = new Map();
  for (const account of accounts) {
    let existing = null;
    const { data: list, error: listError } = await supabase.auth.admin.listUsers({ page: 1, perPage: 1000 });
    if (listError) {
      throw new Error(`Gagal membaca daftar akun Auth: ${listError.message}`);
    }
    existing = (list?.users ?? []).find((user) => normalizeEmail(user.email) === account.email) ?? null;

    if (!existing) {
      const { data, error } = await supabase.auth.admin.createUser({
        email: account.email,
        password: account.password,
        email_confirm: true,
        user_metadata: { name: account.name },
      });
      if (error) throw new Error(`Gagal membuat akun ${account.email}: ${error.message}`);
      existing = data.user;
      console.log(`+ Akun Auth dibuat: ${account.email} (${account.role})`);
    } else {
      console.log(`= Akun Auth sudah ada: ${account.email}`);
    }

    const { error: profileError } = await supabase.from('profiles').upsert(
      {
        id: existing.id,
        name: account.name,
        email: account.email,
        role: account.role,
        status: 'active',
        phone: account.phone,
        bio: account.bio,
      },
      { onConflict: 'id' },
    );
    if (profileError) throw new Error(`Gagal menyimpan profil ${account.email}: ${profileError.message}`);
    actorIds.set(account.key, existing.id);
  }
  return actorIds;
}

async function upsertChunks(supabase, table, rows, { onConflict = 'id', ignoreDuplicates = true } = {}) {
  const chunkSize = table === 'products' ? 50 : 100;
  for (let offset = 0; offset < rows.length; offset += chunkSize) {
    const chunk = rows.slice(offset, offset + chunkSize);
    const { error } = await supabase
      .from(table)
      .upsert(chunk, { onConflict, ignoreDuplicates });
    if (error) throw new Error(`Seed tabel ${table} gagal: ${error.message}`);
    if (rows.length > chunkSize) {
      console.log(`  ${table}: ${Math.min(offset + chunk.length, rows.length)}/${rows.length}`);
    }
  }
}

async function seedSettingsAndPages(supabase, actorId) {
  const seed = seedContent;
  const { data: settingsRow, error: settingsError } = await supabase
    .from('settings')
    .select('data')
    .eq('id', 'site')
    .maybeSingle();
  if (settingsError) throw new Error(`Gagal membaca settings: ${settingsError.message}`);
  const currentSettings = settingsRow?.data && typeof settingsRow.data === 'object' ? settingsRow.data : {};
  const mergedSettings = force
    ? seed.settings
    : {
        ...seed.settings,
        ...currentSettings,
        socials: { ...seed.settings.socials, ...(currentSettings.socials ?? {}) },
        seo: { ...seed.settings.seo, ...(currentSettings.seo ?? {}) },
        marketplaces: Array.isArray(currentSettings.marketplaces)
          ? currentSettings.marketplaces
          : seed.settings.marketplaces,
      };
  const { error: settingsUpsertError } = await supabase
    .from('settings')
    .upsert({ id: 'site', data: mergedSettings, updated_by: actorId }, { onConflict: 'id' });
  if (settingsUpsertError) throw new Error(`Gagal menyimpan settings: ${settingsUpsertError.message}`);
  console.log('= Settings situs + SEO tersimpan.');

  for (const [pageId, seedContentValue] of [
    ['hero', seed.hero],
    ['about', seed.about],
  ]) {
    const { data: pageRow, error: pageError } = await supabase
      .from('pages')
      .select('content')
      .eq('id', pageId)
      .maybeSingle();
    if (pageError) throw new Error(`Gagal membaca halaman ${pageId}: ${pageError.message}`);
    const currentContent = pageRow?.content && typeof pageRow.content === 'object' ? pageRow.content : {};
    const mergedContent = force ? seedContentValue : { ...seedContentValue, ...currentContent };
    const { error: pageUpsertError } = await supabase
      .from('pages')
      .upsert({ id: pageId, content: mergedContent, updated_by: actorId }, { onConflict: 'id' });
    if (pageUpsertError) throw new Error(`Gagal menyimpan halaman ${pageId}: ${pageUpsertError.message}`);
    console.log(`= Halaman ${pageId} tersimpan.`);
  }
}

async function main() {
  const accounts = buildAccounts();

  if (dryRun) {
    const actorIds = new Map();
    const rows = buildContentRows(accounts, actorIds);
    const counts = validateRows(rows);
    console.log('DRY RUN — tidak ada koneksi ke Supabase.');
    console.log('Akun yang akan diproses:', accounts.map((account) => `${account.email} (${account.role})`).join(', '));
    console.log('Jumlah baris seed:', JSON.stringify(counts, null, 2));
    return;
  }

  if (!supabaseUrl || !/^https?:\/\//i.test(supabaseUrl)) {
    throw new Error('SUPABASE_URL (atau VITE_SUPABASE_URL) belum diisi dengan URL proyek Supabase.');
  }
  if (!serviceKey) {
    throw new Error('SUPABASE_SERVICE_ROLE_KEY wajib diisi (secret key sb_secret_... atau service_role key, bukan anon/publishable key).');
  }
  if (serviceKey === env.VITE_SUPABASE_ANON_KEY || serviceKey.startsWith('sb_publishable_')) {
    throw new Error('SUPABASE_SERVICE_ROLE_KEY berisi kunci publik. Gunakan secret key (sb_secret_...) dari Project Settings > API Keys.');
  }

  const supabase = createClient(supabaseUrl, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  // Pastikan migrasi sudah dijalankan sebelum menulis data.
  const { error: healthError } = await supabase.from('settings').select('id').eq('id', 'site').maybeSingle();
  if (healthError) {
    throw new Error(
      `Tabel belum siap atau kredensial tidak valid (${healthError.message}). Jalankan migrasi 0001–0003 terlebih dahulu.`,
    );
  }

  console.log(`Seeding Supabase ${supabaseUrl}${force ? ' (mode --force: menimpa baris seed)' : ''}`);
  const actorIds = await uploadSeedAccounts(supabase, accounts);
  const rows = buildContentRows(accounts, actorIds);
  const counts = validateRows(rows);
  const ignoreDuplicates = !force;

  // Urutan penting: kategori sebelum produk, artikel sebelum komentar.
  const tableOrder = [
    ['categories', rows.categories],
    ['brands', rows.brands],
    ['products', rows.products],
    ['services', rows.services],
    ['testimonials', rows.testimonials],
    ['articles', rows.articles],
    ['comments', rows.comments],
    ['messages', rows.messages],
    ['media_assets', rows.mediaAssets],
  ];

  for (const [table, tableRows] of tableOrder) {
    await upsertChunks(supabase, table, tableRows, { ignoreDuplicates });
    console.log(`✓ ${table}: ${tableRows.length} baris (${ignoreDuplicates ? 'lewati yang sudah ada' : 'upsert penuh'})`);
  }

  await seedSettingsAndPages(supabase, actorIds.get(accounts[0].key));
  console.log('Seed selesai.', JSON.stringify(counts));
}

main().catch((error) => {
  console.error(`\nSeed gagal: ${error.message}`);
  process.exit(1);
});
