import { useEffect, useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { ArrowRight, Mail, MapPin, Menu, Phone, Sparkles, X } from 'lucide-react';
import BrandLogo from '../brand/BrandLogo.jsx';
import WhatsAppIcon from '../brand/WhatsAppIcon.jsx';
import { useContent } from '../../hooks/useContent.js';
import { useLockBodyScroll } from '../../hooks/useLockBodyScroll.js';
import { useEscapeKey } from '../../hooks/useEscapeKey.js';
import { telHref, waLink } from '../../utils/format.js';

const NAV_ITEMS = [
  { label: 'Beranda', to: '/', end: true },
  { label: 'Produk', to: '/produk' },
  { label: 'Layanan', to: '/layanan' },
  { label: 'Tentang Kami', to: '/tentang-kami' },
  { label: 'Jurnal', to: '/jurnal' },
  { label: 'Kontak', to: '/kontak' },
];

export default function Header() {
  const { state } = useContent();
  const { settings } = state;
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(() => window.scrollY > 24);

  useLockBodyScroll(open);
  useEscapeKey(open, () => setOpen(false));

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const consultHref = waLink(
    settings.whatsapp,
    'Halo Admin Air Hangat Indonesia, saya ingin konsultasi kebutuhan water heater. Terima kasih.',
  );

  return (
    <>
      <div className="announcement">
        <div className="container announcement__inner">
          <p className="announcement__message">
            <Sparkles size={14} aria-hidden="true" />
            <span>{settings.announcement}</span>
          </p>
          <div className="announcement__links">
            <a href={telHref(settings.phone)}>
              <Phone size={13} aria-hidden="true" />
              {settings.phone}
            </a>
            <span className="announcement__sep" aria-hidden="true" />
            <a href={`mailto:${settings.email}`}>
              <Mail size={13} aria-hidden="true" />
              {settings.email}
            </a>
          </div>
        </div>
      </div>

      <header className={`site-header ${scrolled ? 'is-scrolled' : ''}`}>
        <div className="container site-header__inner">
          <BrandLogo />

          <nav className="site-nav" aria-label="Navigasi utama">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) => `site-nav__link ${isActive ? 'is-active' : ''}`}
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="site-header__actions">
            <a href={consultHref} target="_blank" rel="noreferrer noopener" className="btn btn--primary btn--sm header-cta">
              <WhatsAppIcon size={16} />
              <span>Konsultasi Gratis</span>
            </a>
            <button
              type="button"
              className="icon-btn site-header__toggle"
              onClick={() => setOpen(true)}
              aria-label="Buka menu navigasi"
              aria-expanded={open}
            >
              <Menu size={22} />
            </button>
          </div>
        </div>
      </header>

      {open ? (
        <div className="mobile-menu" role="dialog" aria-modal="true" aria-label="Menu navigasi">
          <button
            type="button"
            className="mobile-menu__backdrop"
            onClick={() => setOpen(false)}
            aria-label="Tutup menu"
          />
          <aside className="mobile-menu__panel">
            <div className="mobile-menu__head">
              <BrandLogo />
              <button
                type="button"
                className="icon-btn"
                onClick={() => setOpen(false)}
                aria-label="Tutup menu"
              >
                <X size={22} />
              </button>
            </div>

            <nav className="mobile-menu__nav" aria-label="Navigasi mobile">
              {NAV_ITEMS.map((item, index) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  onClick={() => setOpen(false)}
                  className={({ isActive }) => `mobile-menu__link ${isActive ? 'is-active' : ''}`}
                >
                  <span className="mobile-menu__index">0{index + 1}</span>
                  <span>{item.label}</span>
                  <ArrowRight size={18} aria-hidden="true" />
                </NavLink>
              ))}
            </nav>

            <div className="mobile-menu__foot">
              <a href={consultHref} target="_blank" rel="noreferrer noopener" className="btn btn--primary btn--lg btn--block">
                <WhatsAppIcon size={18} />
                <span>Konsultasi via WhatsApp</span>
              </a>
              <div className="mobile-menu__contact">
                <a href={telHref(settings.phone)}>
                  <Phone size={16} aria-hidden="true" />
                  {settings.phone}
                </a>
                <a href={settings.mapsUrl} target="_blank" rel="noreferrer noopener">
                  <MapPin size={16} aria-hidden="true" />
                  Bogor, Jawa Barat
                </a>
              </div>
              <Link to="/admin" className="mobile-menu__cms" onClick={() => setOpen(false)}>
                Portal CMS
              </Link>
            </div>
          </aside>
        </div>
      ) : null}
    </>
  );
}
