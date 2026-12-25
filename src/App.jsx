import { Suspense, lazy } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import PublicLayout from './presentation/layouts/PublicLayout.jsx';
import AdminLayout from './presentation/layouts/AdminLayout.jsx';
import { RequireAuth, RequirePermission } from './presentation/components/admin/RouteGuard.jsx';
import { PERMISSIONS as P } from './domain/rbac.js';

import HomePage from './presentation/pages/public/HomePage.jsx';
import ProductsPage from './presentation/pages/public/ProductsPage.jsx';
import ProductDetailPage from './presentation/pages/public/ProductDetailPage.jsx';
import ServicesPage from './presentation/pages/public/ServicesPage.jsx';
import AboutPage from './presentation/pages/public/AboutPage.jsx';
import JournalPage from './presentation/pages/public/JournalPage.jsx';
import ArticlePage from './presentation/pages/public/ArticlePage.jsx';
import ContactPage from './presentation/pages/public/ContactPage.jsx';
import LegalPage from './presentation/pages/public/LegalPage.jsx';
import NotFoundPage from './presentation/pages/public/NotFoundPage.jsx';

// CMS pages are code-split so public visitors never download admin code.
const LoginPage = lazy(() => import('./presentation/pages/admin/LoginPage.jsx'));
const DashboardPage = lazy(() => import('./presentation/pages/admin/DashboardPage.jsx'));
const HomeContentPage = lazy(() => import('./presentation/pages/admin/HomeContentPage.jsx'));
const AboutContentPage = lazy(() => import('./presentation/pages/admin/AboutContentPage.jsx'));
const TestimonialsPage = lazy(() => import('./presentation/pages/admin/TestimonialsPage.jsx'));
const AdminProductsPage = lazy(() => import('./presentation/pages/admin/ProductsPage.jsx'));
const CategoriesPage = lazy(() => import('./presentation/pages/admin/CategoriesPage.jsx'));
const AdminServicesPage = lazy(() => import('./presentation/pages/admin/ServicesPage.jsx'));
const AdminJournalPage = lazy(() => import('./presentation/pages/admin/JournalPage.jsx'));
const MessagesPage = lazy(() => import('./presentation/pages/admin/MessagesPage.jsx'));
const CommentsPage = lazy(() => import('./presentation/pages/admin/CommentsPage.jsx'));
const MediaPage = lazy(() => import('./presentation/pages/admin/MediaPage.jsx'));
const UsersPage = lazy(() => import('./presentation/pages/admin/UsersPage.jsx'));
const ActivityPage = lazy(() => import('./presentation/pages/admin/ActivityPage.jsx'));
const ProfilePage = lazy(() => import('./presentation/pages/admin/ProfilePage.jsx'));
const SettingsPage = lazy(() => import('./presentation/pages/admin/SettingsPage.jsx'));

const guard = (permission, element) => (
  <RequirePermission permission={permission}>{element}</RequirePermission>
);

export default function App() {
  return (
    <Routes>
      <Route element={<PublicLayout />}>
        <Route index element={<HomePage />} />
        <Route path="produk" element={<ProductsPage />} />
        <Route path="produk/:slug" element={<ProductDetailPage />} />
        <Route path="layanan" element={<ServicesPage />} />
        <Route path="tentang-kami" element={<AboutPage />} />
        <Route path="jurnal" element={<JournalPage />} />
        <Route path="jurnal/:slug" element={<ArticlePage />} />
        <Route path="kontak" element={<ContactPage />} />
        <Route path="kebijakan-privasi" element={<LegalPage type="privacy" />} />
        <Route path="syarat-ketentuan" element={<LegalPage type="terms" />} />

        {/* Tautan lama situs sebelumnya diarahkan ke rute baru. */}
        <Route path="shop" element={<Navigate to="/produk" replace />} />
        <Route path="jasa-servis" element={<Navigate to="/layanan" replace />} />
        <Route path="blog" element={<Navigate to="/jurnal" replace />} />
        <Route path="kontak-kami" element={<Navigate to="/kontak" replace />} />
        <Route path="privacy-policy" element={<Navigate to="/kebijakan-privasi" replace />} />

        <Route path="*" element={<NotFoundPage />} />
      </Route>

      <Route path="/login" element={<Navigate to="/admin/login" replace />} />
      <Route
        path="/admin/login"
        element={
          <Suspense fallback={<div className="auth-loading">Memuat halaman masuk…</div>}>
            <LoginPage />
          </Suspense>
        }
      />

      <Route element={<RequireAuth />}>
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={guard(P.DASHBOARD_VIEW, <DashboardPage />)} />
          <Route path="beranda" element={guard(P.PAGES_EDIT, <HomeContentPage />)} />
          <Route path="tentang" element={guard(P.PAGES_EDIT, <AboutContentPage />)} />
          <Route path="testimoni" element={guard(P.TESTIMONIALS_VIEW, <TestimonialsPage />)} />
          <Route path="produk" element={guard(P.PRODUCTS_VIEW, <AdminProductsPage />)} />
          <Route path="kategori" element={guard(P.CATEGORIES_VIEW, <CategoriesPage />)} />
          <Route path="layanan" element={guard(P.SERVICES_VIEW, <AdminServicesPage />)} />
          <Route path="jurnal" element={guard(P.ARTICLES_VIEW, <AdminJournalPage />)} />
          <Route path="pesan" element={guard(P.MESSAGES_VIEW, <MessagesPage />)} />
          <Route path="komentar" element={guard(P.COMMENTS_VIEW, <CommentsPage />)} />
          <Route path="media" element={guard(P.MEDIA_VIEW, <MediaPage />)} />
          <Route path="pengguna" element={guard(P.USERS_VIEW, <UsersPage />)} />
          <Route path="aktivitas" element={guard(P.ACTIVITY_VIEW, <ActivityPage />)} />
          <Route path="profil" element={guard(P.PROFILE_VIEW, <ProfilePage />)} />
          <Route path="pengaturan" element={guard(P.SETTINGS_VIEW, <SettingsPage />)} />
        </Route>
      </Route>
    </Routes>
  );
}
