import { Link } from 'react-router-dom';
import { ArrowUpRight, Check } from 'lucide-react';
import SectionHeading from '../ui/SectionHeading.jsx';
import Button from '../ui/Button.jsx';
import { useContent } from '../../hooks/useContent.js';
import { isContentVisible } from '../../../domain/content.js';
import { serviceIconMap } from '../../utils/icons.js';

export default function ServicesShowcase() {
  const { state } = useContent();
  const services = state.services.filter((service) => isContentVisible(service)).slice(0, 3);

  return (
    <section className="section services-showcase">
      <div className="services-showcase__glow" aria-hidden="true" />
      <div className="services-showcase__lines" aria-hidden="true" />
      <div className="container services-showcase__inner">
        <SectionHeading
          tone="light"
          eyebrow="Layanan end-to-end"
          title="Dari konsultasi hingga"
          accent="instalasi sempurna."
          description="Kami percaya water heater yang baik bukan hanya soal unitnya, tetapi juga bagaimana ia dipilih, dipasang, dan dirawat."
          action={
            <Button to="/layanan" variant="outline-light" arrow>
              Jelajahi layanan
            </Button>
          }
        />

        <div className="services-grid">
          {services.map((service, index) => {
            const Icon = serviceIconMap[service.icon] ?? serviceIconMap.sparkles;
            return (
              <Link
                to="/layanan"
                className="service-preview"
                key={service.id}
                data-reveal
                style={{ '--delay': `${index * 90}ms` }}
              >
                <div className="service-preview__top">
                  <span className="service-preview__icon">
                    <Icon size={24} aria-hidden="true" />
                  </span>
                  <span className="service-preview__index">0{index + 1}</span>
                </div>
                <h3>{service.title}</h3>
                <p>{service.summary}</p>
                <ul>
                  {service.features.slice(0, 2).map((feature) => (
                    <li key={feature}>
                      <Check size={15} aria-hidden="true" />
                      {feature}
                    </li>
                  ))}
                </ul>
                <span className="service-preview__link">
                  Pelajari layanan
                  <ArrowUpRight size={16} aria-hidden="true" />
                </span>
              </Link>
            );
          })}
        </div>

        <div className="services-showcase__foot" data-reveal>
          <span><strong>24/7</strong> Dukungan darurat</span>
          <span><strong>100%</strong> Teknisi tersertifikasi</span>
          <span><strong>1.500+</strong> Proyek terselesaikan</span>
          <span><strong>11</strong> Merek resmi</span>
        </div>
      </div>
    </section>
  );
}
