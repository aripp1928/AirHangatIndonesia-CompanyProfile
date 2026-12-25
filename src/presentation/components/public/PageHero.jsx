import Breadcrumbs from '../ui/Breadcrumbs.jsx';

export default function PageHero({
  eyebrow,
  title,
  accent,
  description,
  breadcrumbs,
  children,
  aside,
}) {
  return (
    <section className="page-hero">
      <div className="page-hero__decor" aria-hidden="true">
        <span className="page-hero__orb page-hero__orb--one" />
        <span className="page-hero__orb page-hero__orb--two" />
        <svg viewBox="0 0 600 600" className="page-hero__rings">
          <circle cx="300" cy="300" r="120" />
          <circle cx="300" cy="300" r="200" />
          <circle cx="300" cy="300" r="280" />
        </svg>
      </div>
      <div className={`container page-hero__inner ${aside ? '' : 'page-hero__inner--single'}`}>
        <div className="page-hero__content">
          {breadcrumbs ? <Breadcrumbs items={breadcrumbs} /> : null}
          {eyebrow ? (
            <span className="eyebrow eyebrow--light">
              <span className="eyebrow__line" aria-hidden="true" />
              {eyebrow}
            </span>
          ) : null}
          <h1 className="page-hero__title">
            {title}
            {accent ? (
              <>
                {' '}
                <em className="serif-accent">{accent}</em>
              </>
            ) : null}
          </h1>
          {description ? <p className="page-hero__desc">{description}</p> : null}
          {children ? <div className="page-hero__actions">{children}</div> : null}
        </div>
        {aside ? <div className="page-hero__aside">{aside}</div> : null}
      </div>
    </section>
  );
}
