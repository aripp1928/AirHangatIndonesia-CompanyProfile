/**
 * Role-Based Access Control (RBAC) — pure domain rules.
 * This layer knows only roles & permissions; no React, DOM, or storage.
 */

export const ROLES = {
  SUPER_ADMIN: 'super_admin',
  ADMIN: 'admin',
  EDITOR: 'editor',
  SUBSCRIBER: 'subscriber',
};

export const ROLE_LABELS = {
  super_admin: 'Super Admin',
  admin: 'Admin',
  editor: 'Editor',
  subscriber: 'Subscriber',
};

export const ROLE_OPTIONS = Object.entries(ROLE_LABELS).map(([value, label]) => ({ value, label }));

export const PERMISSIONS = {
  DASHBOARD_VIEW: 'dashboard.view',
  PROFILE_VIEW: 'profile.view',
  PROFILE_EDIT: 'profile.edit',
  PAGES_EDIT: 'pages.edit',
  PRODUCTS_VIEW: 'products.view',
  PRODUCTS_CREATE: 'products.create',
  PRODUCTS_EDIT: 'products.edit',
  PRODUCTS_DELETE: 'products.delete',
  PRODUCTS_PUBLISH: 'products.publish',
  CATEGORIES_VIEW: 'categories.view',
  CATEGORIES_CREATE: 'categories.create',
  CATEGORIES_EDIT: 'categories.edit',
  CATEGORIES_DELETE: 'categories.delete',
  SERVICES_VIEW: 'services.view',
  SERVICES_CREATE: 'services.create',
  SERVICES_EDIT: 'services.edit',
  SERVICES_DELETE: 'services.delete',
  SERVICES_PUBLISH: 'services.publish',
  ARTICLES_VIEW: 'articles.view',
  ARTICLES_CREATE: 'articles.create',
  ARTICLES_EDIT: 'articles.edit',
  ARTICLES_DELETE: 'articles.delete',
  ARTICLES_PUBLISH: 'articles.publish',
  TESTIMONIALS_VIEW: 'testimonials.view',
  TESTIMONIALS_CREATE: 'testimonials.create',
  TESTIMONIALS_EDIT: 'testimonials.edit',
  TESTIMONIALS_DELETE: 'testimonials.delete',
  TESTIMONIALS_PUBLISH: 'testimonials.publish',
  MESSAGES_VIEW: 'messages.view',
  MESSAGES_EDIT: 'messages.edit',
  MESSAGES_DELETE: 'messages.delete',
  COMMENTS_VIEW: 'comments.view',
  COMMENTS_MODERATE: 'comments.moderate',
  COMMENTS_DELETE: 'comments.delete',
  MEDIA_VIEW: 'media.view',
  MEDIA_CREATE: 'media.create',
  MEDIA_EDIT: 'media.edit',
  MEDIA_DELETE: 'media.delete',
  USERS_VIEW: 'users.view',
  USERS_CREATE: 'users.create',
  USERS_EDIT: 'users.edit',
  USERS_DELETE: 'users.delete',
  ACTIVITY_VIEW: 'activity.view',
  SETTINGS_VIEW: 'settings.view',
  SETTINGS_EDIT: 'settings.edit',
};

const ALL_PERMISSIONS = Object.values(PERMISSIONS);

const ADMIN_PERMISSIONS = [
  PERMISSIONS.DASHBOARD_VIEW,
  PERMISSIONS.PROFILE_VIEW,
  PERMISSIONS.PROFILE_EDIT,
  PERMISSIONS.PAGES_EDIT,
  PERMISSIONS.PRODUCTS_VIEW,
  PERMISSIONS.PRODUCTS_CREATE,
  PERMISSIONS.PRODUCTS_EDIT,
  PERMISSIONS.PRODUCTS_DELETE,
  PERMISSIONS.PRODUCTS_PUBLISH,
  PERMISSIONS.CATEGORIES_VIEW,
  PERMISSIONS.CATEGORIES_CREATE,
  PERMISSIONS.CATEGORIES_EDIT,
  PERMISSIONS.CATEGORIES_DELETE,
  PERMISSIONS.SERVICES_VIEW,
  PERMISSIONS.SERVICES_CREATE,
  PERMISSIONS.SERVICES_EDIT,
  PERMISSIONS.SERVICES_DELETE,
  PERMISSIONS.SERVICES_PUBLISH,
  PERMISSIONS.ARTICLES_VIEW,
  PERMISSIONS.ARTICLES_CREATE,
  PERMISSIONS.ARTICLES_EDIT,
  PERMISSIONS.ARTICLES_DELETE,
  PERMISSIONS.ARTICLES_PUBLISH,
  PERMISSIONS.TESTIMONIALS_VIEW,
  PERMISSIONS.TESTIMONIALS_CREATE,
  PERMISSIONS.TESTIMONIALS_EDIT,
  PERMISSIONS.TESTIMONIALS_DELETE,
  PERMISSIONS.TESTIMONIALS_PUBLISH,
  PERMISSIONS.MESSAGES_VIEW,
  PERMISSIONS.MESSAGES_EDIT,
  PERMISSIONS.MESSAGES_DELETE,
  PERMISSIONS.COMMENTS_VIEW,
  PERMISSIONS.COMMENTS_MODERATE,
  PERMISSIONS.COMMENTS_DELETE,
  PERMISSIONS.MEDIA_VIEW,
  PERMISSIONS.MEDIA_CREATE,
  PERMISSIONS.MEDIA_EDIT,
  PERMISSIONS.MEDIA_DELETE,
  PERMISSIONS.USERS_VIEW,
  PERMISSIONS.USERS_CREATE,
  PERMISSIONS.USERS_EDIT,
  PERMISSIONS.USERS_DELETE,
];

const EDITOR_PERMISSIONS = [
  PERMISSIONS.DASHBOARD_VIEW,
  PERMISSIONS.PROFILE_VIEW,
  PERMISSIONS.PROFILE_EDIT,
  PERMISSIONS.PAGES_EDIT,
  PERMISSIONS.ARTICLES_VIEW,
  PERMISSIONS.ARTICLES_CREATE,
  PERMISSIONS.ARTICLES_EDIT,
  PERMISSIONS.ARTICLES_DELETE,
  PERMISSIONS.MEDIA_VIEW,
  PERMISSIONS.MEDIA_CREATE,
  PERMISSIONS.MEDIA_EDIT,
  PERMISSIONS.MEDIA_DELETE,
];

const SUBSCRIBER_PERMISSIONS = [PERMISSIONS.PROFILE_VIEW, PERMISSIONS.PROFILE_EDIT];

export const ROLE_PERMISSIONS = {
  super_admin: ALL_PERMISSIONS,
  admin: ADMIN_PERMISSIONS,
  editor: EDITOR_PERMISSIONS,
  subscriber: SUBSCRIBER_PERMISSIONS,
};

export function getRoleLabel(role) {
  return ROLE_LABELS[role] ?? 'Pengguna';
}

export function hasPermission(role, permission) {
  if (!role || !permission) return false;
  return (ROLE_PERMISSIONS[role] ?? []).includes(permission);
}

export function hasAnyPermission(role, permissions = []) {
  return permissions.some((permission) => hasPermission(role, permission));
}

export function permissionsForRole(role) {
  return [...(ROLE_PERMISSIONS[role] ?? [])];
}

/** Roles an actor may assign to an account. */
export function assignableRoles(actorRole) {
  if (actorRole === ROLES.SUPER_ADMIN) return Object.keys(ROLE_LABELS);
  if (actorRole === ROLES.ADMIN) return [ROLES.EDITOR, ROLES.SUBSCRIBER];
  return [];
}

export function canAssignRole(actorRole, targetRole) {
  return assignableRoles(actorRole).includes(targetRole);
}

/** Whether an actor may manage (edit/delete/deactivate) a target account. */
export function canManageUser(actor, target) {
  if (!actor || !target) return false;
  if (actor.id === target.id) return false;
  if (actor.role === ROLES.SUPER_ADMIN) return true;
  if (actor.role === ROLES.ADMIN) {
    return target.role === ROLES.EDITOR || target.role === ROLES.SUBSCRIBER;
  }
  return false;
}

export const PROFILE_ROUTE = '/admin/profil';
export const LOGIN_ROUTE = '/admin/login';

export function defaultRouteForRole(role) {
  return role === ROLES.SUBSCRIBER ? PROFILE_ROUTE : '/admin';
}

/** Normalize an email for storage & comparison. */
export function normalizeEmail(email = '') {
  return String(email).trim().toLowerCase();
}

/** Password policy shared by login, profile, and user management. */
export function validatePassword(password = '', { label = 'Kata sandi' } = {}) {
  const value = String(password);
  if (value.length < 10) return `${label} minimal 10 karakter.`;
  if (!/[A-Z]/.test(value)) return `${label} harus mengandung huruf kapital.`;
  if (!/[a-z]/.test(value)) return `${label} harus mengandung huruf kecil.`;
  if (!/\d/.test(value)) return `${label} harus mengandung angka.`;
  if (!/[^A-Za-z0-9]/.test(value)) return `${label} harus mengandung simbol (mis. ! atau ?).`;
  return '';
}
