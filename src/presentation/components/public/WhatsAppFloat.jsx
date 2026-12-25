import WhatsAppIcon from '../brand/WhatsAppIcon.jsx';
import { useContent } from '../../hooks/useContent.js';
import { waLink } from '../../utils/format.js';

export default function WhatsAppFloat() {
  const { state } = useContent();
  const href = waLink(
    state.settings.whatsapp,
    'Halo Admin Air Hangat Indonesia, saya ingin bertanya tentang produk dan layanan water heater. Terima kasih.',
  );

  return (
    <a
      className="wa-float"
      href={href}
      target="_blank"
      rel="noreferrer noopener"
      aria-label="Chat dengan kami via WhatsApp"
      data-tooltip="Butuh bantuan? Chat kami"
    >
      <span className="wa-float__ring" aria-hidden="true" />
      <WhatsAppIcon size={26} />
    </a>
  );
}
