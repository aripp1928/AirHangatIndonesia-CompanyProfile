import { ArrowLeft, Compass, Home } from 'lucide-react';
import Button from '../../components/ui/Button.jsx';
import { usePageSeo } from '../../hooks/usePageSeo.js';

export default function NotFoundPage() {
  usePageSeo({ title: 'Halaman tidak ditemukan', noindex: true, jsonLd: [] });

  return (
    <section className="not-found">
      <div className="not-found__decor" aria-hidden="true">
        <span className="not-found__orb" />
        <span className="not-found__grid" />
      </div>
      <div className="container not-found__inner">
        <span className="not-found__code">404</span>
        <span className="not-found__icon">
          <Compass size={28} aria-hidden="true" />
        </span>
        <h1>
          Sepertinya Anda <em className="serif-accent">tersesat sejenak.</em>
        </h1>
        <p>
          Halaman yang Anda cari tidak ditemukan, mungkin sudah dipindahkan atau tautannya tidak
          lagi berlaku. Mari kembali ke jalur yang hangat.
        </p>
        <div className="not-found__actions">
          <Button to="/" variant="primary" size="lg" icon={Home}>
            Kembali ke beranda
          </Button>
          <Button to="/produk" variant="outline-dark" size="lg" icon={ArrowLeft}>
            Jelajahi produk
          </Button>
        </div>
      </div>
    </section>
  );
}
