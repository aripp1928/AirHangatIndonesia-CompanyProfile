import { useEffect, useMemo, useState } from 'react';
import { History, Search, X } from 'lucide-react';
import PageHeader from '../../components/admin/PageHeader.jsx';
import AdminPagination from '../../components/admin/AdminPagination.jsx';
import EmptyState from '../../components/ui/EmptyState.jsx';
import { useContent } from '../../hooks/useContent.js';
import { usePageTitle } from '../../hooks/usePageTitle.js';
import usePagination from '../../hooks/usePagination.js';
import { getRoleLabel } from '../../../domain/rbac.js';
import { formatDateTime, initials } from '../../utils/format.js';

const ENTITY_LABELS = {
  products: 'Produk',
  categories: 'Kategori',
  services: 'Layanan',
  testimonials: 'Testimoni',
  articles: 'Artikel',
  mediaAssets: 'Media',
  comments: 'Komentar',
  messages: 'Pesan',
  pages: 'Halaman',
  settings: 'Pengaturan',
  users: 'Pengguna',
  auth: 'Autentikasi',
  system: 'Sistem',
  content: 'Konten',
};

function actionLabel(action = '') {
  return action
    .split('.')
    .map((part) => part.replace(/_/g, ' '))
    .join(' · ');
}

export default function ActivityPage() {
  usePageTitle('Log Aktivitas');
  const { state } = useContent();
  const entries = useMemo(() => state.activityLog ?? [], [state.activityLog]);

  const [query, setQuery] = useState('');
  const [entityFilter, setEntityFilter] = useState('all');
  const [roleFilter, setRoleFilter] = useState('all');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');

  const entityOptions = useMemo(
    () => Array.from(new Set(entries.map((entry) => entry.entityType).filter(Boolean))).sort(),
    [entries],
  );

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return entries.filter((entry) => {
      const matchEntity = entityFilter === 'all' || entry.entityType === entityFilter;
      const matchRole = roleFilter === 'all' || entry.role === roleFilter;
      const entryDate = entry.createdAt ? String(entry.createdAt).slice(0, 10) : '';
      const matchFrom = !fromDate || entryDate >= fromDate;
      const matchTo = !toDate || entryDate <= toDate;
      const haystack =
        `${entry.actorName} ${entry.actorEmail} ${entry.action} ${entry.details} ${entry.entityLabel}`.toLowerCase();
      return matchEntity && matchRole && matchFrom && matchTo && (!needle || haystack.includes(needle));
    });
  }, [entries, query, entityFilter, roleFilter, fromDate, toDate]);

  const {
    page,
    setPage,
    pageSize,
    setPageSize,
    totalPages,
    totalItems,
    pageItems,
    resetPage,
  } = usePagination(filtered, 10);

  useEffect(() => {
    resetPage();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query, entityFilter, roleFilter, fromDate, toDate]);

  const hasFilter = Boolean(
    query.trim() || entityFilter !== 'all' || roleFilter !== 'all' || fromDate || toDate,
  );

  const resetFilters = () => {
    setQuery('');
    setEntityFilter('all');
    setRoleFilter('all');
    setFromDate('');
    setToDate('');
  };

  return (
    <div className="admin-page">
      <PageHeader
        eyebrow="Sistem"
        title="Log Aktivitas"
        description="Riwayat perubahan konten, pengguna, autentikasi, dan sistem. Hanya Super Admin yang dapat membuka halaman ini."
      />

      <div className="panel">
        <div className="admin-toolbar">
          <div className="search-field search-field--sm">
            <Search size={17} aria-hidden="true" />
            <label className="sr-only" htmlFor="activity-search">Cari aktivitas</label>
            <input
              id="activity-search"
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Cari aktor, aksi, atau entitas…"
            />
            {query ? (
              <button type="button" className="search-field__clear" onClick={() => setQuery('')} aria-label="Hapus pencarian">
                <X size={15} />
              </button>
            ) : null}
          </div>
          <div className="admin-toolbar__right">
            <label className="select-field select-field--sm">
              <span className="sr-only">Filter jenis entitas</span>
              <select value={entityFilter} onChange={(event) => setEntityFilter(event.target.value)}>
                <option value="all">Semua entitas</option>
                {entityOptions.map((entity) => (
                  <option key={entity} value={entity}>
                    {ENTITY_LABELS[entity] ?? entity}
                  </option>
                ))}
              </select>
            </label>
            <label className="select-field select-field--sm">
              <span className="sr-only">Filter role aktor</span>
              <select value={roleFilter} onChange={(event) => setRoleFilter(event.target.value)}>
                <option value="all">Semua role</option>
                <option value="super_admin">Super Admin</option>
                <option value="admin">Admin</option>
                <option value="editor">Editor</option>
                <option value="subscriber">Subscriber</option>
                <option value="guest">Pengunjung</option>
              </select>
            </label>
          </div>
        </div>

        <div className="activity-dates">
          <label>
            <span>Dari tanggal</span>
            <input type="date" value={fromDate} onChange={(event) => setFromDate(event.target.value)} />
          </label>
          <label>
            <span>Sampai tanggal</span>
            <input type="date" value={toDate} onChange={(event) => setToDate(event.target.value)} />
          </label>
          {hasFilter ? (
            <button type="button" className="catalog-reset" onClick={resetFilters}>
              <X size={13} aria-hidden="true" />
              Hapus filter
            </button>
          ) : null}
        </div>

        <div className="table-summary">
          <p>
            Menampilkan <strong>{filtered.length}</strong> dari <strong>{entries.length}</strong> aktivitas tercatat
          </p>
        </div>

        {filtered.length ? (
          <>
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Waktu</th>
                    <th>Aktor</th>
                    <th>Aktivitas</th>
                    <th>Entitas</th>
                  </tr>
                </thead>
                <tbody>
                  {pageItems.map((entry) => (
                    <tr key={entry.id}>
                      <td>
                        <span className="table-muted">{formatDateTime(entry.createdAt)}</span>
                      </td>
                      <td>
                        <div className="table-article">
                          <span className="user-cell__avatar" aria-hidden="true">
                            {initials(entry.actorName ?? '?')}
                          </span>
                          <div>
                            <strong>{entry.actorName}</strong>
                            <span>
                              {entry.role === 'guest' ? 'Pengunjung' : getRoleLabel(entry.role)}
                              {entry.actorEmail ? ` · ${entry.actorEmail}` : ''}
                            </span>
                          </div>
                        </div>
                      </td>
                      <td>
                        <strong className="activity-action">{actionLabel(entry.action)}</strong>
                        <span className="activity-details">{entry.details}</span>
                      </td>
                      <td>
                        <span className="mini-tag">
                          {ENTITY_LABELS[entry.entityType] ?? entry.entityType}
                        </span>
                        {entry.entityLabel ? (
                          <span className="activity-entity">{entry.entityLabel}</span>
                        ) : null}
                      </td>
                    </tr>
                  ))}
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
              itemLabel="aktivitas"
            />
          </>
        ) : (
          <EmptyState
            icon={History}
            title="Tidak ada aktivitas"
            description="Belum ada perubahan yang cocok dengan filter. Aktivitas baru akan tercatat otomatis setiap konten diubah."
          />
        )}
      </div>
    </div>
  );
}
