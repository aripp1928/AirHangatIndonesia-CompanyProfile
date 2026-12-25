import { useMemo, useState } from 'react';
import {
  CheckCheck,
  Inbox,
  Mail,
  MailOpen,
  Phone,
  Reply,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import PageHeader from '../../components/admin/PageHeader.jsx';
import ConfirmDialog from '../../components/admin/ConfirmDialog.jsx';
import Avatar from '../../components/ui/Avatar.jsx';
import EmptyState from '../../components/ui/EmptyState.jsx';
import WhatsAppIcon from '../../components/brand/WhatsAppIcon.jsx';
import { useContent } from '../../hooks/useContent.js';
import { usePageTitle } from '../../hooks/usePageTitle.js';
import { useToast } from '../../hooks/useToast.js';
import { formatDateTime, formatRelative, telHref, waLink } from '../../utils/format.js';

const TONE_BY_INDEX = ['sun', 'aqua', 'sage', 'rose'];

export default function MessagesPage() {
  usePageTitle('Pesan Masuk CMS');
  const { state, service } = useContent();
  const { toast } = useToast();
  const { messages } = state;

  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('all');
  const [selectedId, setSelectedId] = useState(null);
  const [deleting, setDeleting] = useState(null);

  const unreadCount = messages.filter((message) => !message.read).length;

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return messages.filter((message) => {
      const matchFilter = filter === 'all' || (filter === 'unread' ? !message.read : message.read);
      const haystack = `${message.name} ${message.email} ${message.topic} ${message.message}`.toLowerCase();
      return matchFilter && (!needle || haystack.includes(needle));
    });
  }, [messages, query, filter]);

  const selected = filtered.find((message) => message.id === selectedId) ?? filtered[0] ?? null;

  const selectMessage = async (message) => {
    setSelectedId(message.id);
    if (!message.read) {
      try {
        await service.updateMessage(message.id, { read: true });
      } catch (error) {
        toast(error.message || 'Gagal memperbarui status pesan.', 'error');
      }
    }
  };

  const toggleRead = async (message) => {
    try {
      await service.updateMessage(message.id, { read: !message.read });
      toast(message.read ? 'Pesan ditandai belum dibaca.' : 'Pesan ditandai sudah dibaca.', 'info');
    } catch (error) {
      toast(error.message || 'Gagal memperbarui status pesan.', 'error');
    }
  };

  const markAllRead = async () => {
    if (!unreadCount) return;
    try {
      await service.markAllMessagesRead();
      toast('Semua pesan ditandai sudah dibaca.');
    } catch (error) {
      toast(error.message || 'Gagal menandai pesan.', 'error');
    }
  };

  const handleDelete = async () => {
    if (!deleting) return;
    try {
      await service.deleteMessage(deleting.id);
      if (selectedId === deleting.id) setSelectedId(null);
      toast(`Pesan dari ${deleting.name} telah dihapus.`);
      setDeleting(null);
    } catch (error) {
      toast(error.message || 'Gagal menghapus pesan.', 'error');
    }
  };

  const replyHref = selected
    ? `mailto:${selected.email}?subject=${encodeURIComponent(`Balasan: ${selected.topic} — Air Hangat Indonesia`)}&body=${encodeURIComponent(`Halo ${selected.name},\n\nTerima kasih telah menghubungi Air Hangat Indonesia.\n\n`)}`
    : '#';

  return (
    <div className="admin-page">
      <PageHeader
        eyebrow="Interaksi"
        title="Pesan Masuk"
        description="Semua pesan dari formulir kontak situs publik tersimpan di sini. Tandai sudah dibaca, balas via email atau WhatsApp, lalu hapus bila tidak diperlukan."
        actions={
          <button
            type="button"
            className="btn btn--outline-dark btn--md"
            onClick={markAllRead}
            disabled={!unreadCount}
          >
            <CheckCheck size={16} aria-hidden="true" />
            Tandai semua dibaca
          </button>
        }
      />

      <div className="inbox">
        <div className="inbox__list panel">
          <div className="inbox__toolbar">
            <div className="search-field search-field--sm">
              <Search size={16} aria-hidden="true" />
              <label className="sr-only" htmlFor="message-search">
                Cari pesan
              </label>
              <input
                id="message-search"
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Cari nama, topik, isi pesan…"
              />
              {query ? (
                <button type="button" className="search-field__clear" onClick={() => setQuery('')} aria-label="Hapus pencarian">
                  <X size={14} />
                </button>
              ) : null}
            </div>
            <div className="segmented segmented--full" role="group" aria-label="Filter pesan">
              <button type="button" className={filter === 'all' ? 'is-active' : ''} onClick={() => setFilter('all')}>
                Semua ({messages.length})
              </button>
              <button type="button" className={filter === 'unread' ? 'is-active' : ''} onClick={() => setFilter('unread')}>
                Belum dibaca ({unreadCount})
              </button>
              <button type="button" className={filter === 'read' ? 'is-active' : ''} onClick={() => setFilter('read')}>
                Dibaca
              </button>
            </div>
          </div>

          {filtered.length ? (
            <ul className="inbox__items">
              {filtered.map((message) => {
                const active = selected?.id === message.id;
                return (
                  <li key={message.id}>
                    <button
                      type="button"
                      className={`inbox-item ${active ? 'is-active' : ''} ${message.read ? '' : 'is-unread'}`}
                      onClick={() => selectMessage(message)}
                    >
                      <Avatar
                        name={message.name}
                        tone={TONE_BY_INDEX[messages.indexOf(message) % TONE_BY_INDEX.length]}
                        size="sm"
                      />
                      <span className="inbox-item__body">
                        <span className="inbox-item__top">
                          <strong>{message.name}</strong>
                          <time dateTime={message.date}>{formatRelative(message.date)}</time>
                        </span>
                        <span className="inbox-item__topic">{message.topic}</span>
                        <span className="inbox-item__preview">{message.message}</span>
                      </span>
                      {!message.read ? <span className="unread-dot" aria-label="Belum dibaca" /> : null}
                    </button>
                  </li>
                );
              })}
            </ul>
          ) : (
            <EmptyState
              icon={Inbox}
              title={query || filter !== 'all' ? 'Tidak ada pesan yang cocok' : 'Kotak masuk masih kosong'}
              description={
                query || filter !== 'all'
                  ? 'Coba ubah filter atau kata kunci pencarian Anda.'
                  : 'Pesan dari formulir kontak situs publik akan muncul di sini.'
              }
            />
          )}
        </div>

        <div className="inbox__detail panel">
          {selected ? (
            <>
              <div className="inbox-detail__head">
                <div className="inbox-detail__sender">
                  <Avatar name={selected.name} tone="sun" size="lg" />
                  <div>
                    <h2>{selected.name}</h2>
                    <span className="inbox-detail__topic">{selected.topic}</span>
                  </div>
                </div>
                <div className="inbox-detail__tools">
                  <button
                    type="button"
                    className="icon-btn icon-btn--sm"
                    onClick={() => toggleRead(selected)}
                    aria-label={selected.read ? 'Tandai belum dibaca' : 'Tandai sudah dibaca'}
                    title={selected.read ? 'Tandai belum dibaca' : 'Tandai sudah dibaca'}
                  >
                    {selected.read ? <MailOpen size={16} /> : <Mail size={16} />}
                  </button>
                  <button
                    type="button"
                    className="icon-btn icon-btn--sm icon-btn--danger"
                    onClick={() => setDeleting(selected)}
                    aria-label="Hapus pesan"
                    title="Hapus pesan"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>

              <dl className="inbox-detail__meta">
                <div>
                  <dt>Email</dt>
                  <dd>
                    <a href={`mailto:${selected.email}`}>{selected.email}</a>
                  </dd>
                </div>
                <div>
                  <dt>Telepon</dt>
                  <dd>{selected.phone ? selected.phone : '—'}</dd>
                </div>
                <div>
                  <dt>Diterima</dt>
                  <dd>{formatDateTime(selected.date)}</dd>
                </div>
              </dl>

              <div className="inbox-detail__message">
                <span>Isi pesan</span>
                <p>{selected.message}</p>
              </div>

              <div className="inbox-detail__actions">
                <a href={replyHref} className="btn btn--primary btn--md">
                  <Reply size={16} aria-hidden="true" />
                  Balas via email
                </a>
                {selected.phone ? (
                  <>
                    <a
                      href={waLink(
                        selected.phone.replace(/^0/, '62'),
                        `Halo ${selected.name}, terima kasih telah menghubungi Air Hangat Indonesia. Kami siap membantu terkait "${selected.topic}".`,
                      )}
                      target="_blank"
                      rel="noreferrer noopener"
                      className="btn btn--whatsapp btn--md"
                    >
                      <WhatsAppIcon size={16} />
                      Balas via WhatsApp
                    </a>
                    <a href={telHref(selected.phone)} className="btn btn--outline-dark btn--md">
                      <Phone size={16} aria-hidden="true" />
                      Telepon
                    </a>
                  </>
                ) : null}
              </div>
            </>
          ) : (
            <EmptyState
              icon={Inbox}
              title="Pilih pesan untuk dibaca"
              description="Klik salah satu pesan di daftar sebelah kiri untuk melihat isi lengkap dan membalasnya."
            />
          )}
        </div>
      </div>

      <ConfirmDialog
        open={Boolean(deleting)}
        title="Hapus pesan ini?"
        message={deleting ? `Pesan dari "${deleting.name}" (${deleting.topic}) akan dihapus permanen dari kotak masuk.` : ''}
        confirmLabel="Hapus pesan"
        onConfirm={handleDelete}
        onClose={() => setDeleting(null)}
      />
    </div>
  );
}
