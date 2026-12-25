import { assetUrl } from '../../utils/assetUrl.js';
import { Link } from 'react-router-dom';
import { ArrowRight, Clock } from 'lucide-react';
import { formatDate } from '../../utils/format.js';

export default function ArticleCard({ article }) {
  return (
    <article className="article-card">
      <Link to={`/jurnal/${article.slug}`} className="article-card__media" aria-label={article.title}>
        <img src={assetUrl(article.image)} alt={article.title} loading="lazy" />
        <span className="article-card__category">{article.category}</span>
      </Link>
      <div className="article-card__body">
        <div className="article-card__meta">
          <time dateTime={article.date}>{formatDate(article.date, { short: true })}</time>
          <span className="dot" aria-hidden="true" />
          <span className="article-card__read">
            <Clock size={13} aria-hidden="true" />
            {article.readTime}
          </span>
        </div>
        <h3 className="article-card__title">
          <Link to={`/jurnal/${article.slug}`}>{article.title}</Link>
        </h3>
        <p className="article-card__excerpt">{article.excerpt}</p>
        <Link to={`/jurnal/${article.slug}`} className="text-link">
          Baca artikel
          <ArrowRight size={15} aria-hidden="true" />
        </Link>
      </div>
    </article>
  );
}
