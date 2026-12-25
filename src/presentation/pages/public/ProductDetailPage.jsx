import { assetUrl } from '../../utils/assetUrl.js';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  BadgeCheck,
  CheckCircle2,
  PhoneCall,
  ShieldCheck,
  Truck,
  Wrench,
} from 'lucide-react';
import Breadcrumbs from '../../components/ui/Breadcrumbs.jsx';
import Button from '../../components/ui/Button.jsx';
import ProductCard from '../../components/ui/ProductCard.jsx';
import SectionHeading from '../../components/ui/SectionHeading.jsx';
import RatingStars from '../../components/ui/RatingStars.jsx';
import WhatsAppIcon from '../../components/brand/WhatsAppIcon.jsx';
import CtaBanner from '../../components/public/CtaBanner.jsx';
import NotFoundPage from './NotFoundPage.jsx';
import { useContent } from '../../hooks/useContent.js';
import { usePageSeo, absoluteAssetUrl, resolveSiteUrl } from '../../hooks/usePageSeo.js';
import { paragraphs, productInquiryText, waLink } from '../../utils/format.js';
import {
  formatSold,
  getProductOldPrice,
  getProductRating,
  getProductSold,
} from '../../utils/productSearch.js';
import { isContentVisible } from '../../../domain/content.js';

const TONE_BY_CATEGORY = {
  'solar-water-heater': 'sun',
  'electric-water-heater': 'aqua',
  'gas-water-heater': 'sage',
  'heat-pump-water-heater': 'sky',
  'filter-air': 'stone',
  'panel-surya': 'clay',
  aksesoris: 'rose',
  'kompor-tanam': 'clay',
  'pengisap-asap': 'stone',
};

const INSTALL_EXAMPLES = {
  'solar-water-heater': [
    { src: '/images/about/install-solahart.webp', caption: 'Pemasangan solar water heater di atap rumah' },
    { src: '/images/about/install-solahart-2.webp', caption: 'Perakitan kolektor dan tangki oleh teknisi AHI' },
    { src: '/images/about/install-handal.webp', caption: 'Instalasi selesai di hunian pelanggan' },
  ],
  'gas-water-heater': [
    { src: '/images/catalog/install-examples/gas-1.webp', caption: 'Pemasangan gas water heater di kamar mandi rumah' },
    { src: '/images/catalog/install-examples/gas-2.webp', caption: 'Instalasi gas water heater oleh teknisi AHI' },
    { src: '/images/catalog/install-examples/electric-1.webp', caption: 'Detail sambungan pipa setelah pemasangan' },
  ],
  'electric-water-heater': [
    { src: '/images/catalog/install-examples/electric-1.webp', caption: 'Pemasangan electric water heater di rumah pelanggan' },
    { src: '/images/catalog/install-examples/atlantic-1.webp', caption: 'Unit terpasang rapi di kamar mandi' },
    { src: '/images/catalog/install-examples/atlantic-2.webp', caption: 'Dokumentasi instalasi oleh teknisi AHI' },
  ],
};

export default function ProductDetailPage() {
  const { slug } = useParams();
  const { state } = useContent();
  const product = state.products.find(
    (item) => item.slug === slug && isContentVisible(item),
  );

  const numericPrice = Number(String(product?.price ?? '').replace(/[^\d]/g, ''));
  const siteUrl = resolveSiteUrl(state.settings);
  const seoJsonLd = product
    ? [
        {
          '@type': 'Product',
          name: product.name,
          sku: product.id,
          brand: { '@type': 'Brand', name: product.brand || 'Air Hangat Indonesia' },
          category: product.category || undefined,
          description: product.excerpt || undefined,
          image: [absoluteAssetUrl(product.image, state.settings)].filter(Boolean),
          offers: {
            '@type': 'Offer',
            url: `${siteUrl}/produk/${product.slug}`,
            priceCurrency: 'IDR',
            price: Number.isFinite(numericPrice) && numericPrice > 0 ? String(numericPrice) : undefined,
            availability: 'https://schema.org/InStock',
            seller: { '@id': `${siteUrl}/#organization` },
          },
        },
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Beranda', item: `${siteUrl}/` },
            { '@type': 'ListItem', position: 2, name: 'Produk', item: `${siteUrl}/produk` },
            {
              '@type': 'ListItem',
              position: 3,
              name: product.category || 'Produk',
              item: `${siteUrl}/produk?kategori=${product.categorySlug}`,
            },
            { '@type': 'ListItem', position: 4, name: product.name },
          ],
        },
      ]
    : [];

  usePageSeo({
    title: product ? product.name : 'Produk tidak ditemukan',
    description: product?.excerpt ?? '',
    image: product?.image ?? '',
    type: product ? 'product' : 'website',
    path: product ? `/produk/${product.slug}` : undefined,
    noindex: !product,
    jsonLd: seoJsonLd,
  });

  if (!product) return <NotFoundPage />;

  const { settings } = state;
  const tone = TONE_BY_CATEGORY[product.categorySlug] ?? 'stone';
  const category = state.categories.find((item) => item.slug === product.categorySlug);
  const waHref = waLink(settings.whatsapp, productInquiryText(product));
  const related = state.products
    .filter(
      (item) =>
        isContentVisible(item) &&
        item.id !== product.id &&
        item.categorySlug === product.categorySlug,
    )
    .slice(0, 4);
  const fallbackRelated = state.products
    .filter((item) => isContentVisible(item) && item.id !== product.id)
    .slice(0, 4);
  const relatedProducts = related.length ? related : fallbackRelated;
  const quickSpecs = product.specs.slice(0, 4);
  const installExamples = INSTALL_EXAMPLES[product.categorySlug] ?? [];
  const oldPrice = getProductOldPrice(product);

  return (
    <div className="product-page">
      <section className="product-hero">
        <div className="container">
          <Breadcrumbs
            items={[
              { label: 'Beranda', to: '/' },
              { label: 'Produk', to: '/produk' },
              { label: product.category, to: `/produk?kategori=${product.categorySlug}` },
              { label: product.name },
            ]}
          />

          <div className="product-hero__grid">
            <div className={`product-gallery tone-${tone}`}>
              <span className="product-gallery__glow" aria-hidden="true" />
              {product.badge ? <span className="product-gallery__badge">{product.badge}</span> : null}
              <span className="product-gallery__verified">
                <BadgeCheck size={16} aria-hidden="true" />
                Produk original
              </span>
              <img src={assetUrl(product.image)} alt={product.name} />
              <span className="product-gallery__brand">{product.brand}</span>
            </div>

            <div className="product-info">
              <div className="product-info__chips">
                <Link to={`/produk?kategori=${product.categorySlug}`} className="pill pill--accent">
                  {product.category}
                </Link>
                <span className="pill pill--light">{product.brand}</span>
              </div>

              <h1>{product.name}</h1>

              <div className="product-info__rating">
                <RatingStars rating={getProductRating(product)} size={16} />
                <span>
                  {getProductRating(product).toFixed(1)} · Terjual {formatSold(getProductSold(product))}
                </span>
              </div>

              <div className="product-info__price">
                <strong>{product.price || 'Hubungi kami'}</strong>
                {oldPrice ? <del>{oldPrice}</del> : null}
                {oldPrice ? <span className="pill pill--success">Harga spesial</span> : null}
              </div>

              <p className="product-info__excerpt">{product.excerpt}</p>

              {quickSpecs.length ? (
                <dl className="quick-specs">
                  {quickSpecs.map((spec) => (
                    <div key={spec.label}>
                      <dt>{spec.label}</dt>
                      <dd>{spec.value}</dd>
                    </div>
                  ))}
                </dl>
              ) : null}

              <div className="product-info__actions">
                <Button href={waHref} variant="whatsapp" size="lg" icon={WhatsAppIcon}>
                  Beli via WhatsApp
                </Button>
                <Button to={`/kontak?produk=${encodeURIComponent(product.name)}`} variant="dark" size="lg">
                  Minta penawaran
                </Button>
              </div>

              <ul className="product-assurances">
                <li>
                  <ShieldCheck size={19} aria-hidden="true" />
                  <span>
                    <strong>Garansi resmi</strong>
                    Perlindungan merek & sparepart asli
                  </span>
                </li>
                <li>
                  <Truck size={19} aria-hidden="true" />
                  <span>
                    <strong>Pengiriman aman</strong>
                    Dikemas khusus & asuransi pengiriman
                  </span>
                </li>
                <li>
                  <Wrench size={19} aria-hidden="true" />
                  <span>
                    <strong>Instalasi tersedia</strong>
                    Teknisi ahli AHI di seluruh Indonesia
                  </span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      <section className="section product-details">
        <div className="container product-details__grid">
          <div className="product-details__main">
            <span className="eyebrow">
              <span className="eyebrow__line" aria-hidden="true" />
              Deskripsi produk
            </span>
            <h2>
              Dirancang untuk kenyamanan <em className="serif-accent">hari-hari Anda.</em>
            </h2>
            <div className="article-body">
              {paragraphs(product.description).map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>

            {product.features.length ? (
              <>
                <h3 className="product-details__subtitle">Keunggulan utama</h3>
                <div className="feature-grid">
                  {product.features.map((feature) => (
                    <div className="feature-item" key={feature.title}>
                      <span className="feature-item__icon">
                        <CheckCircle2 size={20} aria-hidden="true" />
                      </span>
                      <div>
                        <h4>{feature.title}</h4>
                        <p>{feature.body}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            ) : null}

            {installExamples.length ? (
              <>
                <h3 className="product-details__subtitle">Contoh pemasangan di rumah</h3>
                <p className="install-examples__intro">
                  Dokumentasi pekerjaan instalasi oleh teknisi AHI — setiap pemasangan diawali survei
                  lokasi dan diakhiri pengujian fungsi sebelum serah terima.
                </p>
                <div className="install-examples__grid">
                  {installExamples.map((example) => (
                    <figure className="install-example" key={example.src}>
                      <img src={assetUrl(example.src)} alt={example.caption} loading="lazy" />
                      <figcaption>{example.caption}</figcaption>
                    </figure>
                  ))}
                </div>
              </>
            ) : null}

            {category ? (
              <div className="product-category-note">
                <div>
                  <span className="eyebrow">
                    <span className="eyebrow__line" aria-hidden="true" />
                    Tentang kategori
                  </span>
                  <h3>{category.name}</h3>
                  <p>{category.description}</p>
                </div>
                <Button to={`/produk?kategori=${category.slug}`} variant="outline-dark" size="sm" arrow>
                  Lihat kategori
                </Button>
              </div>
            ) : null}
          </div>

          <aside className="product-details__aside">
            <div className="spec-card">
              <h3>Spesifikasi teknis</h3>
              <dl>
                {product.specs.map((spec) => (
                  <div key={spec.label}>
                    <dt>{spec.label}</dt>
                    <dd>{spec.value}</dd>
                  </div>
                ))}
                <div>
                  <dt>Merek</dt>
                  <dd>{product.brand}</dd>
                </div>
                <div>
                  <dt>Kategori</dt>
                  <dd>{product.category}</dd>
                </div>
              </dl>
            </div>

            <div className="product-help-card">
              <span className="product-help-card__icon">
                <PhoneCall size={22} aria-hidden="true" />
              </span>
              <h3>Butuh bantuan memilih?</h3>
              <p>Konsultan kami siap membantu menghitung kebutuhan dan estimasi biaya pemasangan.</p>
              <Button href={waHref} variant="dark" size="sm" icon={WhatsAppIcon} className="btn--block">
                Konsultasi produk ini
              </Button>
              <a href={`tel:${settings.phone.replace(/[^\d+]/g, '')}`} className="product-help-card__phone">
                {settings.phone}
              </a>
            </div>
          </aside>
        </div>
      </section>

      {relatedProducts.length ? (
        <section className="section product-related">
          <div className="container">
            <SectionHeading
              eyebrow="Anda mungkin juga suka"
              title="Lengkapi pilihan Anda dengan"
              accent="produk terkait."
            />
            <div className="product-grid">
              {relatedProducts.map((item) => (
                <div key={item.id} data-reveal>
                  <ProductCard product={item} />
                </div>
              ))}
            </div>
            <div className="product-related__back">
              <Link to="/produk" className="text-link">
                <ArrowLeft size={15} aria-hidden="true" />
                Kembali ke semua produk
              </Link>
            </div>
          </div>
        </section>
      ) : null}

      <CtaBanner
        title="Siap memasangnya di"
        accent="rumah atau proyek Anda?"
        description="Jadwalkan survei lokasi gratis. Tim kami akan memeriksa kondisi ruang, daya listrik, dan jalur pipa sebelum memberikan penawaran final."
      />
    </div>
  );
}
