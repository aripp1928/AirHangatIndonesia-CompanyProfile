import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  BadgePercent,
  RotateCcw,
  Search,
  SearchX,
  SlidersHorizontal,
  Star,
  TrendingUp,
  X,
} from 'lucide-react';
import PageHero from '../../components/public/PageHero.jsx';
import ProductCard from '../../components/ui/ProductCard.jsx';
import EmptyState from '../../components/ui/EmptyState.jsx';
import Button from '../../components/ui/Button.jsx';
import WhatsAppIcon from '../../components/brand/WhatsAppIcon.jsx';
import CtaBanner from '../../components/public/CtaBanner.jsx';
import { useContent } from '../../hooks/useContent.js';
import { usePageSeo } from '../../hooks/usePageSeo.js';
import { waLink } from '../../utils/format.js';
import { isContentVisible } from '../../../domain/content.js';
import {
  getNumericPrice,
  getProductDiscount,
  getProductRating,
  getProductSold,
  getProductStock,
  matchesSearchText,
  scoreProduct,
  tokenize,
} from '../../utils/productSearch.js';

const SORT_OPTIONS = [
  { value: 'rekomendasi', label: 'Rekomendasi' },
  { value: 'terlaris', label: 'Terlaris' },
  { value: 'price-asc', label: 'Harga Termurah' },
  { value: 'price-desc', label: 'Harga Termahal' },
  { value: 'newest', label: 'Terbaru' },
  { value: 'rating', label: 'Rating Tertinggi' },
];

const PRICE_PRESETS = [
  { label: 'Di bawah Rp2 jt', min: '', max: '2000000' },
  { label: 'Rp2–5 jt', min: '2000000', max: '5000000' },
  { label: 'Rp5–15 jt', min: '5000000', max: '15000000' },
  { label: 'Rp15–50 jt', min: '15000000', max: '50000000' },
  { label: 'Di atas Rp50 jt', min: '50000000', max: '' },
];

const RATING_OPTIONS = [
  { value: 'all', label: 'Semua rating' },
  { value: '4', label: '4.0 ke atas' },
  { value: '4.5', label: '4.5 ke atas' },
  { value: '4.8', label: '4.8 ke atas' },
];

const DISCOUNT_OPTIONS = [
  { value: 'all', label: 'Semua' },
  { value: 'disc', label: 'Ada diskon' },
  { value: 'disc10', label: 'Diskon ≥10%' },
  { value: 'disc25', label: 'Diskon ≥25%' },
];

const STOCK_OPTIONS = [
  { value: 'all', label: 'Semua stok' },
  { value: 'available', label: 'Tersedia' },
  { value: 'preorder', label: 'Pre-Order' },
];

const digitsOnly = (value) => String(value).replace(/[^\d]/g, '');
const formatRupiah = (value) => `Rp${new Intl.NumberFormat('id-ID').format(Number(value))}`;

export default function ProductsPage() {
  const { state } = useContent();
  const { products, categories, settings } = state;
  usePageSeo({
    title: 'Katalog Produk',
    description:
      'Jelajahi katalog water heater listrik, gas, solar, heat pump, filter air, dan panel surya resmi Air Hangat Indonesia. Bandingkan harga, spesifikasi, dan ketersediaan.',
    path: '/produk',
    jsonLd: [
      {
        '@type': 'CollectionPage',
        name: 'Katalog Produk Air Hangat Indonesia',
        url: `${settings?.seo?.siteUrl || ''}/produk`,
      },
    ],
  });
  const [searchParams, setSearchParams] = useSearchParams();
  const activeCategory = searchParams.get('kategori') || 'all';

  const [query, setQuery] = useState('');
  const [brand, setBrand] = useState('all');
  const [sort, setSort] = useState('rekomendasi');
  const [priceMin, setPriceMin] = useState('');
  const [priceMax, setPriceMax] = useState('');
  const [ratingFilter, setRatingFilter] = useState('all');
  const [discountFilter, setDiscountFilter] = useState('all');
  const [stockFilter, setStockFilter] = useState('all');
  const [suggestionOpen, setSuggestionOpen] = useState(false);
  const [activeSuggestion, setActiveSuggestion] = useState(-1);
  const [filterOpen, setFilterOpen] = useState(false);
  const filterTriggerRef = useRef(null);

  useEffect(() => {
    if (!filterOpen) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setFilterOpen(false);
        filterTriggerRef.current?.focus();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [filterOpen]);

  const published = products.filter((product) => isContentVisible(product));
  const categoryBySlug = Object.fromEntries(categories.map((category) => [category.slug, category]));
  const usedCategories = categories.filter((category) =>
    published.some((product) => product.categorySlug === category.slug),
  );
  const brands = Array.from(new Set(published.map((product) => product.brand))).sort();

  const queryTokens = tokenize(query);
  const minPrice = priceMin ? Number(priceMin) : 0;
  const maxPrice = priceMax ? Number(priceMax) : Number.POSITIVE_INFINITY;
  const effectiveMin = Math.min(minPrice, maxPrice === Number.POSITIVE_INFINITY ? minPrice : maxPrice);
  const effectiveMax = Math.max(minPrice, maxPrice);
  const ratingThreshold = ratingFilter === 'all' ? 0 : Number(ratingFilter);
  const discountThreshold = { all: 0, disc: 1, disc10: 10, disc25: 25 }[discountFilter] ?? 0;

  const scored = published
    .map((product) => ({
      product,
      score: queryTokens.length ? scoreProduct(product, queryTokens) : 0,
    }))
    .filter((entry) => entry.score >= 0);

  const filteredScored = scored.filter(({ product }) => {
    const matchesCategory = activeCategory === 'all' || product.categorySlug === activeCategory;
    const matchesBrand = brand === 'all' || product.brand === brand;
    const price = getNumericPrice(product.price);
    const matchesPrice =
      (!priceMin && !priceMax) ||
      (price > 0 && price >= effectiveMin && price <= effectiveMax);
    const matchesRating = getProductRating(product) >= ratingThreshold;
    const matchesDiscount = getProductDiscount(product) >= discountThreshold;
    const matchesStock = stockFilter === 'all' || getProductStock(product) === stockFilter;
    return matchesCategory && matchesBrand && matchesPrice && matchesRating && matchesDiscount && matchesStock;
  });

  const filtered = [...filteredScored]
    .sort((a, b) => {
      const pa = a.product;
      const pb = b.product;
      if (sort === 'price-asc') {
        return (getNumericPrice(pa.price) || Number.MAX_SAFE_INTEGER) - (getNumericPrice(pb.price) || Number.MAX_SAFE_INTEGER);
      }
      if (sort === 'price-desc') return getNumericPrice(pb.price) - getNumericPrice(pa.price);
      if (sort === 'terlaris') {
        return getProductSold(pb) - getProductSold(pa) || getProductRating(pb) - getProductRating(pa);
      }
      if (sort === 'rating') {
        return getProductRating(pb) - getProductRating(pa) || getProductSold(pb) - getProductSold(pa);
      }
      if (sort === 'newest') {
        return (
          Number(Boolean(pb.isNew)) - Number(Boolean(pa.isNew)) ||
          getProductSold(pb) - getProductSold(pa)
        );
      }
      // Rekomendasi: search relevance first, then featured, rating, and sales.
      return (
        b.score - a.score ||
        Number(Boolean(pb.featured)) - Number(Boolean(pa.featured)) ||
        getProductRating(pb) - getProductRating(pa) ||
        getProductSold(pb) - getProductSold(pa)
      );
    })
    .map((entry) => entry.product);

  const currentCategory = categoryBySlug[activeCategory];
  const hasPriceFilter = Boolean(priceMin || priceMax);
  const hasAdvancedFilter =
    hasPriceFilter || ratingFilter !== 'all' || discountFilter !== 'all' || stockFilter !== 'all';
  const activeFilterCount =
    Number(hasPriceFilter) +
    Number(ratingFilter !== 'all') +
    Number(discountFilter !== 'all') +
    Number(stockFilter !== 'all');
  const hasFilter =
    hasAdvancedFilter ||
    activeCategory !== 'all' ||
    brand !== 'all' ||
    Boolean(query.trim()) ||
    sort !== 'rekomendasi';

  const appliedTags = [];
  if (hasPriceFilter) {
    const priceLabel =
      priceMin && priceMax
        ? `${formatRupiah(priceMin)} – ${formatRupiah(priceMax)}`
        : priceMin
          ? `Mulai ${formatRupiah(priceMin)}`
          : `Maks. ${formatRupiah(priceMax)}`;
    appliedTags.push({
      key: 'price',
      label: priceLabel,
      onRemove: () => {
        setPriceMin('');
        setPriceMax('');
      },
    });
  }
  if (ratingFilter !== 'all') {
    appliedTags.push({
      key: 'rating',
      label: `Rating ${ratingFilter} ke atas`,
      onRemove: () => setRatingFilter('all'),
    });
  }
  if (discountFilter !== 'all') {
    appliedTags.push({
      key: 'discount',
      label: DISCOUNT_OPTIONS.find((option) => option.value === discountFilter)?.label ?? 'Diskon',
      onRemove: () => setDiscountFilter('all'),
    });
  }
  if (stockFilter !== 'all') {
    appliedTags.push({
      key: 'stock',
      label: STOCK_OPTIONS.find((option) => option.value === stockFilter)?.label ?? 'Stok',
      onRemove: () => setStockFilter('all'),
    });
  }

  const closeFilterPopover = () => {
    setFilterOpen(false);
    filterTriggerRef.current?.focus();
  };

  const resetAdvancedFilters = () => {
    setPriceMin('');
    setPriceMax('');
    setRatingFilter('all');
    setDiscountFilter('all');
    setStockFilter('all');
  };

  const helpHref = waLink(
    settings.whatsapp,
    'Halo Admin Air Hangat Indonesia, saya sedang memilih water heater dan ingin mendapat rekomendasi. Boleh dibantu?',
  );

  const setCategory = (slug) => {
    const next = new URLSearchParams(searchParams);
    if (slug === 'all') next.delete('kategori');
    else next.set('kategori', slug);
    setSearchParams(next, { replace: true });
  };

  const resetFilters = () => {
    setQuery('');
    setBrand('all');
    setSort('rekomendasi');
    setPriceMin('');
    setPriceMax('');
    setRatingFilter('all');
    setDiscountFilter('all');
    setStockFilter('all');
    setSuggestionOpen(false);
    setActiveSuggestion(-1);
    setFilterOpen(false);
    setSearchParams({}, { replace: true });
  };

  // ── Autocomplete suggestions ──────────────────────────────────────
  const popularSuggestions = [
    ...usedCategories.slice(0, 4).map((category) => ({
      key: `cat-${category.slug}`,
      type: 'category',
      slug: category.slug,
      label: category.name,
      sub: 'Kategori',
    })),
    ...published
      .filter((product) => product.featured)
      .slice(0, 4)
      .map((product) => ({
        key: `pop-${product.id}`,
        type: 'product',
        label: product.name,
        sub: `${product.brand} • ${product.category}`,
      })),
  ];

  const querySuggestions = queryTokens.length
    ? [
        ...brands
          .filter((item) => matchesSearchText(item, queryTokens))
          .map((item) => ({
            key: `brand-${item}`,
            type: 'brand',
            label: item,
            sub: 'Merek',
          })),
        ...usedCategories
          .filter((category) => matchesSearchText(category.name, queryTokens))
          .map((category) => ({
            key: `cat-${category.slug}`,
            type: 'category',
            slug: category.slug,
            label: category.name,
            sub: 'Kategori',
          })),
        ...[...scored]
          .sort((a, b) => b.score - a.score || getProductSold(b.product) - getProductSold(a.product))
          .slice(0, 6)
          .map(({ product }) => ({
            key: `prod-${product.id}`,
            type: 'product',
            label: product.name,
            sub: `${product.brand} • ${product.category}${product.price ? ` • ${product.price}` : ''}`,
          })),
      ]
    : [];

  const suggestions = queryTokens.length ? querySuggestions : popularSuggestions;
  const showSuggestions = suggestionOpen && suggestions.length > 0;

  const selectSuggestion = (item) => {
    if (!item) return;
    if (item.type === 'category') {
      setCategory(item.slug);
      setQuery('');
    } else if (item.type === 'brand') {
      setBrand(item.label);
      setQuery('');
    } else {
      setQuery(item.label);
    }
    setSuggestionOpen(false);
    setActiveSuggestion(-1);
  };

  const handleSearchKeyDown = (event) => {
    if (!showSuggestions) return;
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setActiveSuggestion((current) => (current + 1) % suggestions.length);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActiveSuggestion((current) =>
        current <= 0 ? suggestions.length - 1 : current - 1,
      );
    } else if (event.key === 'Enter' && activeSuggestion >= 0) {
      event.preventDefault();
      selectSuggestion(suggestions[activeSuggestion]);
    } else if (event.key === 'Escape') {
      setSuggestionOpen(false);
      setActiveSuggestion(-1);
    }
  };

  const presetIsActive = (preset) => priceMin === preset.min && priceMax === preset.max;

  return (
    <div className="products-page">
      <PageHero
        eyebrow="Katalog produk"
        title="Temukan pemanas air yang"
        accent="tepat untuk Anda."
        description="Bandingkan pilihan water heater, filter air, dan panel surya dari merek-merek terpercaya. Semua produk bergaransi resmi dan siap dipasang oleh teknisi ahli kami."
        breadcrumbs={[{ label: 'Beranda', to: '/' }, { label: 'Produk' }]}
        aside={
          <div className="hero-help-card">
            <span className="hero-help-card__icon">
              <SlidersHorizontal size={22} aria-hidden="true" />
            </span>
            <div>
              <strong>Bingung memilih?</strong>
              <p>Ceritakan kebutuhan Anda, kami bantu rekomendasikan tipe yang paling sesuai.</p>
            </div>
            <Button href={helpHref} variant="primary" size="sm" icon={WhatsAppIcon}>
              Tanya ahli kami
            </Button>
          </div>
        }
      />

      <section className="section catalog">
        <div className="container">
          <div className="catalog-toolbar">
            <div
              className="catalog-search-wrap"
              onBlur={(event) => {
                if (!event.currentTarget.contains(event.relatedTarget)) {
                  setSuggestionOpen(false);
                  setActiveSuggestion(-1);
                }
              }}
            >
              <div className="search-field">
                <Search size={19} aria-hidden="true" />
                <label className="sr-only" htmlFor="catalog-search">
                  Cari produk
                </label>
                <input
                  id="catalog-search"
                  type="search"
                  role="combobox"
                  aria-expanded={showSuggestions}
                  aria-controls="catalog-suggestions"
                  aria-activedescendant={
                    activeSuggestion >= 0 ? `catalog-suggestion-${activeSuggestion}` : undefined
                  }
                  value={query}
                  onChange={(event) => {
                    setQuery(event.target.value);
                    setSuggestionOpen(true);
                    setActiveSuggestion(-1);
                  }}
                  onFocus={() => {
                    setSuggestionOpen(true);
                    setFilterOpen(false);
                  }}
                  onKeyDown={handleSearchKeyDown}
                  placeholder="Cari produk, merek, atau kategori…"
                  autoComplete="off"
                />
                {query ? (
                  <button
                    type="button"
                    className="search-field__clear"
                    onClick={() => {
                      setQuery('');
                      setActiveSuggestion(-1);
                    }}
                    aria-label="Hapus pencarian"
                  >
                    <X size={16} />
                  </button>
                ) : null}
              </div>

              {showSuggestions ? (
                <ul className="search-suggestions" id="catalog-suggestions" role="listbox" aria-label="Saran pencarian">
                  <li className="search-suggestions__head">
                    {queryTokens.length ? (
                      <>
                        <TrendingUp size={14} aria-hidden="true" />
                        Saran untuk “{query.trim()}”
                      </>
                    ) : (
                      <>
                        <TrendingUp size={14} aria-hidden="true" />
                        Pencarian populer
                      </>
                    )}
                  </li>
                  {suggestions.map((item, index) => (
                    <li key={item.key}>
                      <button
                        type="button"
                        id={`catalog-suggestion-${index}`}
                        role="option"
                        aria-selected={index === activeSuggestion}
                        className={`search-suggestion ${index === activeSuggestion ? 'is-active' : ''}`}
                        onMouseDown={(event) => {
                          event.preventDefault();
                          selectSuggestion(item);
                        }}
                        onMouseEnter={() => setActiveSuggestion(index)}
                      >
                        <Search size={15} aria-hidden="true" />
                        <span className="search-suggestion__label">{item.label}</span>
                        <span className="search-suggestion__sub">{item.sub}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>

            <div className="catalog-toolbar__selects">
              <label className="select-field">
                <span className="sr-only">Filter merek</span>
                <select value={brand} onChange={(event) => setBrand(event.target.value)}>
                  <option value="all">Semua merek</option>
                  {brands.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </label>
              <label className="select-field">
                <span className="sr-only">Urutkan produk</span>
                <select value={sort} onChange={(event) => setSort(event.target.value)} aria-label="Urutkan produk">
                  {SORT_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </label>
              <button
                ref={filterTriggerRef}
                type="button"
                className={`catalog-filter-btn ${filterOpen ? 'is-open' : ''} ${hasAdvancedFilter ? 'is-active' : ''}`}
                aria-haspopup="dialog"
                aria-expanded={filterOpen}
                aria-controls="catalog-filter-popover"
                onClick={() => {
                  setFilterOpen((open) => !open);
                  setSuggestionOpen(false);
                  setActiveSuggestion(-1);
                }}
              >
                <SlidersHorizontal size={16} aria-hidden="true" />
                <span>Filter</span>
                {activeFilterCount > 0 ? (
                  <span className="catalog-filter-btn__count" aria-label={`${activeFilterCount} filter aktif`}>
                    {activeFilterCount}
                  </span>
                ) : null}
              </button>
            </div>

            {filterOpen ? (
              <>
                <button
                  type="button"
                  className="catalog-filter-backdrop"
                  aria-label="Tutup filter"
                  tabIndex={-1}
                  onClick={() => setFilterOpen(false)}
                />
                <div
                  id="catalog-filter-popover"
                  className="catalog-filter-popover"
                  role="dialog"
                  aria-label="Filter produk"
                >
                  <div className="catalog-filter-popover__head">
                    <div>
                      <strong>Filter produk</strong>
                      <span>
                        {filtered.length} dari {scored.length} produk sesuai pilihan Anda
                      </span>
                    </div>
                    <button
                      type="button"
                      className="catalog-filter-popover__close"
                      onClick={closeFilterPopover}
                      aria-label="Tutup filter"
                    >
                      <X size={17} aria-hidden="true" />
                    </button>
                  </div>

                  <div className="catalog-filter-popover__body">
                    <div className="catalog-filter-popover__section">
                      <span className="catalog-filters__label">Rentang harga</span>
                      <div className="catalog-price-range">
                        <label className="catalog-price-input">
                          <span>Rp</span>
                          <input
                            type="text"
                            inputMode="numeric"
                            value={priceMin}
                            onChange={(event) => setPriceMin(digitsOnly(event.target.value))}
                            placeholder="Min."
                            aria-label="Harga minimum"
                          />
                        </label>
                        <span className="catalog-price-range__sep" aria-hidden="true">
                          —
                        </span>
                        <label className="catalog-price-input">
                          <span>Rp</span>
                          <input
                            type="text"
                            inputMode="numeric"
                            value={priceMax}
                            onChange={(event) => setPriceMax(digitsOnly(event.target.value))}
                            placeholder="Maks."
                            aria-label="Harga maksimum"
                          />
                        </label>
                      </div>
                      <div className="catalog-filters__chips">
                        {PRICE_PRESETS.map((preset) => (
                          <button
                            key={preset.label}
                            type="button"
                            className={`filter-chip filter-chip--sm ${presetIsActive(preset) ? 'is-active' : ''}`}
                            onClick={() => {
                              setPriceMin(preset.min);
                              setPriceMax(preset.max);
                            }}
                          >
                            {preset.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="catalog-filter-popover__grid">
                      <div className="catalog-filter-popover__section">
                        <span className="catalog-filters__label">
                          <Star size={14} aria-hidden="true" />
                          Rating
                        </span>
                        <div className="catalog-filters__chips" role="group" aria-label="Filter rating">
                          {RATING_OPTIONS.map((option) => (
                            <button
                              key={option.value}
                              type="button"
                              className={`filter-chip filter-chip--sm ${ratingFilter === option.value ? 'is-active' : ''}`}
                              onClick={() => setRatingFilter(option.value)}
                            >
                              {option.value !== 'all' ? <Star size={13} aria-hidden="true" /> : null}
                              {option.value === 'all' ? 'Semua' : `${option.value} ke atas`}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="catalog-filter-popover__section">
                        <span className="catalog-filters__label">
                          <BadgePercent size={15} aria-hidden="true" />
                          Diskon
                        </span>
                        <div className="catalog-filters__chips" role="group" aria-label="Filter diskon">
                          {DISCOUNT_OPTIONS.map((option) => (
                            <button
                              key={option.value}
                              type="button"
                              className={`filter-chip filter-chip--sm ${discountFilter === option.value ? 'is-active' : ''}`}
                              onClick={() => setDiscountFilter(option.value)}
                            >
                              {option.label}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="catalog-filter-popover__section">
                        <span className="catalog-filters__label">Ketersediaan stok</span>
                        <div className="catalog-filters__chips" role="group" aria-label="Filter stok">
                          {STOCK_OPTIONS.map((option) => (
                            <button
                              key={option.value}
                              type="button"
                              className={`filter-chip filter-chip--sm ${stockFilter === option.value ? 'is-active' : ''}`}
                              onClick={() => setStockFilter(option.value)}
                            >
                              {option.label}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="catalog-filter-popover__foot">
                    <button
                      type="button"
                      className="catalog-filter-popover__reset"
                      onClick={resetAdvancedFilters}
                      disabled={!hasAdvancedFilter}
                    >
                      <RotateCcw size={14} aria-hidden="true" />
                      Atur ulang
                    </button>
                    <button type="button" className="catalog-filter-popover__apply" onClick={closeFilterPopover}>
                      Lihat {filtered.length} produk
                    </button>
                  </div>
                </div>
              </>
            ) : null}
          </div>

          <div className="filter-chips" role="group" aria-label="Filter kategori produk">
            <button
              type="button"
              className={`filter-chip ${activeCategory === 'all' ? 'is-active' : ''}`}
              onClick={() => setCategory('all')}
            >
              Semua produk
              <span>{published.length}</span>
            </button>
            {usedCategories.map((category) => {
              const count = published.filter((product) => product.categorySlug === category.slug).length;
              return (
                <button
                  key={category.id}
                  type="button"
                  className={`filter-chip ${activeCategory === category.slug ? 'is-active' : ''}`}
                  onClick={() => setCategory(category.slug)}
                >
                  {category.name}
                  <span>{count}</span>
                </button>
              );
            })}
          </div>

          {appliedTags.length ? (
            <div className="catalog-applied" aria-label="Filter aktif">
              <span className="catalog-applied__label">Filter aktif</span>
              {appliedTags.map((tag) => (
                <button
                  key={tag.key}
                  type="button"
                  className="applied-chip"
                  onClick={tag.onRemove}
                  aria-label={`Hapus filter ${tag.label}`}
                >
                  {tag.label}
                  <X size={13} aria-hidden="true" />
                </button>
              ))}
            </div>
          ) : null}

          <div className="catalog-summary">
            <p>
              Menampilkan <strong>{filtered.length}</strong> produk
              {currentCategory ? (
                <>
                  {' '}
                  dalam <strong>{currentCategory.name}</strong>
                </>
              ) : null}
              {query.trim() ? (
                <>
                  {' '}
                  untuk <strong>“{query.trim()}”</strong>
                </>
              ) : null}
            </p>
            {hasFilter ? (
              <button type="button" className="catalog-reset" onClick={resetFilters}>
                <RotateCcw size={14} aria-hidden="true" />
                Reset filter
              </button>
            ) : null}
          </div>

          {filtered.length ? (
            <div className="product-grid product-grid--catalog">
              {filtered.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            <EmptyState
              icon={SearchX}
              title="Produk tidak ditemukan"
              description="Coba gunakan kata kunci lain, perbaiki ejaan, atau longgarkan filter yang dipilih. Tim kami juga siap membantu mencarikan produk yang sesuai."
              action={
                <div className="empty-state__actions">
                  <Button variant="dark" icon={RotateCcw} onClick={resetFilters}>
                    Reset filter
                  </Button>
                  <Button href={helpHref} variant="outline-dark" icon={WhatsAppIcon}>
                    Tanya via WhatsApp
                  </Button>
                </div>
              }
            />
          )}
        </div>
      </section>

      <CtaBanner
        title="Butuh rekomendasi yang"
        accent="lebih personal?"
        description="Kirimkan denah atau kebutuhan air hangat Anda. Kami bantu menentukan tipe, kapasitas, dan estimasi biaya pemasangan tanpa biaya konsultasi."
      />
    </div>
  );
}
