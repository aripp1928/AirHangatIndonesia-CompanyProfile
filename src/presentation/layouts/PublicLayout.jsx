import { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Header from '../components/public/Header.jsx';
import Footer from '../components/public/Footer.jsx';
import WhatsAppFloat from '../components/public/WhatsAppFloat.jsx';
import { useContent } from '../hooks/useContent.js';
import { useReveal } from '../hooks/useReveal.js';
import { getTheme } from '../../domain/content.js';

export default function PublicLayout() {
  const { state } = useContent();
  const theme = getTheme(state.settings.theme);
  const { pathname } = useLocation();
  useReveal(pathname);

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, [pathname]);

  const themeStyle = {
    '--accent': theme.accent,
    '--accent-strong': theme.accentStrong,
    '--accent-hover': theme.accentStrong,
    '--accent-soft': theme.accentSoft,
    '--accent-contrast': theme.accentContrast,
  };

  return (
    <div className="site" style={themeStyle}>
      <a className="skip-link" href="#main-content">
        Lewati ke konten utama
      </a>
      <Header />
      <main id="main-content" key={pathname} className="site-main">
        <Outlet />
      </main>
      <Footer />
      <WhatsAppFloat />
    </div>
  );
}
