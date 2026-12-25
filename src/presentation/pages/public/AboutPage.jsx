import { assetUrl } from '../../utils/assetUrl.js';
import { ArrowUpRight, Quote, Target } from 'lucide-react';
import PageHero from '../../components/public/PageHero.jsx';
import Button from '../../components/ui/Button.jsx';
import WhatsAppIcon from '../../components/brand/WhatsAppIcon.jsx';
import CtaBanner from '../../components/public/CtaBanner.jsx';
import { useContent } from '../../hooks/useContent.js';
import { usePageSeo } from '../../hooks/usePageSeo.js';
import { paragraphs, waLink } from '../../utils/format.js';
import { valueIconMap } from '../../utils/icons.js';

const GALLERY = [
  {
    image: '/images/about/install-ariston.webp',
    title: 'Rooftop solar installation',
    text: 'Instalasi solar water heater Ariston untuk proyek hunian bertingkat.',
    tag: 'Proyek Hunian',
  },
  {
    image: '/images/about/install-solahart-2.webp',
    title: 'Solahart — Free Heat',
    text: 'Pemasangan unit Solahart di atap rumah tinggal, selesai dalam satu hari kerja.',
    tag: 'Rumah Tinggal',
  },
  {
    image: '/images/posts/panel-surya.jpeg',
    title: 'Panel surya + water heater',
    text: 'Integrasi panel surya dengan water heater listrik untuk penghematan listrik maksimal.',
    tag: 'Energi Terbarukan',
  },
];

export default function AboutPage() {
  const { state } = useContent();
  const { about, settings } = state;
  usePageSeo({
    title: 'Tentang Kami',
    description: about.intro || settings.description,
    image: '/images/about/install-solahart.webp',
    path: '/tentang-kami',
    jsonLd: [{ '@type': 'AboutPage', name: `Tentang ${settings.siteName || 'Air Hangat Indonesia'}` }],
  });
  const waHref = waLink(
    settings.whatsapp,
    'Halo Admin Air Hangat Indonesia, saya ingin mengenal AHI lebih lanjut dan berkonsultasi. Terima kasih.',
  );

  return (
    <div className="about-page">
      <PageHero
        eyebrow="Tentang Air Hangat Indonesia"
        title="Menghangatkan Indonesia,"
        accent="sejak 2014."
        description={about.intro}
        breadcrumbs={[{ label: 'Beranda', to: '/' }, { label: 'Tentang Kami' }]}
        aside={
          <div className="hero-quote-card">
            <Quote size={26} aria-hidden="true" />
            <p>“Warmly Freshly — hangat dalam pelayanan, segar dalam pengalaman.”</p>
            <span>{settings.legalName}</span>
          </div>
        }
      >
        <Button href={waHref} variant="primary" size="lg" icon={WhatsAppIcon}>
          Ngobrol dengan tim kami
        </Button>
        <Button href="#cerita-kami" variant="outline-light" size="lg">
          Kenali cerita kami
        </Button>
      </PageHero>

      <section className="section about-story" id="cerita-kami">
        <div className="container">
          <div className="about-story__grid">
            <div className="about-story__visual" data-reveal>
              <div className="about-story__main">
                <img src={assetUrl(about.imageMain)} alt="Pemasangan solar water heater oleh tim AHI" loading="lazy" />
              </div>
              <div className="about-story__secondary">
                <img src={assetUrl(about.imageSecondary)} alt="Instalasi water heater di atap rumah" loading="lazy" />
              </div>
              <div className="about-story__note">
                <span className="pulse-dot" aria-hidden="true" />
                <span>
                  Dipercaya di <strong>30+ kota</strong> di Indonesia
                </span>
              </div>
            </div>

            <div className="about-story__content" data-reveal>
              <span className="eyebrow">
                <span className="eyebrow__line" aria-hidden="true" />
                Cerita kami
              </span>
              <h2>
                Air hangat adalah kebutuhan dasar. <em className="serif-accent">Kami membuatnya terasa mudah.</em>
              </h2>
              {paragraphs(about.body).map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
              <div className="about-story__signature">
                <div>
                  <strong>Tim PT Air Hangat Indonesia</strong>
                  <span>Warmly Freshly · #NgangetinNyegerin</span>
                </div>
              </div>
            </div>
          </div>

          <dl className="stats-band">
            {about.stats.map((stat, index) => (
              <div key={stat.label} data-reveal style={{ '--delay': `${index * 70}ms` }}>
                <dt>{stat.label}</dt>
                <dd>{stat.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="section vision-section">
        <div className="vision-section__glow" aria-hidden="true" />
        <div className="container vision-grid">
          <div className="vision-card" data-reveal>
            <span className="vision-card__icon">
              <Target size={24} aria-hidden="true" />
            </span>
            <span className="eyebrow eyebrow--light">
              <span className="eyebrow__line" aria-hidden="true" />
              Visi kami
            </span>
            <h2>Kehangatan yang tumbuh bersama kepercayaan.</h2>
            <p>{about.vision}</p>
          </div>

          <div className="mission-block" data-reveal>
            <span className="eyebrow eyebrow--light">
              <span className="eyebrow__line" aria-hidden="true" />
              Misi kami
            </span>
            <h2>
              Tiga komitmen untuk <em className="serif-accent">pelanggan Indonesia.</em>
            </h2>
            <ol className="mission-list">
              {about.missions.map((mission, index) => (
                <li key={mission}>
                  <span>0{index + 1}</span>
                  <p>{mission}</p>
                </li>
              ))}
            </ol>
            <Button to="/layanan" variant="outline-light" arrow>
              Lihat bagaimana kami mewujudkannya
            </Button>
          </div>
        </div>
      </section>

      <section className="section values-section">
        <div className="container">
          <div className="section-intro section-intro--center" data-reveal>
            <span className="eyebrow">
              <span className="eyebrow__line" aria-hidden="true" />
              Nilai yang kami pegang
            </span>
            <h2>
              Alasan pelanggan <em className="serif-accent">kembali lagi.</em>
            </h2>
            <p>Empat prinsip sederhana yang menjadi cara kami melayani setiap hari.</p>
          </div>
          <div className="values-grid">
            {about.values.map((value, index) => {
              const Icon = valueIconMap[value.icon] ?? valueIconMap.sparkles;
              return (
                <article
                  className={`value-card tone-${['sun', 'aqua', 'sage', 'rose'][index % 4]}`}
                  key={value.title}
                  data-reveal
                  style={{ '--delay': `${index * 70}ms` }}
                >
                  <span className="value-card__icon">
                    <Icon size={24} aria-hidden="true" />
                  </span>
                  <span className="value-card__number">0{index + 1}</span>
                  <h3>{value.title}</h3>
                  <p>{value.text}</p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section className="section about-gallery">
        <div className="container">
          <div className="gallery-head" data-reveal>
            <div>
              <span className="eyebrow">
                <span className="eyebrow__line" aria-hidden="true" />
                Jejak di lapangan
              </span>
              <h2>
                Setiap instalasi adalah <em className="serif-accent">bukti kerja kami.</em>
              </h2>
            </div>
            <p>
              Dari atap rumah tinggal hingga rooftop properti komersial — kami memastikan setiap
              unit terpasang rapi, aman, dan bekerja optimal.
            </p>
          </div>

          <div className="gallery-grid">
            {GALLERY.map((item, index) => (
              <figure
                className={`gallery-card gallery-card--${index + 1}`}
                key={item.title}
                data-reveal
                style={{ '--delay': `${index * 80}ms` }}
              >
                <img src={assetUrl(item.image)} alt={item.title} loading="lazy" />
                <figcaption>
                  <span>{item.tag}</span>
                  <div>
                    <h3>{item.title}</h3>
                    <p>{item.text}</p>
                  </div>
                  <ArrowUpRight size={18} aria-hidden="true" />
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      <CtaBanner
        title="Punya pertanyaan tentang"
        accent="proyek Anda?"
        description="Apakah itu rumah tinggal, hotel, atau pengembangan perumahan — kami siap mendengar dan membantu sejak tahap perencanaan."
      />
    </div>
  );
}
