import { assetUrl } from '../../utils/assetUrl.js';
import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Clock, Link2, MessageSquare, Send, Share2 } from 'lucide-react';
import Breadcrumbs from '../../components/ui/Breadcrumbs.jsx';
import Avatar from '../../components/ui/Avatar.jsx';
import Button from '../../components/ui/Button.jsx';
import SectionHeading from '../../components/ui/SectionHeading.jsx';
import ArticleCard from '../../components/ui/ArticleCard.jsx';
import WhatsAppIcon from '../../components/brand/WhatsAppIcon.jsx';
import NotFoundPage from './NotFoundPage.jsx';
import { useContent } from '../../hooks/useContent.js';
import { useAuth } from '../../hooks/useAuth.js';
import { usePageSeo } from '../../hooks/usePageSeo.js';
import { useToast } from '../../hooks/useToast.js';
import { formatDate, formatRelative, paragraphs, waLink } from '../../utils/format.js';
import { isContentVisible } from '../../../domain/content.js';

export default function ArticlePage() {
  const { slug } = useParams();
  const { state, service } = useContent();
  const { user } = useAuth();
  const { toast } = useToast();
  const [commentForm, setCommentForm] = useState({
    authorName: user?.name ?? '',
    authorEmail: user?.email ?? '',
    body: '',
  });
  const [commentErrors, setCommentErrors] = useState({});
  const article = state.articles.find(
    (item) => item.slug === slug && isContentVisible(item),
  );
  usePageSeo({
    title: article ? article.title : 'Artikel tidak ditemukan',
    description: article?.excerpt ?? '',
    image: article?.image ?? '',
    type: article ? 'article' : 'website',
    path: article ? `/jurnal/${article.slug}` : undefined,
    noindex: !article,
    jsonLd: article
      ? [
          {
            '@type': 'BlogPosting',
            headline: article.title,
            description: article.excerpt || undefined,
            image: article.image || undefined,
            datePublished: article.date || undefined,
            dateModified: article.updatedAt || article.date || undefined,
            author: { '@type': 'Person', name: article.author || 'Tim AHI' },
            publisher: { '@id': `${state.settings?.seo?.siteUrl || ''}/#organization` },
            mainEntityOfPage: `${state.settings?.seo?.siteUrl || ''}/jurnal/${article.slug}`,
            articleSection: article.category || undefined,
          },
          {
            '@type': 'BreadcrumbList',
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: 'Beranda', item: `${state.settings?.seo?.siteUrl || ''}/` },
              { '@type': 'ListItem', position: 2, name: 'Jurnal', item: `${state.settings?.seo?.siteUrl || ''}/jurnal` },
              { '@type': 'ListItem', position: 3, name: article.title },
            ],
          },
        ]
      : [],
  });

  const [submittingComment, setSubmittingComment] = useState(false);

  if (!article) return <NotFoundPage />;

  const { settings, articles } = state;
  const related = articles
    .filter(
      (item) =>
        isContentVisible(item) && item.id !== article.id && item.category === article.category,
    )
    .slice(0, 3);
  const fallback = articles
    .filter((item) => isContentVisible(item) && item.id !== article.id)
    .slice(0, 3);
  const relatedArticles = related.length ? related : fallback;

  const approvedComments = (state.comments ?? [])
    .filter((comment) => comment.articleId === article.id && comment.status === 'approved')
    .slice()
    .sort((a, b) => String(a.createdAt).localeCompare(String(b.createdAt)));

  const setCommentField = (field) => (event) => {
    setCommentForm((current) => ({ ...current, [field]: event.target.value }));
    if (commentErrors[field]) {
      setCommentErrors((current) => ({ ...current, [field]: undefined }));
    }
  };

  const handleCommentSubmit = async (event) => {
    event.preventDefault();
    if (submittingComment) return;
    const nextErrors = {};
    if (!commentForm.authorName.trim()) nextErrors.authorName = 'Nama wajib diisi.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(commentForm.authorEmail.trim())) {
      nextErrors.authorEmail = 'Alamat email tidak valid.';
    }
    if (commentForm.body.trim().length < 3) {
      nextErrors.body = 'Isi komentar minimal 3 karakter.';
    }
    setCommentErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    setSubmittingComment(true);
    try {
      await service.submitComment({
        articleId: article.id,
        articleSlug: article.slug,
        authorName: commentForm.authorName.trim(),
        authorEmail: commentForm.authorEmail.trim(),
        body: commentForm.body.trim(),
      });
      setCommentForm((current) => ({ ...current, body: '' }));
      toast('Terima kasih! Komentar Anda menunggu moderasi sebelum tampil di halaman ini.');
    } catch (error) {
      toast(error.message || 'Gagal mengirim komentar.', 'error');
    } finally {
      setSubmittingComment(false);
    }
  };

  const articleUrl = typeof window !== 'undefined' ? window.location.href : '';
  const shareText = `${article.title} — ${articleUrl}`;
  const waShareHref = `https://wa.me/?text=${encodeURIComponent(shareText)}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(articleUrl);
      toast('Tautan artikel berhasil disalin.');
    } catch {
      toast('Tautan tidak dapat disalin otomatis. Silakan salin dari bilah alamat.', 'error');
    }
  };

  return (
    <div className="article-page">
      <article>
        <header className="article-hero">
          <div className="container article-hero__inner">
            <Breadcrumbs
              items={[
                { label: 'Beranda', to: '/' },
                { label: 'Jurnal', to: '/jurnal' },
                { label: article.category, to: '/jurnal' },
              ]}
            />
            <span className="pill pill--accent">{article.category}</span>
            <h1>{article.title}</h1>
            <p className="article-hero__excerpt">{article.excerpt}</p>
            <div className="article-hero__meta">
              <Avatar name={article.author} tone="sun" />
              <div>
                <strong>{article.author}</strong>
                <span>
                  {formatDate(article.date)} ·{' '}
                  <Clock size={13} aria-hidden="true" style={{ verticalAlign: '-2px' }} />{' '}
                  {article.readTime}
                </span>
              </div>
            </div>
          </div>
        </header>

        <div className="container article-cover">
          <img src={assetUrl(article.image)} alt={article.title} />
        </div>

        <div className="section article-content">
          <div className="container article-layout">
            <div>
              <div className="article-body article-body--detail">
                {paragraphs(article.content).map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </div>

              <div className="article-tags">
                <span>Topik</span>
                <span className="pill pill--light">{article.category}</span>
                <span className="pill pill--light">Air Hangat</span>
                <span className="pill pill--light">Air Hangat Indonesia</span>
              </div>

              <div className="article-back">
                <Link to="/jurnal" className="text-link">
                  <ArrowLeft size={15} aria-hidden="true" />
                  Kembali ke Jurnal
                </Link>
              </div>
            </div>

            <aside className="article-aside">
              <div className="aside-card">
                <h3>
                  <Share2 size={17} aria-hidden="true" />
                  Bagikan artikel
                </h3>
                <p>Bantu orang lain menemukan wawasan ini.</p>
                <button type="button" className="share-btn" onClick={handleCopy}>
                  <Link2 size={16} aria-hidden="true" />
                  Salin tautan
                </button>
                <a
                  className="share-btn share-btn--wa"
                  href={waShareHref}
                  target="_blank"
                  rel="noreferrer noopener"
                >
                  <WhatsAppIcon size={16} />
                  Bagikan via WhatsApp
                </a>
              </div>

              <div className="aside-card aside-card--accent">
                <span className="aside-card__eyebrow">Butuh solusi?</span>
                <h3>Konsultasi gratis dengan tim AHI</h3>
                <p>Kami bantu memilih water heater yang tepat untuk rumah atau proyek Anda.</p>
                <Button
                  href={waLink(
                    settings.whatsapp,
                    `Halo Admin Air Hangat Indonesia, saya membaca artikel "${article.title}" dan ingin berkonsultasi. Terima kasih.`,
                  )}
                  variant="primary"
                  size="sm"
                  icon={WhatsAppIcon}
                  className="btn--block"
                >
                  Chat konsultan
                </Button>
              </div>
            </aside>
          </div>
        </div>
      </article>

      <section className="section article-comments" aria-labelledby="article-comments-title">
        <div className="container article-comments__inner">
          <SectionHeading
            eyebrow="Diskusi pembaca"
            title={`Komentar (${approvedComments.length})`}
            accent="Mari berdiskusi."
            description="Komentar yang Anda kirim akan ditinjau moderator sebelum tampil, agar diskusi tetap sehat dan bermanfaat."
          />

          {approvedComments.length ? (
            <ul className="article-comments__list">
              {approvedComments.map((comment) => (
                <li key={comment.id} className="article-comment">
                  <Avatar name={comment.authorName} tone="aqua" />
                  <div>
                    <div className="article-comment__top">
                      <strong>{comment.authorName}</strong>
                      <time dateTime={comment.createdAt}>{formatRelative(comment.createdAt)}</time>
                    </div>
                    <p>{comment.body}</p>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="article-comments__empty">
              <MessageSquare size={17} aria-hidden="true" />
              Belum ada komentar yang disetujui untuk artikel ini. Jadilah yang pertama berkontribusi.
            </p>
          )}

          <form className="article-comment-form" onSubmit={handleCommentSubmit} noValidate>
            <h3>
              <MessageSquare size={18} aria-hidden="true" />
              Tulis komentar Anda
            </h3>
            <div className="article-comment-form__grid">
              <div className={`form-field ${commentErrors.authorName ? 'has-error' : ''}`}>
                <label htmlFor="comment-name">Nama *</label>
                <input
                  id="comment-name"
                  type="text"
                  value={commentForm.authorName}
                  onChange={setCommentField('authorName')}
                  placeholder="Nama Anda"
                />
                {commentErrors.authorName ? (
                  <span className="form-field__error">{commentErrors.authorName}</span>
                ) : null}
              </div>
              <div className={`form-field ${commentErrors.authorEmail ? 'has-error' : ''}`}>
                <label htmlFor="comment-email">Email *</label>
                <input
                  id="comment-email"
                  type="email"
                  value={commentForm.authorEmail}
                  onChange={setCommentField('authorEmail')}
                  placeholder="nama@email.com"
                />
                {commentErrors.authorEmail ? (
                  <span className="form-field__error">{commentErrors.authorEmail}</span>
                ) : null}
              </div>
            </div>
            <div className={`form-field ${commentErrors.body ? 'has-error' : ''}`}>
              <label htmlFor="comment-body">Komentar *</label>
              <textarea
                id="comment-body"
                rows="4"
                value={commentForm.body}
                onChange={setCommentField('body')}
                placeholder="Bagikan pertanyaan atau pengalaman Anda tentang topik ini…"
              />
              {commentErrors.body ? (
                <span className="form-field__error">{commentErrors.body}</span>
              ) : null}
            </div>
            <button type="submit" className="btn btn--primary btn--md" disabled={submittingComment}>
              <Send size={16} aria-hidden="true" />
              {submittingComment ? 'Mengirim…' : 'Kirim komentar'}
            </button>
          </form>
        </div>
      </section>

      {relatedArticles.length ? (
        <section className="section article-related">
          <div className="container">
            <SectionHeading
              eyebrow="Baca selanjutnya"
              title="Artikel lain yang"
              accent="mungkin Anda suka."
            />
            <div className="journal-grid">
              {relatedArticles.map((item) => (
                <div key={item.id} data-reveal>
                  <ArticleCard article={item} />
                </div>
              ))}
            </div>
          </div>
        </section>
      ) : null}
    </div>
  );
}
