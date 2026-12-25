import SectionHeading from '../ui/SectionHeading.jsx';
import Button from '../ui/Button.jsx';
import ArticleCard from '../ui/ArticleCard.jsx';
import { useContent } from '../../hooks/useContent.js';
import { isContentVisible } from '../../../domain/content.js';

export default function JournalPreview() {
  const { state } = useContent();
  const articles = state.articles
    .filter((article) => isContentVisible(article))
    .slice()
    .sort((a, b) => String(b.date).localeCompare(String(a.date)))
    .slice(0, 3);

  if (!articles.length) return null;

  return (
    <section className="section journal-preview">
      <div className="container">
        <SectionHeading
          eyebrow="Jurnal AHI"
          title="Wawasan seputar"
          accent="air hangat & energi."
          description="Panduan praktis, studi kasus, dan kabar terbaru untuk membantu Anda membuat keputusan yang lebih cerdas."
          action={
            <Button to="/jurnal" variant="outline-dark" arrow>
              Semua artikel
            </Button>
          }
        />
        <div className="journal-grid">
          {articles.map((article, index) => (
            <div key={article.id} data-reveal style={{ '--delay': `${index * 90}ms` }}>
              <ArticleCard article={article} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
