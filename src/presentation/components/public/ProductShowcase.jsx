import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import SectionHeading from '../ui/SectionHeading.jsx';
import ProductCard from '../ui/ProductCard.jsx';
import { useContent } from '../../hooks/useContent.js';
import { isContentVisible } from '../../../domain/content.js';

export default function ProductShowcase() {
  const { state } = useContent();
  const [tab, setTab] = useState('featured');
  const published = state.products.filter((product) => isContentVisible(product));
  const featured = published.filter((product) => product.featured);
  const newest = published.filter((product) => product.isNew);
  const list = (tab === 'featured' ? featured : newest).slice(0, 4);
  const fallback = published.slice(0, 4);
  const products = list.length ? list : fallback;

  return (
    <section className="section products-showcase">
      <div className="container">
        <div className="products-showcase__head">
          <SectionHeading
            eyebrow="Koleksi pilihan"
            title="Pilihan terbaik untuk"
            accent="setiap ruang."
            description="Produk yang paling dipercaya pelanggan kami — diuji performanya, dilengkapi garansi resmi, dan siap dipasang oleh teknisi ahli."
          />
          <div className="products-showcase__controls" data-reveal>
            <div className="tabs" role="tablist" aria-label="Filter produk unggulan">
              <button
                type="button"
                role="tab"
                aria-selected={tab === 'featured'}
                className={`tabs__btn ${tab === 'featured' ? 'is-active' : ''}`}
                onClick={() => setTab('featured')}
              >
                Terlaris
                <span>{featured.length}</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={tab === 'new'}
                className={`tabs__btn ${tab === 'new' ? 'is-active' : ''}`}
                onClick={() => setTab('new')}
              >
                Terbaru
                <span>{newest.length}</span>
              </button>
            </div>
          </div>
        </div>

        <div className="product-grid">
          {products.map((product, index) => (
            <div
              key={product.id}
              data-reveal
              style={{ '--delay': `${index * 70}ms` }}
            >
              <ProductCard product={product} />
            </div>
          ))}
        </div>

        <div className="products-showcase__foot">
          <p>
            Tidak menemukan yang Anda cari? Kami memiliki lebih dari 250 model dari 11 merek resmi.
          </p>
          <Link to="/produk" className="text-link">
            Lihat katalog lengkap
            <ArrowRight size={15} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}
