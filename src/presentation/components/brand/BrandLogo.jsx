import { Link } from 'react-router-dom';
import { assetUrl } from '../../utils/assetUrl.js';

const LOGO_BY_TONE = {
  dark: assetUrl('/images/logo/ahi-logo.png'),
  light: assetUrl('/images/logo/ahi-logo-light.png'),
};

/**
 * Air Hangat Indonesia brand lockup.
 * Uses the full-colour logo on light surfaces and a light-wordmark variant
 * for dark surfaces (footer and admin sidebar) so it stays legible.
 */
export default function BrandLogo({ to = '/', tone = 'dark', compact = false, className = '' }) {
  const resolvedTone = tone === 'light' ? 'light' : 'dark';

  return (
    <Link
      to={to}
      className={`brand brand--${resolvedTone} ${compact ? 'brand--compact' : ''} ${className}`.trim()}
      aria-label="Air Hangat Indonesia — Beranda"
    >
      <img
        className="brand__logo"
        src={LOGO_BY_TONE[resolvedTone]}
        alt=""
        width="1027"
        height="203"
        draggable="false"
      />
    </Link>
  );
}
