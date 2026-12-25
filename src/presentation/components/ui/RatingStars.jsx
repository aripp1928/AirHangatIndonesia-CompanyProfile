import { Star } from 'lucide-react';

export default function RatingStars({ rating = 5, size = 15 }) {
  const rounded = Math.max(0, Math.min(5, Math.round(rating)));
  return (
    <span className="rating" aria-label={`Rating ${rating} dari 5`}>
      {[1, 2, 3, 4, 5].map((value) => (
        <Star
          key={value}
          size={size}
          strokeWidth={1.8}
          className={value <= rounded ? 'rating__star is-filled' : 'rating__star'}
          aria-hidden="true"
        />
      ))}
    </span>
  );
}
