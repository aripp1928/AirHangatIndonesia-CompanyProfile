/**
 * Demo accounts for the local CMS (hashes are SHA-256 of "salt:password").
 * Change these immediately when this build is connected to a real backend.
 */

/**
 * @typedef {Object} SeedUser
 * @property {string} id
 * @property {string} name
 * @property {string} email
 * @property {string} role
 * @property {string} status
 * @property {string} phone
 * @property {string} bio
 * @property {string} salt
 * @property {string} passwordHash
 * @property {string} createdAt
 * @property {string|null} lastLoginAt
 */

/** @type {SeedUser[]} */
export const seedUsers = [
  {
    id: 'usr-super',
    name: 'Super Admin AHI',
    email: 'superadmin@airhangatindonesia.com',
    role: 'super_admin',
    status: 'active',
    phone: '+62 811 178 047',
    bio: 'Pemilik penuh sistem CMS.',
    salt: 'salt-super-admin',
    passwordHash:
      '6fec5e78f9f25f0b6e74c1064d92aa145e241f75152b9b70d135a98b2b3411ea',
    createdAt: '2026-01-01T00:00:00.000Z',
    lastLoginAt: null,
  },
  {
    id: 'usr-admin',
    name: 'Admin AHI',
    email: 'admin@airhangatindonesia.com',
    role: 'admin',
    status: 'active',
    phone: '+62 811 178 047',
    bio: 'Mengelola konten publik dan akun terbatas.',
    salt: 'salt-admin',
    passwordHash:
      '803f6731603a8ca032313352ef7f8faf4b3f73b3682988816445b550aea290a7',
    createdAt: '2026-01-01T00:00:00.000Z',
    lastLoginAt: null,
  },
  {
    id: 'usr-editor',
    name: 'Editor AHI',
    email: 'editor@airhangatindonesia.com',
    role: 'editor',
    status: 'active',
    phone: '',
    bio: 'Menulis dan mengajukan artikel jurnal.',
    salt: 'salt-editor',
    passwordHash:
      'eb2be11a82c6882e1cc89c5a5059df015a3a0010046018194c393fdb6fabf2e9',
    createdAt: '2026-01-01T00:00:00.000Z',
    lastLoginAt: null,
  },
  {
    id: 'usr-subscriber',
    name: 'Subscriber AHI',
    email: 'subscriber@airhangatindonesia.com',
    role: 'subscriber',
    status: 'active',
    phone: '',
    bio: 'Akun publik untuk mengakses profil pribadi.',
    salt: 'salt-subscriber',
    passwordHash:
      'e8f20e853a603ad29d611296f46a179ab3aa509375d325207fba7b069391b7e3',
    createdAt: '2026-01-01T00:00:00.000Z',
    lastLoginAt: null,
  },
];

/** Plain-text demo credentials, displayed on the login screen for handover. */
export const demoCredentials = [
  { role: 'super_admin', email: 'superadmin@airhangatindonesia.com', password: 'SuperAdmin123!' },
  { role: 'admin', email: 'admin@airhangatindonesia.com', password: 'Admin12345!' },
  { role: 'editor', email: 'editor@airhangatindonesia.com', password: 'Editor123!' },
  { role: 'subscriber', email: 'subscriber@airhangatindonesia.com', password: 'Subscriber123!' },
];
