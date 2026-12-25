import { assetUrl } from '../../utils/assetUrl.js';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import RatingStars from './RatingStars.jsx';
import {
  formatSold,
  getProductDiscount,
  getProductOldPrice,
  getProductRating,
  getProductSold,
} from '../../utils/productSearch.js';

const TONE_BY_CATEGORY = {
  'solar-water-heater': 'sun',
  'electric-water-heater': 'aqua',
  'gas-water-heater': 'sage',
  'heat-pump-water-heater': 'sky',
  'filter-air': 'stone',
  'panel-surya': 'clay',
  aksesoris: 'rose',
  'kompor-tanam': 'clay',
  'pengisap-asap': 'stone',
};

export default function ProductCard({ product }) {
  const tone = TONE_BY_CATEGORY[product.categorySlug] ?? 'stone';
  const rating = getProductRating(product);
  const sold = getProductSold(product);
  const discount = getProductDiscount(product);
  const oldPrice = getProductOldPrice(product);
  return (
    <Link to={`/produk/${product.slug}`} className="product-card" aria-label={`Lihat detail ${product.name}`}>
      <div className={`product-card__media tone-${tone}`}>
        <div className="product-card__badges">
          {product.badge ? <span className="product-card__badge">{product.badge}</span> : null}
          {discount > 0 ? <span className="product-card__discount">-{discount}%</span> : null}
        </div>
        <span className="product-card__arrow" aria-hidden="true">
          <ArrowUpRight size={18} />
        </span>
        <img src={assetUrl(product.image)} alt={product.name} loading="lazy" />
      </div>
      <div className="product-card__body">
        <div className="product-card__meta">
          <span>{product.brand}</span>
          <span className="dot" aria-hidden="true" />
          <span>{product.category}</span>
        </div>
        <h3 className="product-card__title">{product.name}</h3>
        <div className="product-card__pricing">
          <strong>{product.price || 'Hubungi kami'}</strong>
          {oldPrice ? <del>{oldPrice}</del> : null}
        </div>
        <div className="product-card__rating">
          <RatingStars rating={rating} size={12} />
          <strong>{rating.toFixed(1)}</strong>
          <span className="product-card__rating-sep" aria-hidden="true">•</span>
          <span>Terjual {formatSold(sold)}</span>
        </div>
      </div>
    </Link>
  );
}
