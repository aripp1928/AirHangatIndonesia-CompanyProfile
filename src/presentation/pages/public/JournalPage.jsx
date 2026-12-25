import { assetUrl } from '../../utils/assetUrl.js';
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Clock, Search, SearchX, X } from 'lucide-react';
import PageHero from '../../components/public/PageHero.jsx';
import ArticleCard from '../../components/ui/ArticleCard.jsx';
import Avatar from '../../components/ui/Avatar.jsx';
import Button from '../../components/ui/Button.jsx';
import EmptyState from '../../components/ui/EmptyState.jsx';
import CtaBanner from '../../components/public/CtaBanner.jsx';
import { useContent } from '../../hooks/useContent.js';
import { usePageSeo } from '../../hooks/usePageSeo.js';
import { formatDate } from '../../utils/format.js';
import { isContentVisible } from '../../../domain/content.js';

export default function JournalPage() {
  const { state } = useContent();
  usePageSeo({
    title: 'Jurnal',
    description: 'Artikel, panduan, dan tips hemat energi seputar water heater, filter air, panel surya, dan perawatan instalasi dari tim Air Hangat Indonesia.',
    path: '/jurnal',
    jsonLd: [{ '@type': 'Blog', name: 'Jurnal Air Hangat Indonesia' }],
  });
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('all');

  const published = useMemo(
    () =>
      state.articles
        .filter((article) => isContentVisible(article))
        .slice()
        .sort((a, b) => String(b.date).localeCompare(String(a.date))),
    [state.articles],
  );

  const categories = useMemo(
    () => Array.from(new Set(published.map((article) => article.category))),
    [published],
  );

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return published.filter((article) => {
      const matchesCategory = category === 'all' || article.category === category;
      const haystack = `${article.title} ${article.excerpt} ${article.category} ${article.author}`.toLowerCase();
      return matchesCategory && (!needle || haystack.includes(needle));
    });
  }, [published, query, category]);

  const [featured, ...rest] = filtered;
  const hasFilter = category !== 'all' || Boolean(query.trim());

  const resetFilters = () => {
    setCategory('all');
    setQuery('');
  };

  return (
    <div className="journal-page">
      <PageHero
        eyebrow="Jurnal Air Hangat"
        title="Catatan, panduan, dan kabar"
        accent="dari tim kami."
        description="Temukan tips praktis menghemat energi, panduan memilih water heater, studi kasus proyek, serta cerita di balik layanan Air Hangat Indonesia."
        breadcrumbs={[{ label: 'Beranda', to: '/' }, { label: 'Jurnal' }]}
        aside={
          <div className="hero-help-card">
            <span className="hero-help-card__icon">
              <Clock size={22} aria-hidden="true" />
            </span>
            <div>
              <strong>Bacaan 3–6 menit</strong>
              <p>Artikel kami tulis untuk langsung bisa Anda praktikkan di rumah atau proyek.</p>
            </div>
          </div>
        }
      />

      <section className="section journal-archive">
        <div className="container">
          <div className="journal-toolbar">
            <div className="search-field">
              <Search size={19} aria-hidden="true" />
              <label className="sr-only" htmlFor="journal-search">
                Cari artikel
              </label>
              <input
                id="journal-search"
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Cari artikel, topik, atau kata kunci…"
              />
              {query ? (
                <button
                  type="button"
                  className="search-field__clear"
                  onClick={() => setQuery('')}
                  aria-label="Hapus pencarian"
                >
                  <X size={16} />
                </button>
              ) : null}
            </div>
            <div className="filter-chips filter-chips--inline" role="group" aria-label="Kategori artikel">
              <button
                type="button"
                className={`filter-chip ${category === 'all' ? 'is-active' : ''}`}
                onClick={() => setCategory('all')}
              >
                Semua
              </button>
              {categories.map((item) => (
                <button
                  key={item}
                  type="button"
                  className={`filter-chip ${category === item ? 'is-active' : ''}`}
                  onClick={() => setCategory(item)}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>

          {featured ? (
            <>
              <article className="featured-article">
                <Link
                  to={`/jurnal/${featured.slug}`}
                  className="featured-article__media"
                  aria-label={featured.title}
                >
                  <img src={assetUrl(featured.image)} alt={featured.title} />
                  <span className="featured-article__label">Artikel unggulan</span>
                </Link>
                <div className="featured-article__body">
                  <div className="featured-article__meta">
                    <span className="pill pill--accent">{featured.category}</span>
                    <span>{formatDate(featured.date)}</span>
                    <span className="dot" aria-hidden="true" />
                    <span>{featured.readTime}</span>
                  </div>
                  <h2>
                    <Link to={`/jurnal/${featured.slug}`}>{featured.title}</Link>
                  </h2>
                  <p>{featured.excerpt}</p>
                  <div className="featured-article__foot">
                    <div className="featured-article__author">
                      <Avatar name={featured.author} tone="sun" />
                      <div>
                        <strong>{featured.author}</strong>
                        <span>Tim editorial AHI</span>
                      </div>
                    </div>
                    <Button to={`/jurnal/${featured.slug}`} variant="dark" arrow>
                      Baca artikel
                    </Button>
                  </div>
                </div>
              </article>

              <div className="journal-result-bar">
                <p>
                  Menampilkan <strong>{filtered.length}</strong> artikel
                  {category !== 'all' ? (
                    <>
                      {' '}
                      dalam kategori <strong>{category}</strong>
                    </>
                  ) : null}
                </p>
                {hasFilter ? (
                  <button type="button" className="catalog-reset" onClick={resetFilters}>
                    <X size={14} aria-hidden="true" />
                    Hapus filter
                  </button>
                ) : null}
              </div>

              {rest.length ? (
                <div className="journal-grid">
                  {rest.map((article) => (
                    <ArticleCard key={article.id} article={article} />
                  ))}
                </div>
              ) : null}
            </>
          ) : (
            <EmptyState
              icon={SearchX}
              title="Artikel tidak ditemukan"
              description="Belum ada artikel yang cocok dengan pencarian Anda. Coba kata kunci lain atau lihat semua topik."
              action={
                <Button variant="dark" onClick={resetFilters}>
                  Lihat semua artikel
                </Button>
              }
            />
          )}

          {featured ? (
            <div className="journal-all-link">
              <Link to="/jurnal" className="text-link" onClick={resetFilters}>
                Jelajahi seluruh arsip jurnal
                <ArrowRight size={15} aria-hidden="true" />
              </Link>
            </div>
          ) : null}
        </div>
      </section>

      <CtaBanner
        title="Punya topik yang ingin"
        accent="kami bahas?"
        description="Sampaikan pertanyaan atau topik seputar water heater, filter air, dan energi surya. Kami senang menjawabnya di jurnal atau langsung melalui tim kami."
      />
    </div>
  );
}
