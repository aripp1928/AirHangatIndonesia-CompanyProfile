import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight } from 'lucide-react';

/**
 * Polymorphic button: internal route (`to`), external link (`href`), or action button.
 */
export default function Button({
  children,
  to,
  href,
  variant = 'primary',
  size = 'md',
  className = '',
  arrow = false,
  icon: Icon,
  ...rest
}) {
  const classes = ['btn', `btn--${variant}`, `btn--${size}`, className].filter(Boolean).join(' ');
  const external = Boolean(href) && /^https?:\/\//i.test(href);
  const trailing = arrow ? (
    <span className="btn__arrow" aria-hidden="true">
      {external ? <ArrowUpRight size={16} /> : <ArrowRight size={16} />}
    </span>
  ) : null;

  const inner = (
    <>
      {Icon ? <Icon size={size === 'sm' ? 16 : 18} aria-hidden="true" /> : null}
      <span>{children}</span>
      {trailing}
    </>
  );

  if (to) {
    return (
      <Link to={to} className={classes} {...rest}>
        {inner}
      </Link>
    );
  }

  if (href) {
    return (
      <a
        href={href}
        className={classes}
        {...(external ? { target: '_blank', rel: 'noreferrer noopener' } : {})}
        {...rest}
      >
        {inner}
      </a>
    );
  }

  return (
    <button type="button" className={classes} {...rest}>
      {inner}
    </button>
  );
}
