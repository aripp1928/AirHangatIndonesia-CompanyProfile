import { useEffect, useMemo, useState } from 'react';
import { Pencil, Plus, Power, PowerOff, Search, ShieldCheck, Trash2, Users, X } from 'lucide-react';
import PageHeader from '../../components/admin/PageHeader.jsx';
import Drawer from '../../components/admin/Drawer.jsx';
import ConfirmDialog from '../../components/admin/ConfirmDialog.jsx';
import Field from '../../components/admin/Field.jsx';
import AdminPagination from '../../components/admin/AdminPagination.jsx';
import EmptyState from '../../components/ui/EmptyState.jsx';
import { useAuth } from '../../hooks/useAuth.js';
import { usePageTitle } from '../../hooks/usePageTitle.js';
import { useToast } from '../../hooks/useToast.js';
import usePagination from '../../hooks/usePagination.js';
import {
  ROLE_LABELS,
  assignableRoles,
  canManageUser,
  getRoleLabel,
  validatePassword,
} from '../../../domain/rbac.js';
import { formatDateTime, initials } from '../../utils/format.js';

const EMPTY = {
  name: '',
  email: '',
  phone: '',
  bio: '',
  role: 'subscriber',
  status: 'active',
  password: '',
};

export default function UsersPage() {
  usePageTitle('Pengguna CMS');
  const { user: actor, users, authService, can } = useAuth();
  const { toast } = useToast();

  const [query, setQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [deleting, setDeleting] = useState(null);
  const [busy, setBusy] = useState(false);

  const assignable = assignableRoles(actor?.role);
  const isAdminScope = actor?.role === 'admin';

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return users.filter((user) => {
      const matchRole = roleFilter === 'all' || user.role === roleFilter;
      const matchStatus = statusFilter === 'all' || user.status === statusFilter;
      const haystack = `${user.name} ${user.email} ${user.phone ?? ''}`.toLowerCase();
      return matchRole && matchStatus && (!needle || haystack.includes(needle));
    });
  }, [users, query, roleFilter, statusFilter]);

  const {
    page,
    setPage,
    pageSize,
    setPageSize,
    totalPages,
    totalItems,
    pageItems,
    resetPage,
  } = usePagination(filtered, 8);

  useEffect(() => {
    resetPage();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query, roleFilter, statusFilter]);

  const set = (field) => (event) => {
    setForm((current) => ({ ...current, [field]: event.target.value }));
    if (errors[field]) setErrors((current) => ({ ...current, [field]: undefined }));
  };

  const openCreate = () => {
    setEditing(null);
    setForm({
      ...EMPTY,
      role: assignable.includes('editor') ? 'editor' : assignable[0] ?? 'subscriber',
    });
    setErrors({});
    setDrawerOpen(true);
  };

  const openEdit = (target) => {
    setEditing(target);
    setForm({
      name: target.name ?? '',
      email: target.email ?? '',
      phone: target.phone ?? '',
      bio: target.bio ?? '',
      role: target.role,
      status: target.status ?? 'active',
      password: '',
    });
    setErrors({});
    setDrawerOpen(true);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const nextErrors = {};
    if (!form.name.trim()) nextErrors.name = 'Nama pengguna wajib diisi.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      nextErrors.email = 'Alamat email tidak valid.';
    }
    if (!editing && !form.password) {
      nextErrors.password = 'Kata sandi wajib diisi untuk akun baru.';
    } else if (form.password) {
      const passwordError = validatePassword(form.password, { label: 'Kata sandi' });
      if (passwordError) nextErrors.password = passwordError;
    }
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    setBusy(true);
    try {
      if (editing) {
        await authService.updateUser(editing.id, { ...form });
        toast(`Akun ${form.email.trim()} berhasil diperbarui.`);
      } else {
        await authService.createUser(form);
        toast(`Akun ${form.email.trim()} (${getRoleLabel(form.role)}) berhasil dibuat.`);
      }
      setDrawerOpen(false);
    } catch (error) {
      toast(error.message || 'Gagal menyimpan pengguna.', 'error');
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async () => {
    if (!deleting) return;
    try {
      await authService.deleteUser(deleting.id);
      toast(`Akun ${deleting.email} telah dihapus.`);
      setDeleting(null);
    } catch (error) {
      toast(error.message || 'Gagal menghapus pengguna.', 'error');
    }
  };

  const handleToggleStatus = async (target) => {
    try {
      await authService.updateUser(target.id, {
        ...target,
        status: target.status === 'active' ? 'disabled' : 'active',
      });
      toast(
        target.status === 'active'
          ? `Akun ${target.email} dinonaktifkan.`
          : `Akun ${target.email} diaktifkan kembali.`,
      );
    } catch (error) {
      toast(error.message || 'Gagal mengubah status akun.', 'error');
    }
  };

  const hasFilter = Boolean(query.trim()) || roleFilter !== 'all' || statusFilter !== 'all';

  return (
    <div className="admin-page">
      <PageHeader
        eyebrow="Sistem"
        title="Manajemen Pengguna"
        description={
          isAdminScope
            ? 'Anda mengelola akun Editor dan Subscriber. Role Admin/Super Admin serta pengaturan inti hanya dapat diubah Super Admin.'
            : 'Kelola seluruh akun CMS — Super Admin, Admin, Editor, dan Subscriber — beserta role dan status aktifnya.'
        }
        actions={
          can('users.create') ? (
            <button type="button" className="btn btn--primary btn--md" onClick={openCreate}>
              <Plus size={17} aria-hidden="true" />
              Tambah pengguna
            </button>
          ) : null
        }
      />

      <div className="panel">
        <div className="admin-toolbar">
          <div className="search-field search-field--sm">
            <Search size={17} aria-hidden="true" />
            <label className="sr-only" htmlFor="user-search">Cari pengguna</label>
            <input
              id="user-search"
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Cari nama, email, atau telepon…"
            />
            {query ? (
              <button type="button" className="search-field__clear" onClick={() => setQuery('')} aria-label="Hapus pencarian">
                <X size={15} />
              </button>
            ) : null}
          </div>
          <div className="admin-toolbar__right">
            <label className="select-field select-field--sm">
              <span className="sr-only">Filter role</span>
              <select value={roleFilter} onChange={(event) => setRoleFilter(event.target.value)}>
                <option value="all">Semua role</option>
                {Object.entries(ROLE_LABELS)
                  .filter(([role]) => actor?.role === 'super_admin' || role === 'editor' || role === 'subscriber')
                  .map(([role, label]) => (
                    <option key={role} value={role}>{label}</option>
                  ))}
              </select>
            </label>
            <div className="segmented" role="group" aria-label="Filter status akun">
              {[
                { value: 'all', label: 'Semua' },
                { value: 'active', label: 'Aktif' },
                { value: 'disabled', label: 'Nonaktif' },
              ].map((option) => (
                <button
                  key={option.value}
                  type="button"
                  className={statusFilter === option.value ? 'is-active' : ''}
                  onClick={() => setStatusFilter(option.value)}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="table-summary">
          <p>
            Menampilkan <strong>{filtered.length}</strong> pengguna
            {isAdminScope ? ' dalam kewenangan Anda' : ''}
          </p>
          {hasFilter ? (
            <button
              type="button"
              className="catalog-reset"
              onClick={() => {
                setQuery('');
                setRoleFilter('all');
                setStatusFilter('all');
              }}
            >
              <X size={13} aria-hidden="true" />
              Hapus filter
            </button>
          ) : null}
        </div>

        {filtered.length ? (
          <>
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Pengguna</th>
                    <th>Role</th>
                    <th>Status</th>
                    <th>Terakhir masuk</th>
                    <th>Dibuat</th>
                    <th aria-label="Aksi" />
                  </tr>
                </thead>
                <tbody>
                  {pageItems.map((target) => {
                    const manageable = canManageUser(actor, target);
                    const isSelf = actor?.id === target.id;
                    return (
                      <tr key={target.id}>
                        <td>
                          <div className="table-article">
                            <span className="user-cell__avatar" aria-hidden="true">
                              {initials(target.name)}
                            </span>
                            <div>
                              <strong>{target.name}{isSelf ? ' (Anda)' : ''}</strong>
                              <span>{target.email}</span>
                            </div>
                          </div>
                        </td>
                        <td>
                          <span className={`role-pill role-pill--${target.role}`}>
                            <ShieldCheck size={13} aria-hidden="true" />
                            {getRoleLabel(target.role)}
                          </span>
                        </td>
                        <td>
                          <span
                            className={`status-pill ${
                              target.status === 'active' ? 'status-pill--published' : 'status-pill--archived'
                            }`}
                          >
                            <span className="status-pill__dot" aria-hidden="true" />
                            {target.status === 'active' ? 'Aktif' : 'Nonaktif'}
                          </span>
                        </td>
                        <td>
                          <span className="table-muted">
                            {target.lastLoginAt ? formatDateTime(target.lastLoginAt) : 'Belum pernah'}
                          </span>
                        </td>
                        <td>
                          <span className="table-muted">{formatDateTime(target.createdAt)}</span>
                        </td>
                        <td>
                          <div className="table-actions">
                            <button
                              type="button"
                              className="icon-btn icon-btn--sm"
                              onClick={() => openEdit(target)}
                              disabled={!manageable}
                              title={manageable ? `Sunting ${target.name}` : 'Di luar kewenangan Anda — gunakan Profil Saya untuk akun sendiri'}
                              aria-label={`Sunting ${target.name}`}
                            >
                              <Pencil size={15} />
                            </button>
                            <button
                              type="button"
                              className="icon-btn icon-btn--sm"
                              onClick={() => handleToggleStatus(target)}
                              disabled={!manageable || !can('users.edit')}
                              title={target.status === 'active' ? 'Nonaktifkan akun' : 'Aktifkan akun'}
                              aria-label={`${target.status === 'active' ? 'Nonaktifkan' : 'Aktifkan'} ${target.name}`}
                            >
                              {target.status === 'active' ? <PowerOff size={15} /> : <Power size={15} />}
                            </button>
                            <button
                              type="button"
                              className="icon-btn icon-btn--sm icon-btn--danger"
                              onClick={() => setDeleting(target)}
                              disabled={!manageable || !can('users.delete')}
                              title={isSelf ? 'Akun sendiri tidak dapat dihapus' : 'Hapus pengguna'}
                              aria-label={`Hapus ${target.name}`}
                            >
                              <Trash2 size={15} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <AdminPagination
              page={page}
              totalPages={totalPages}
              totalItems={totalItems}
              pageSize={pageSize}
              onPageChange={setPage}
              onPageSizeChange={setPageSize}
              itemLabel="pengguna"
            />
          </>
        ) : (
          <EmptyState
            icon={Users}
            title="Pengguna tidak ditemukan"
            description="Coba ubah kata kunci atau filter. Pengguna baru dapat ditambahkan melalui tombol Tambah pengguna."
            action={
              can('users.create') ? (
                <button type="button" className="btn btn--primary btn--sm" onClick={openCreate}>
                  <Plus size={15} aria-hidden="true" />
                  Tambah pengguna
                </button>
              ) : null
            }
          />
        )}
      </div>

      <Drawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        eyebrow="Sistem"
        title={editing ? 'Sunting pengguna' : 'Tambah pengguna'}
        description={
          actor?.role === 'admin'
            ? 'Anda hanya dapat memberikan role Editor atau Subscriber.'
            : 'Tentukan role dengan hati-hati — role menentukan seluruh hak akses akun.'
        }
        footer={
          <>
            <button type="button" className="btn btn--ghost-dark btn--md" onClick={() => setDrawerOpen(false)}>
              Batal
            </button>
            <button type="submit" form="user-form" className="btn btn--primary btn--md" disabled={busy}>
              {busy ? 'Menyimpan…' : editing ? 'Simpan perubahan' : 'Buat akun'}
            </button>
          </>
        }
      >
        <form id="user-form" className="form-grid" onSubmit={handleSubmit} noValidate>
          <Field label="Nama lengkap" htmlFor="user-name" required error={errors.name} full>
            <input id="user-name" type="text" value={form.name} onChange={set('name')} placeholder="Contoh: Dewi Lestari" />
          </Field>
          <Field label="Email" htmlFor="user-email" required error={errors.email} full>
            <input id="user-email" type="email" value={form.email} onChange={set('email')} placeholder="nama@airhangatindonesia.com" />
          </Field>
          <Field label="Nomor telepon / WhatsApp" htmlFor="user-phone">
            <input id="user-phone" type="tel" value={form.phone} onChange={set('phone')} />
          </Field>
          <Field label="Role" htmlFor="user-role" required>
            <select id="user-role" value={form.role} onChange={set('role')}>
              {assignable.map((role) => (
                <option key={role} value={role}>
                  {getRoleLabel(role)}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Status akun" htmlFor="user-status">
            <select id="user-status" value={form.status} onChange={set('status')}>
              <option value="active">Aktif</option>
              <option value="disabled">Nonaktif</option>
            </select>
          </Field>
          <Field
            label={editing ? 'Kata sandi baru (opsional)' : 'Kata sandi awal'}
            htmlFor="user-password"
            required={!editing}
            error={errors.password}
            hint={
              editing
                ? 'Kosongkan jika tidak ingin mengubah kata sandi.'
                : 'Minimal 10 karakter dengan huruf kapital, kecil, angka, dan simbol.'
            }
          >
            <input
              id="user-password"
              type="password"
              autoComplete="new-password"
              value={form.password}
              onChange={set('password')}
            />
          </Field>
          <Field label="Bio singkat" htmlFor="user-bio" full>
            <textarea id="user-bio" rows="3" value={form.bio} onChange={set('bio')} />
          </Field>
        </form>
      </Drawer>

      <ConfirmDialog
        open={Boolean(deleting)}
        title="Hapus pengguna ini?"
        message={
          deleting
            ? `Akun ${deleting.name} (${deleting.email}) akan dihapus permanen dan tidak dapat masuk lagi ke CMS.`
            : ''
        }
        confirmLabel="Hapus pengguna"
        onConfirm={handleDelete}
        onClose={() => setDeleting(null)}
      />
    </div>
  );
}
