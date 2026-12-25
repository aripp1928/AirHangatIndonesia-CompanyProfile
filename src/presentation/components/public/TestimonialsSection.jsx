import { Quote } from 'lucide-react';
import SectionHeading from '../ui/SectionHeading.jsx';
import Avatar from '../ui/Avatar.jsx';
import RatingStars from '../ui/RatingStars.jsx';
import { useContent } from '../../hooks/useContent.js';
import { isContentVisible } from '../../../domain/content.js';

export default function TestimonialsSection() {
  const { state } = useContent();
  const testimonials = state.testimonials
    .filter((testimonial) => isContentVisible(testimonial))
    .slice(0, 3);

  if (!testimonials.length) return null;

  return (
    <section className="section testimonials">
      <div className="container">
        <SectionHeading
          align="center"
          eyebrow="Kisah pelanggan"
          title="Kepercayaan yang tumbuh dari"
          accent="pengalaman nyata."
          description="Ribuan rumah dan properti komersial telah mempercayakan kenyamanan air hangatnya kepada kami."
        />

        <div className="testimonials-grid">
          {testimonials.map((testimonial, index) => (
            <figure
              className="testimonial-card"
              key={testimonial.id}
              data-reveal
              style={{ '--delay': `${index * 90}ms` }}
            >
              <div className="testimonial-card__top">
                <span className="testimonial-card__quote" aria-hidden="true">
                  <Quote size={22} />
                </span>
                <RatingStars rating={testimonial.rating} />
              </div>
              <blockquote>“{testimonial.quote}”</blockquote>
              <figcaption>
                <Avatar name={testimonial.name} tone={testimonial.tone} />
                <div className="testimonial-card__person">
                  <strong>{testimonial.name}</strong>
                  <span>
                    {testimonial.role} · {testimonial.location}
                  </span>
                </div>
              </figcaption>
              {testimonial.product ? (
                <span className="testimonial-card__product">{testimonial.product}</span>
              ) : null}
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
