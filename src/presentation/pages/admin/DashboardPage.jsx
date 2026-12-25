import { assetUrl } from '../../utils/assetUrl.js';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  BookOpenText,
  CheckCircle2,
  ClipboardList,
  History,
  Images,
  Inbox,
  MessageSquare,
  MessageSquareQuote,
  Package,
  PenLine,
  Plus,
  Settings,
  Sparkles,
  Users,
} from 'lucide-react';
import PageHeader from '../../components/admin/PageHeader.jsx';
import StatusPill from '../../components/admin/StatusPill.jsx';
import Avatar from '../../components/ui/Avatar.jsx';
import { useContent } from '../../hooks/useContent.js';
import { useAuth } from '../../hooks/useAuth.js';
import { usePageTitle } from '../../hooks/usePageTitle.js';
import { formatRelative } from '../../utils/format.js';
import { PERMISSIONS as P, ROLE_LABELS } from '../../../domain/rbac.js';
import {
  getContentStatusLabel,
  isContentVisible,
  normalizeContentStatus,
} from '../../../domain/content.js';

const STATUS_ORDER = ['published', 'draft', 'scheduled', 'archived'];
const STATUS_COLORS = {
  published: '#1F8A5B',
  draft: '#F2A93B',
  scheduled: '#009FE3',
  archived: '#8595AA',
};

function firstName(name = '') {
  return name.trim().split(/\s+/)[0] || 'Admin';
}

export default function DashboardPage() {
  usePageTitle('Dashboard CMS');
  const { state } = useContent();
  const { user, users, can } = useAuth();
  const {
    products = [],
    articles = [],
    testimonials = [],
    messages = [],
    services = [],
    categories = [],
    comments = [],
    settings,
  } = state;
  void settings;

  const role = user?.role ?? 'admin';
  const isSuper = role === 'super_admin';
  const isEditor = role === 'editor';

  const statusful = [...products, ...articles, ...services, ...testimonials];
  const statusCounts = STATUS_ORDER.map((status) => ({
    status,
    label: getContentStatusLabel(status),
    count: statusful.filter((item) => {
      if (status === 'published') return isContentVisible(item);
      return normalizeContentStatus(item.status) === status;
    }).length,
    color: STATUS_COLORS[status],
  }));
  const maxStatus = Math.max(...statusCounts.map((item) => item.count), 1);

  const visibleProducts = products.filter((item) => isContentVisible(item));
  const visibleArticles = articles.filter((item) => isContentVisible(item));
  const submittedArticles = articles.filter(
    (item) => normalizeContentStatus(item.status) === 'draft' && item.submittedForReview,
  );
  const pendingComments = comments.filter((item) => item.status === 'pending');
  const unread = messages.filter((item) => !item.read);
  const myArticles = isEditor ? articles.filter((item) => item.createdBy === user.id) : [];
  const myDrafts = myArticles.filter((item) => normalizeContentStatus(item.status) === 'draft');
  const mySubmitted = myDrafts.filter((item) => item.submittedForReview);
  const myScheduledOrArchived = myArticles.filter((item) =>
    ['scheduled', 'archived'].includes(normalizeContentStatus(item.status)),
  );

  const recentActivity = (state.activityLog ?? [])
    .filter((entry) => !isEditor || entry.actorId === user.id)
    .slice(0, 5);

  const recentArticles = (isEditor ? myArticles : articles)
    .slice()
    .sort((a, b) => String(b.updatedAt ?? b.date).localeCompare(String(a.updatedAt ?? a.date)))
    .slice(0, 3);

  const roleCounts = Object.keys(ROLE_LABELS).map((key) => ({
    role: key,
    label: ROLE_LABELS[key],
    count: users.filter((item) => item.role === key).length,
  }));
  const maxRole = Math.max(...roleCounts.map((item) => item.count), 1);

  const stats = isEditor
    ? [
        {
          label: 'Artikel saya',
          value: myArticles.length,
          detail: `${visibleArticles.filter((item) => item.createdBy === user.id).length} tayang di situs`,
          icon: BookOpenText,
          tone: 'aqua',
          to: '/admin/jurnal',
        },
        {
          label: 'Draf saya',
          value: myDrafts.length,
          detail: 'Belum diajukan / masih dikerjakan',
          icon: PenLine,
          tone: 'sun',
          to: '/admin/jurnal?status=draft',
        },
        {
          label: 'Menunggu tinjauan',
          value: mySubmitted.length,
          detail: 'Diajukan ke Admin untuk diterbitkan',
          icon: ClipboardList,
          tone: 'rose',
          to: '/admin/jurnal?status=draft',
        },
        {
          label: 'Terjadwal & arsip',
          value: myScheduledOrArchived.length,
          detail: 'Konten terjadwal atau diarsipkan',
          icon: History,
          tone: 'sage',
          to: '/admin/jurnal',
        },
      ]
    : [
        {
          label: 'Produk tayang',
          value: visibleProducts.length,
          detail: `${products.length - visibleProducts.length} belum tayang · ${categories.length} kategori`,
          icon: Package,
          tone: 'sun',
          to: '/admin/produk',
        },
        {
          label: 'Artikel jurnal',
          value: visibleArticles.length,
          detail: `${submittedArticles.length} draf menunggu tinjauan`,
          icon: BookOpenText,
          tone: 'aqua',
          to: '/admin/jurnal',
        },
        {
          label: isSuper ? 'Pengguna aktif' : 'Komentar menunggu',
          value: isSuper
            ? users.filter((item) => item.status === 'active').length
            : pendingComments.length,
          detail: isSuper
            ? `dari ${users.length} akun CMS terdaftar`
            : `${unread.length} pesan kontak belum dibaca`,
          icon: isSuper ? Users : MessageSquare,
          tone: isSuper ? 'sage' : 'rose',
          to: isSuper ? '/admin/pengguna' : '/admin/komentar',
        },
        {
          label: 'Pesan belum dibaca',
          value: unread.length,
          detail: `dari total ${messages.length} pesan masuk`,
          icon: Inbox,
          tone: unread.length ? 'rose' : 'sage',
          to: '/admin/pesan',
        },
      ];

  const quickActions = [
    ...(can(P.ARTICLES_CREATE)
      ? [{ to: '/admin/jurnal', label: 'Tulis artikel', description: 'Buat draf jurnal baru', icon: PenLine, tone: 'aqua' }]
      : []),
    ...(can(P.PRODUCTS_CREATE)
      ? [{ to: '/admin/produk', label: 'Tambah produk', description: 'Perbarui katalog & harga', icon: Package, tone: 'sun' }]
      : []),
    ...(can(P.COMMENTS_MODERATE)
      ? [{ to: '/admin/komentar', label: 'Moderasi komentar', description: `${pendingComments.length} menunggu`, icon: MessageSquare, tone: 'rose' }]
      : []),
    ...(can(P.MEDIA_CREATE)
      ? [{ to: '/admin/media', label: 'Media library', description: 'Unggah & kelola gambar', icon: Images, tone: 'sage' }]
      : []),
    ...(can(P.USERS_CREATE)
      ? [{ to: '/admin/pengguna', label: 'Kelola pengguna', description: 'Role & status akun', icon: Users, tone: 'sun' }]
      : []),
    ...(can(P.SETTINGS_VIEW)
      ? [{ to: '/admin/pengaturan', label: 'Pengaturan situs', description: 'Kontak, tema & sosial', icon: Settings, tone: 'rose' }]
      : []),
  ].slice(0, 4);

  const primaryAction = isEditor
    ? { to: '/admin/jurnal', label: 'Tulis artikel', icon: Plus }
    : isSuper
      ? { to: '/admin/pengguna', label: 'Kelola pengguna', icon: Users }
      : { to: '/admin/produk', label: 'Tambah produk', icon: Plus };
  const PrimaryIcon = primaryAction.icon;

  const descriptionByRole = isEditor
    ? 'Kelola artikel dan media milik Anda. Draf yang diajukan akan ditinjau Admin sebelum tayang.'
    : isSuper
      ? 'Ringkasan menyeluruh sistem CMS: konten, pengguna, antrean moderasi, dan aktivitas terbaru.'
      : 'Pantau pipeline publikasi, antrean moderasi, dan pesan terbaru dari satu tempat.';

  const queueItems = [
    ...pendingComments.slice(0, 2).map((comment) => ({
      key: `comment-${comment.id}`,
      title: comment.authorName,
      detail: `Komentar pada "${comment.articleTitle}"`,
      to: '/admin/komentar',
      icon: MessageSquare,
      tone: 'rose',
    })),
    ...submittedArticles.slice(0, 2).map((article) => ({
      key: `article-${article.id}`,
      title: article.title,
      detail: `Draf ${article.author} menunggu publikasi`,
      to: '/admin/jurnal?status=draft',
      icon: BookOpenText,
      tone: 'aqua',
    })),
    ...unread.slice(0, 1).map((message) => ({
      key: `message-${message.id}`,
      title: message.name,
      detail: `Pesan kontak · ${message.topic}`,
      to: '/admin/pesan',
      icon: Inbox,
      tone: 'sun',
    })),
  ].slice(0, 5);

  return (
    <div className="admin-page">
      <PageHeader
        eyebrow={`${formatRelative(new Date().toISOString()).split(',')[0]} · Mengakses sebagai ${user?.roleLabel ?? 'Pengguna'}`}
        title={`Selamat datang kembali, ${isSuper ? 'Super Admin' : firstName(user?.name)}`}
        description={descriptionByRole}
        actions={
          <>
            <Link to="/" target="_blank" rel="noreferrer" className="btn btn--outline-dark btn--md">
              <ArrowUpRight size={16} aria-hidden="true" />
              Lihat situs
            </Link>
            <Link to={primaryAction.to} className="btn btn--primary btn--md">
              <PrimaryIcon size={17} aria-hidden="true" />
              {primaryAction.label}
            </Link>
          </>
        }
      />

      <section className="stat-grid" aria-label="Ringkasan berdasarkan role">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Link to={stat.to} key={stat.label} className={`stat-card tone-${stat.tone}`}>
              <div className="stat-card__top">
                <span className="stat-card__icon">
                  <Icon size={21} aria-hidden="true" />
                </span>
                <ArrowUpRight size={17} className="stat-card__arrow" aria-hidden="true" />
              </div>
              <strong className="stat-card__value">{stat.value}</strong>
              <span className="stat-card__label">{stat.label}</span>
              <span className="stat-card__detail">{stat.detail}</span>
            </Link>
          );
        })}
      </section>

      <section className="dash-grid">
        <div className="panel">
          <div className="panel__head">
            <div>
              <span className="panel__eyebrow">
                <ClipboardList size={15} aria-hidden="true" />
                Pipeline publikasi
              </span>
              <h2 className="panel__title">Status seluruh konten</h2>
            </div>
          </div>
          <div className="collection-bars">
            {statusCounts.map((item) => (
              <div className="collection-bar" key={item.status}>
                <div className="collection-bar__row">
                  <span>{item.label}</span>
                  <strong>{item.count}</strong>
                </div>
                <div className="collection-bar__track">
                  <span
                    style={{
                      width: `${Math.max(6, (item.count / maxStatus) * 100)}%`,
                      background: item.color,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
          <div className="panel__note">
            <CheckCircle2 size={16} aria-hidden="true" />
            {isEditor
              ? 'Konten berstatus terjadwal tampil otomatis begitu tanggal publikasi tercapai.'
              : `${submittedArticles.length} draf artikel menunggu peninjauan sebelum dapat diterbitkan.`}
          </div>
        </div>

        {isSuper ? (
          <div className="panel">
            <div className="panel__head">
              <div>
                <span className="panel__eyebrow">
                  <Users size={15} aria-hidden="true" />
                  Sistem
                </span>
                <h2 className="panel__title">Sebaran pengguna</h2>
              </div>
              <Link to="/admin/aktivitas" className="text-link text-link--sm">
                Log aktivitas
                <ArrowRight size={14} aria-hidden="true" />
              </Link>
            </div>
            <div className="collection-bars">
              {roleCounts.map((item) => (
                <div className="collection-bar" key={item.role}>
                  <div className="collection-bar__row">
                    <span>{item.label}</span>
                    <strong>{item.count}</strong>
                  </div>
                  <div className="collection-bar__track">
                    <span
                      style={{
                        width: `${Math.max(6, (item.count / maxRole) * 100)}%`,
                        background: 'var(--accent)',
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
            <div className="panel__note">
              <CheckCircle2 size={16} aria-hidden="true" />
              Permission ditegakkan di service layer — menu tersembunyi bukan satu-satunya perlindungan.
            </div>
          </div>
        ) : isEditor ? (
          <div className="panel">
            <div className="panel__head">
              <div>
                <span className="panel__eyebrow">
                  <BookOpenText size={15} aria-hidden="true" />
                  Artikel saya
                </span>
                <h2 className="panel__title">Terbaru dari Anda</h2>
              </div>
              <Link to="/admin/jurnal" className="text-link text-link--sm">
                Kelola
                <ArrowRight size={14} aria-hidden="true" />
              </Link>
            </div>
            {recentArticles.length ? (
              <ul className="dash-articles">
                {recentArticles.map((article) => (
                  <li key={article.id}>
                    <img src={assetUrl(article.image)} alt="" loading="lazy" />
                    <div>
                      <strong>{article.title}</strong>
                      <span>{article.category}</span>
                    </div>
                    <StatusPill status={article.status} submittedForReview={article.submittedForReview} />
                  </li>
                ))}
              </ul>
            ) : (
              <p className="panel__empty">Anda belum memiliki artikel. Mulai dengan “Tulis artikel”.</p>
            )}
          </div>
        ) : (
          <div className="panel">
            <div className="panel__head">
              <div>
                <span className="panel__eyebrow">
                  <ClipboardList size={15} aria-hidden="true" />
                  Antrean
                </span>
                <h2 className="panel__title">Menunggu tindakan</h2>
              </div>
            </div>
            {queueItems.length ? (
              <ul className="queue-list">
                {queueItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <li key={item.key}>
                      <Link to={item.to} className="queue-item">
                        <span className={`quick-action__icon tone-${item.tone}`}>
                          <Icon size={17} aria-hidden="true" />
                        </span>
                        <span>
                          <strong>{item.title}</strong>
                          <small>{item.detail}</small>
                        </span>
                        <ArrowRight size={15} aria-hidden="true" />
                      </Link>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="panel__empty">Antrean kosong — semua komentar, draf, dan pesan sudah tertangani.</p>
            )}
          </div>
        )}
      </section>

      <section className="dash-grid dash-grid--even">
        {can(P.MESSAGES_VIEW) ? (
          <div className="panel">
            <div className="panel__head">
              <div>
                <span className="panel__eyebrow">
                  <Inbox size={15} aria-hidden="true" />
                  Kotak masuk
                </span>
                <h2 className="panel__title">Pesan terbaru</h2>
              </div>
              <Link to="/admin/pesan" className="text-link text-link--sm">
                Semua pesan
                <ArrowRight size={14} aria-hidden="true" />
              </Link>
            </div>
            {messages.length ? (
              <ul className="dash-messages">
                {messages.slice(0, 3).map((message) => (
                  <li key={message.id} className={message.read ? '' : 'is-unread'}>
                    <Avatar name={message.name} tone={message.read ? 'stone' : 'sun'} size="sm" />
                    <div className="dash-messages__body">
                      <div className="dash-messages__top">
                        <strong>{message.name}</strong>
                        <time dateTime={message.date}>{formatRelative(message.date)}</time>
                      </div>
                      <span className="dash-messages__topic">{message.topic}</span>
                      <p>{message.message}</p>
                    </div>
                    {!message.read ? <span className="unread-dot" aria-label="Belum dibaca" /> : null}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="panel__empty">Belum ada pesan masuk.</p>
            )}
          </div>
        ) : (
          <div className="panel">
            <div className="panel__head">
              <div>
                <span className="panel__eyebrow">
                  <History size={15} aria-hidden="true" />
                  Aktivitas saya
                </span>
                <h2 className="panel__title">Perubahan terakhir Anda</h2>
              </div>
            </div>
            {recentActivity.length ? (
              <ul className="activity-mini">
                {recentActivity.map((entry) => (
                  <li key={entry.id}>
                    <CheckCircle2 size={16} aria-hidden="true" />
                    <div>
                      <strong>{entry.details}</strong>
                      <span>{formatRelative(entry.createdAt)}</span>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="panel__empty">Belum ada aktivitas tercatat untuk akun ini.</p>
            )}
          </div>
        )}

        <div className="dash-side">
          <div className="panel">
            <div className="panel__head">
              <div>
                <span className="panel__eyebrow">
                  <Sparkles size={15} aria-hidden="true" />
                  Akses cepat
                </span>
                <h2 className="panel__title">Mulai dari sini</h2>
              </div>
            </div>
            <div className="quick-actions">
              {quickActions.map((action) => {
                const Icon = action.icon;
                return (
                  <Link to={action.to} key={action.label} className="quick-action">
                    <span className={`quick-action__icon tone-${action.tone}`}>
                      <Icon size={18} aria-hidden="true" />
                    </span>
                    <span className="quick-action__text">
                      <strong>{action.label}</strong>
                      <span>{action.description}</span>
                    </span>
                    <ArrowRight size={16} aria-hidden="true" />
                  </Link>
                );
              })}
            </div>
          </div>

          <div className="panel">
            <div className="panel__head">
              <div>
                <span className="panel__eyebrow">
                  {isEditor ? <History size={15} aria-hidden="true" /> : <MessageSquareQuote size={15} aria-hidden="true" />}
                  {isEditor ? 'Riwayat' : 'Jurnal'}
                </span>
                <h2 className="panel__title">{isEditor ? 'Aktivitas terakhir' : 'Artikel terbaru'}</h2>
              </div>
              {!isEditor ? (
                <Link to="/admin/jurnal" className="text-link text-link--sm">
                  Kelola
                  <ArrowRight size={14} aria-hidden="true" />
                </Link>
              ) : null}
            </div>
            {isEditor ? (
              recentActivity.length ? (
                <ul className="activity-mini">
                  {recentActivity.map((entry) => (
                    <li key={entry.id}>
                      <CheckCircle2 size={16} aria-hidden="true" />
                      <div>
                        <strong>{entry.details}</strong>
                        <span>{formatRelative(entry.createdAt)}</span>
                      </div>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="panel__empty">Aktivitas Anda akan tercatat di sini.</p>
              )
            ) : (
              <ul className="dash-articles">
                {recentArticles.map((article) => (
                  <li key={article.id}>
                    <img src={assetUrl(article.image)} alt="" loading="lazy" />
                    <div>
                      <strong>{article.title}</strong>
                      <span>{article.category}</span>
                    </div>
                    <StatusPill status={article.status} submittedForReview={article.submittedForReview} />
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
