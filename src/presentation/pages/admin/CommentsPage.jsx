import { useEffect, useMemo, useState } from 'react';
import { Ban, Check, ExternalLink, MessageSquare, RotateCcw, Search, Trash2, X } from 'lucide-react';
import PageHeader from '../../components/admin/PageHeader.jsx';
import ConfirmDialog from '../../components/admin/ConfirmDialog.jsx';
import AdminPagination from '../../components/admin/AdminPagination.jsx';
import EmptyState from '../../components/ui/EmptyState.jsx';
import Avatar from '../../components/ui/Avatar.jsx';
import { useContent } from '../../hooks/useContent.js';
import { useAuth } from '../../hooks/useAuth.js';
import { usePageTitle } from '../../hooks/usePageTitle.js';
import { useToast } from '../../hooks/useToast.js';
import usePagination from '../../hooks/usePagination.js';
import { formatDateTime } from '../../utils/format.js';
import { appPath } from '../../utils/assetUrl.js';

const STATUS_OPTIONS = [
  { value: 'all', label: 'Semua' },
  { value: 'pending', label: 'Menunggu' },
  { value: 'approved', label: 'Disetujui' },
  { value: 'rejected', label: 'Ditolak' },
];

const STATUS_LABELS = {
  pending: 'Menunggu moderasi',
  approved: 'Tayang',
  rejected: 'Ditolak',
};

export default function CommentsPage() {
  usePageTitle('Komentar CMS');
  const { state, service } = useContent();
  const { can } = useAuth();
  const { toast } = useToast();
  const comments = useMemo(() => state.comments ?? [], [state.comments]);

  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [articleFilter, setArticleFilter] = useState('all');
  const [deleting, setDeleting] = useState(null);

  const articleOptions = useMemo(
    () => Array.from(new Set(comments.map((comment) => comment.articleTitle).filter(Boolean))).sort(),
    [comments],
  );

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return comments
      .filter((comment) => {
        const matchStatus = statusFilter === 'all' || comment.status === statusFilter;
        const matchArticle = articleFilter === 'all' || comment.articleTitle === articleFilter;
        const haystack = `${comment.authorName} ${comment.authorEmail} ${comment.body} ${comment.articleTitle}`.toLowerCase();
        return matchStatus && matchArticle && (!needle || haystack.includes(needle));
      })
      .slice()
      .sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
  }, [comments, query, statusFilter, articleFilter]);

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
  }, [query, statusFilter, articleFilter]);

  const pendingCount = comments.filter((comment) => comment.status === 'pending').length;

  const [moderatingId, setModeratingId] = useState(null);

  const moderate = async (comment, status) => {
    if (moderatingId) return;
    setModeratingId(comment.id);
    try {
      await service.moderateComment(comment.id, status);
      toast(
        status === 'approved'
          ? `Komentar ${comment.authorName} telah disetujui.`
          : status === 'rejected'
            ? `Komentar ${comment.authorName} ditolak.`
            : `Komentar ${comment.authorName} dikembalikan ke antrean.`,
      );
    } catch (error) {
      toast(error.message || 'Gagal memoderasi komentar.', 'error');
    } finally {
      setModeratingId(null);
    }
  };

  const handleDelete = async () => {
    if (!deleting) return;
    try {
      await service.deleteComment(deleting.id);
      toast('Komentar telah dihapus.');
      setDeleting(null);
    } catch (error) {
      toast(error.message || 'Gagal menghapus komentar.', 'error');
    }
  };

  const hasFilter = Boolean(query.trim()) || statusFilter !== 'all' || articleFilter !== 'all';

  return (
    <div className="admin-page">
      <PageHeader
        eyebrow="Interaksi"
        title="Komentar Jurnal"
        description={`Moderasi komentar pembaca. Saat ini ${pendingCount} komentar menunggu peninjauan — komentar yang disetujui langsung tampil di artikel publik.`}
      />

      <div className="panel">
        <div className="admin-toolbar">
          <div className="search-field search-field--sm">
            <Search size={17} aria-hidden="true" />
            <label className="sr-only" htmlFor="comment-search">Cari komentar</label>
            <input
              id="comment-search"
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Cari penulis, email, atau isi komentar…"
            />
            {query ? (
              <button type="button" className="search-field__clear" onClick={() => setQuery('')} aria-label="Hapus pencarian">
                <X size={15} />
              </button>
            ) : null}
          </div>
          <div className="admin-toolbar__right">
            <label className="select-field select-field--sm">
              <span className="sr-only">Filter artikel</span>
              <select value={articleFilter} onChange={(event) => setArticleFilter(event.target.value)}>
                <option value="all">Semua artikel</option>
                {articleOptions.map((title) => (
                  <option key={title} value={title}>{title}</option>
                ))}
              </select>
            </label>
            <div className="segmented" role="group" aria-label="Filter status komentar">
              {STATUS_OPTIONS.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  className={statusFilter === option.value ? 'is-active' : ''}
                  onClick={() => setStatusFilter(option.value)}
                >
                  {option.label}
                  {option.value === 'pending' && pendingCount ? ` (${pendingCount})` : ''}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="table-summary">
          <p>
            Menampilkan <strong>{filtered.length}</strong> dari <strong>{comments.length}</strong> komentar
          </p>
          {hasFilter ? (
            <button
              type="button"
              className="catalog-reset"
              onClick={() => {
                setQuery('');
                setStatusFilter('all');
                setArticleFilter('all');
              }}
            >
              <X size={13} aria-hidden="true" />
              Hapus filter
            </button>
          ) : null}
        </div>

        {filtered.length ? (
          <>
            <ul className="comment-list">
              {pageItems.map((comment) => (
                <li key={comment.id} className="comment-row">
                  <Avatar name={comment.authorName} tone={comment.status === 'pending' ? 'sun' : 'stone'} />
                  <div className="comment-row__body">
                    <div className="comment-row__top">
                      <strong>{comment.authorName}</strong>
                      <span className={comment.authorEmail}>{comment.authorEmail}</span>
                      <time dateTime={comment.createdAt}>{formatDateTime(comment.createdAt)}</time>
                    </div>
                    <a
                      className="comment-row__article"
                      href={appPath(`/jurnal/${comment.articleSlug}`)}
                      target="_blank"
                      rel="noreferrer"
                    >
                      {comment.articleTitle}
                      <ExternalLink size={13} aria-hidden="true" />
                    </a>
                    <p>{comment.body}</p>
                  </div>
                  <div className="comment-row__side">
                    <span className={`comment-status comment-status--${comment.status}`}>
                      {STATUS_LABELS[comment.status] ?? comment.status}
                    </span>
                    <div className="table-actions">
                      {comment.status !== 'approved' && can('comments.moderate') ? (
                        <button
                          type="button"
                          className="icon-btn icon-btn--sm"
                          onClick={() => moderate(comment, 'approved')}
                          aria-label={`Setujui komentar ${comment.authorName}`}
                          title="Setujui & tayangkan"
                        >
                          <Check size={15} />
                        </button>
                      ) : null}
                      {comment.status !== 'rejected' && can('comments.moderate') ? (
                        <button
                          type="button"
                          className="icon-btn icon-btn--sm"
                          onClick={() => moderate(comment, 'rejected')}
                          aria-label={`Tolak komentar ${comment.authorName}`}
                          title="Tolak komentar"
                        >
                          <Ban size={15} />
                        </button>
                      ) : null}
                      {comment.status !== 'pending' && can('comments.moderate') ? (
                        <button
                          type="button"
                          className="icon-btn icon-btn--sm"
                          onClick={() => moderate(comment, 'pending')}
                          aria-label={`Kembalikan komentar ${comment.authorName} ke antrean`}
                          title="Kembalikan ke antrean"
                        >
                          <RotateCcw size={15} />
                        </button>
                      ) : null}
                      {can('comments.delete') ? (
                        <button
                          type="button"
                          className="icon-btn icon-btn--sm icon-btn--danger"
                          onClick={() => setDeleting(comment)}
                          aria-label={`Hapus komentar ${comment.authorName}`}
                          title="Hapus komentar"
                        >
                          <Trash2 size={15} />
                        </button>
                      ) : null}
                    </div>
                  </div>
                </li>
              ))}
            </ul>
            <AdminPagination
              page={page}
              totalPages={totalPages}
              totalItems={totalItems}
              pageSize={pageSize}
              onPageChange={setPage}
              onPageSizeChange={setPageSize}
              itemLabel="komentar"
            />
          </>
        ) : (
          <EmptyState
            icon={MessageSquare}
            title="Tidak ada komentar"
            description="Belum ada komentar yang cocok dengan pencarian atau filter saat ini."
          />
        )}
      </div>

      <ConfirmDialog
        open={Boolean(deleting)}
        title="Hapus komentar ini?"
        message={
          deleting
            ? `Komentar ${deleting.authorName} pada "${deleting.articleTitle}" akan dihapus permanen.`
            : ''
        }
        confirmLabel="Hapus komentar"
        onConfirm={handleDelete}
        onClose={() => setDeleting(null)}
      />
    </div>
  );
}
