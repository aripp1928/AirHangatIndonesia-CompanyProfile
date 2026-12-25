import { assetUrl } from '../../utils/assetUrl.js';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  Clock,
  LockKeyhole,
  Mail,
  MapPin,
  Music2,
  Phone,
  Send,
} from 'lucide-react';
import BrandLogo from '../brand/BrandLogo.jsx';
import { useContent } from '../../hooks/useContent.js';
import { useToast } from '../../hooks/useToast.js';
import { telHref } from '../../utils/format.js';
import { isContentVisible } from '../../../domain/content.js';

const COMPANY_LINKS = [
  { label: 'Tentang Kami', to: '/tentang-kami' },
  { label: 'Layanan & Solusi', to: '/layanan' },
  { label: 'Jurnal & Inspirasi', to: '/jurnal' },
  { label: 'Hubungi Kami', to: '/kontak' },
];

function InstagramIcon({ size = 18, ...props }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <rect x="2" y="2" width="20" height="20" rx="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
    </svg>
  );
}

function FacebookIcon({ size = 18, ...props }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
    </svg>
  );
}

export default function Footer() {
  const { state } = useContent();
  const { settings, categories, products } = state;
  const published = products.filter((product) => isContentVisible(product));
  const solutionCategories = categories
    .filter((category) => published.some((product) => product.categorySlug === category.slug))
    .slice(0, 5);
  const { toast } = useToast();
  const [email, setEmail] = useState('');
  const year = new Date().getFullYear();

  const handleSubscribe = (event) => {
    event.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      toast('Masukkan alamat email yang valid terlebih dahulu.', 'error');
      return;
    }
    toast('Terima kasih! Anda akan menerima tips & promo terbaru dari kami.');
    setEmail('');
  };

  const socials = [
    { label: 'Instagram', href: settings.socials.instagram, Icon: InstagramIcon },
    { label: 'Facebook', href: settings.socials.facebook, Icon: FacebookIcon },
    { label: 'TikTok', href: settings.socials.tiktok, Icon: Music2 },
  ].filter((item) => item.href);

  return (
    <footer className="site-footer">
      <div className="site-footer__glow" aria-hidden="true" />
      <div className="container site-footer__inner">
        <div className="footer-cta">
          <div>
            <span className="eyebrow eyebrow--light">
              <span className="eyebrow__line" aria-hidden="true" />
              Tetap terhubung
            </span>
            <h2 className="footer-cta__title">
              Tips hemat energi & promo <em className="serif-accent">langsung ke inbox Anda.</em>
            </h2>
          </div>
          <form className="footer-newsletter" onSubmit={handleSubscribe} noValidate>
            <label className="sr-only" htmlFor="footer-email">
              Alamat email
            </label>
            <Mail size={18} aria-hidden="true" />
            <input
              id="footer-email"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="nama@email.com"
              autoComplete="email"
            />
            <button type="submit" className="btn btn--primary btn--sm">
              Langganan
              <Send size={15} aria-hidden="true" />
            </button>
          </form>
        </div>

        <div className="footer-grid">
          <div className="footer-brand">
            <BrandLogo tone="light" />
            <p>
              {settings.description} Berkomitmen menghadirkan kehangatan yang aman, hemat energi,
              dan bergaransi untuk setiap hunian.
            </p>
            <div className="footer-socials">
              {socials.map(({ label, href, Icon }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noreferrer noopener"
                  aria-label={`${settings.siteName} di ${label}`}
                >
                  <Icon size={18} aria-hidden="true" />
                </a>
              ))}
            </div>
          </div>

          <div className="footer-col">
            <h3>Perusahaan</h3>
            <ul>
              {COMPANY_LINKS.map((link) => (
                <li key={link.to}>
                  <Link to={link.to}>{link.label}</Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="footer-col">
            <h3>Solusi</h3>
            <ul>
              {solutionCategories.map((category) => (
                <li key={category.id}>
                  <Link to={`/produk?kategori=${category.slug}`}>{category.name}</Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="footer-col footer-col--contact">
            <h3>Kunjungi Kami</h3>
            <ul className="footer-contact">
              <li>
                <MapPin size={17} aria-hidden="true" />
                <a href={settings.mapsUrl} target="_blank" rel="noreferrer noopener">
                  {settings.address}
                </a>
              </li>
              <li>
                <Phone size={17} aria-hidden="true" />
                <span>
                  <a href={telHref(settings.phone)}>{settings.phone}</a>
                  <small>{settings.landline}</small>
                </span>
              </li>
              <li>
                <Mail size={17} aria-hidden="true" />
                <a href={`mailto:${settings.email}`}>{settings.email}</a>
              </li>
              <li>
                <Clock size={17} aria-hidden="true" />
                <span>{settings.hours}</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="footer-marketplaces">
          <span>Tersedia juga di</span>
          <div className="footer-marketplaces__list">
            {settings.marketplaces.map((marketplace) => (
              <a
                key={marketplace.name}
                href={marketplace.href}
                target="_blank"
                rel="noreferrer noopener"
              >
                <img src={assetUrl(marketplace.icon)} alt="" width="22" height="22" loading="lazy" />
                {marketplace.name}
                <ArrowUpRight size={13} aria-hidden="true" />
              </a>
            ))}
          </div>
        </div>

        <div className="footer-bottom">
          <p>
            © {year} {settings.legalName}. Seluruh hak cipta dilindungi.
          </p>
          <div className="footer-bottom__links">
            <Link to="/kebijakan-privasi">Kebijakan Privasi</Link>
            <Link to="/syarat-ketentuan">Syarat & Ketentuan</Link>
            <Link to="/admin" className="footer-cms-link">
              <LockKeyhole size={14} aria-hidden="true" />
              Portal CMS
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
