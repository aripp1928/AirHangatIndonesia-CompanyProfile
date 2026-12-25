import { assetUrl } from '../../utils/assetUrl.js';
import { ArrowDown, Leaf, ShieldCheck, Wrench } from 'lucide-react';
import Button from '../ui/Button.jsx';
import RatingStars from '../ui/RatingStars.jsx';
import WhatsAppIcon from '../brand/WhatsAppIcon.jsx';
import { useContent } from '../../hooks/useContent.js';
import { waLink } from '../../utils/format.js';

export default function Hero() {
  const { state } = useContent();
  const { hero, settings } = state;
  const consultHref = waLink(
    settings.whatsapp,
    'Halo Admin Air Hangat Indonesia, saya ingin konsultasi gratis mengenai kebutuhan water heater. Terima kasih.',
  );

  return (
    <section className="hero">
      <div className="hero__decor" aria-hidden="true">
        <span className="hero__grid" />
        <span className="hero__glow hero__glow--one" />
        <span className="hero__glow hero__glow--two" />
        <svg className="hero__wave" viewBox="0 0 1440 320" preserveAspectRatio="none">
          <path d="M0 190 C240 80 420 300 720 180 S1180 70 1440 170" />
          <path d="M0 230 C240 120 420 340 720 220 S1180 110 1440 210" />
          <path d="M0 270 C240 160 420 380 720 260 S1180 150 1440 250" />
        </svg>
      </div>

      <div className="container hero__inner">
        <div className="hero__content">
          <span className="hero__eyebrow">
            <span className="pulse-dot" aria-hidden="true" />
            {hero.eyebrow}
          </span>
          <h1 className="hero__title">
            {hero.title} <em className="serif-accent">{hero.titleAccent}</em>
          </h1>
          <p className="hero__desc">{hero.description}</p>

          <div className="hero__actions">
            <Button to={hero.primaryHref || '/produk'} variant="primary" size="lg" arrow>
              {hero.primaryLabel}
            </Button>
            <Button href={consultHref} variant="outline-light" size="lg" icon={WhatsAppIcon}>
              {hero.secondaryLabel}
            </Button>
          </div>

          <div className="hero__proof">
            <div className="hero__avatars" aria-hidden="true">
              <span className="tone-sun">BS</span>
              <span className="tone-aqua">RW</span>
              <span className="tone-sage">AP</span>
              <span className="tone-rose">MK</span>
            </div>
            <div className="hero__proof-text">
              <RatingStars rating={5} size={14} />
              <p>
                <strong>4.9/5</strong> dari 1.200+ pelanggan di seluruh Indonesia
              </p>
            </div>
          </div>
        </div>

        <div className="hero__visual">
          <div className="hero-stage">
            <span className="hero-stage__arc" aria-hidden="true" />
            <span className="hero-stage__sun" aria-hidden="true" />
            <span className="hero-stage__dots" aria-hidden="true" />
            <img
              className="hero-stage__product"
              src={assetUrl(hero.image)}
              alt={hero.imageCaption || 'Produk unggulan Air Hangat Indonesia'}
            />

            <div className="hero-float hero-float--top">
              <span className="hero-float__icon">
                <Leaf size={19} aria-hidden="true" />
              </span>
              <div>
                <strong>{hero.badgeTitle}</strong>
                <span>{hero.badgeText}</span>
              </div>
            </div>

            <div className="hero-float hero-float--bottom">
              <span className="hero-float__icon hero-float__icon--dark">
                <Wrench size={19} aria-hidden="true" />
              </span>
              <div>
                <strong>{hero.floatTitle}</strong>
                <span>{hero.floatText}</span>
              </div>
            </div>

            <span className="hero-stage__seal">
              <ShieldCheck size={18} aria-hidden="true" />
              <span>
                Garansi
                <br />
                Resmi
              </span>
            </span>

            <span className="hero-stage__caption">
              <span>{hero.imageCaption}</span>
              <small>Koleksi unggulan</small>
            </span>
          </div>
        </div>
      </div>

      <div className="container">
        <div className="hero__stats">
          {hero.stats.map((stat) => (
            <div className="hero-stat" key={stat.label}>
              <strong>{stat.value}</strong>
              <span>{stat.label}</span>
            </div>
          ))}
          <div className="hero-stat hero-stat--note">
            <ArrowDown size={18} aria-hidden="true" />
            <p>Didukung teknisi bersertifikat dan layanan purna jual di seluruh Indonesia.</p>
          </div>
        </div>
      </div>
    </section>
  );
}
