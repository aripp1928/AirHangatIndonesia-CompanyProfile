import Hero from '../../components/public/Hero.jsx';
import BrandMarquee from '../../components/public/BrandMarquee.jsx';
import SolutionsGrid from '../../components/public/SolutionsGrid.jsx';
import AboutPreview from '../../components/public/AboutPreview.jsx';
import ProductShowcase from '../../components/public/ProductShowcase.jsx';
import ServicesShowcase from '../../components/public/ServicesShowcase.jsx';
import TestimonialsSection from '../../components/public/TestimonialsSection.jsx';
import JournalPreview from '../../components/public/JournalPreview.jsx';
import CtaBanner from '../../components/public/CtaBanner.jsx';
import { usePageSeo } from '../../hooks/usePageSeo.js';

export default function HomePage() {
  usePageSeo({ path: '/', jsonLd: [] });

  return (
    <>
      <Hero />
      <BrandMarquee />
      <SolutionsGrid />
      <AboutPreview />
      <ProductShowcase />
      <ServicesShowcase />
      <TestimonialsSection />
      <JournalPreview />
      <CtaBanner />
    </>
  );
}
