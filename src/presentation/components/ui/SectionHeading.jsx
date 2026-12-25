export default function SectionHeading({
  eyebrow,
  title,
  accent,
  description,
  align = 'left',
  tone = 'dark',
  action,
  className = '',
}) {
  return (
    <div
      className={`section-heading section-heading--${align} section-heading--${tone} ${className}`.trim()}
      data-reveal
    >
      <div className="section-heading__main">
        {eyebrow ? (
          <span className="eyebrow">
            <span className="eyebrow__line" aria-hidden="true" />
            {eyebrow}
          </span>
        ) : null}
        <h2 className="section-heading__title">
          {title}
          {accent ? (
            <>
              {' '}
              <em className="serif-accent">{accent}</em>
            </>
          ) : null}
        </h2>
        {description ? <p className="section-heading__desc">{description}</p> : null}
      </div>
      {action ? <div className="section-heading__action">{action}</div> : null}
    </div>
  );
}
