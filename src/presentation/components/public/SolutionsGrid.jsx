import { assetUrl } from '../../utils/assetUrl.js';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import SectionHeading from '../ui/SectionHeading.jsx';
import Button from '../ui/Button.jsx';
import { useContent } from '../../hooks/useContent.js';
import { isContentVisible } from '../../../domain/content.js';

export default function SolutionsGrid() {
  const { state } = useContent();
  const published = state.products.filter((product) => isContentVisible(product));
  const countFor = (slug) =>
    published.filter((product) => product.categorySlug === slug).length;
  // Only surface categories that actually have published products, so every
  // "Eksplorasi" link lands on a filled catalog instead of an empty state.
  const categories = state.categories.filter((category) => countFor(category.slug) > 0);
  const featuredCategories = categories.filter((category) => category.featured !== false);
  const visible = featuredCategories.length ? featuredCategories : categories;

  return (
    <section className="section solutions">
      <div className="container">
        <SectionHeading
          eyebrow="Solusi lengkap"
          title="Satu atap untuk semua"
          accent="kebutuhan air hangat."
          description="Dari kebutuhan rumah tinggal hingga proyek komersial skala besar — temukan teknologi yang paling sesuai dengan ruang dan anggaran Anda."
          action={
            <Button to="/produk" variant="outline-dark" arrow>
              Lihat semua produk
            </Button>
          }
        />

        <div className="solutions-grid">
          {visible.map((category, index) => {
            const wide = index === 0;
            const count = countFor(category.slug);
            return (
              <Link
                key={category.id}
                to={`/produk?kategori=${category.slug}`}
                className={`solution-card tone-${category.tone} ${wide ? 'solution-card--wide' : ''}`}
                data-reveal
                style={{ '--delay': `${Math.min(index, 4) * 70}ms` }}
              >
                <span className="solution-card__count">
                  {count > 0 ? `${count} produk` : 'Lihat koleksi'}
                </span>
                <h3>{category.name}</h3>
                <p>{category.tagline}</p>
                <span className="solution-card__cta">
                  Eksplorasi
                  <span className="solution-card__arrow" aria-hidden="true">
                    <ArrowUpRight size={17} />
                  </span>
                </span>
                <img src={assetUrl(category.image)} alt="" loading="lazy" />
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
