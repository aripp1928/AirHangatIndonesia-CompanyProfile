import { PhoneCall } from 'lucide-react';
import Button from '../ui/Button.jsx';
import WhatsAppIcon from '../brand/WhatsAppIcon.jsx';
import { useContent } from '../../hooks/useContent.js';
import { waLink } from '../../utils/format.js';

export default function CtaBanner({
  title = 'Siap membuat pagi Anda',
  accent = 'lebih hangat?',
  description = 'Ceritakan kebutuhan Anda. Tim kami akan membantu memilih solusi yang paling tepat — gratis, tanpa kewajiban membeli.',
}) {
  const { state } = useContent();
  const { settings } = state;
  const waHref = waLink(
    settings.whatsapp,
    'Halo Admin Air Hangat Indonesia, saya ingin berkonsultasi mengenai kebutuhan water heater. Mohon dibantu, terima kasih.',
  );

  return (
    <section className="cta-section">
      <div className="container">
        <div className="cta-panel" data-reveal>
          <div className="cta-panel__decor" aria-hidden="true">
            <span className="cta-panel__sun" />
            <svg viewBox="0 0 520 260" className="cta-panel__waves">
              <path d="M0 180 C110 110 190 250 300 170 S470 90 520 140" />
              <path d="M0 215 C110 145 190 285 300 205 S470 125 520 175" />
              <path d="M0 250 C110 180 190 320 300 240 S470 160 520 210" />
            </svg>
          </div>
          <div className="cta-panel__content">
            <span className="eyebrow eyebrow--light">
              <span className="eyebrow__line" aria-hidden="true" />
              Konsultasi gratis
            </span>
            <h2 className="cta-panel__title">
              {title} <em className="serif-accent">{accent}</em>
            </h2>
            <p>{description}</p>
          </div>
          <div className="cta-panel__actions">
            <Button href={waHref} variant="primary" size="lg" icon={WhatsAppIcon}>
              Chat via WhatsApp
            </Button>
            <Button href={`tel:${settings.phone.replace(/[^\d+]/g, '')}`} variant="outline-light" size="lg" icon={PhoneCall}>
              {settings.phone}
            </Button>
            <Button to="/kontak" variant="ghost-light" size="md" arrow>
              Kirim formulir permintaan
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
