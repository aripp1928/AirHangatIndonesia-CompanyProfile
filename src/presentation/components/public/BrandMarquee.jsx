import { assetUrl } from '../../utils/assetUrl.js';
import { useContent } from '../../hooks/useContent.js';

export default function BrandMarquee() {
  const { state } = useContent();
  const brands = state.brands ?? [];
  if (!brands.length) return null;

  return (
    <section className="brands-strip" aria-label="Merek resmi yang kami hadirkan">
      <div className="container">
        <p className="brands-strip__label">
          <span>Merek resmi yang kami hadirkan</span>
        </p>
      </div>
      <div className="brands-marquee">
        <div className="brands-marquee__track">
          {[0, 1].map((copy) => (
            <div className="brands-marquee__group" key={copy} aria-hidden={copy === 1}>
              {brands.map((brand) => (
                <div className="brand-chip" key={`${copy}-${brand.id}`}>
                  <img src={assetUrl(brand.logo)} alt={copy === 0 ? brand.name : ''} loading="lazy" />
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
