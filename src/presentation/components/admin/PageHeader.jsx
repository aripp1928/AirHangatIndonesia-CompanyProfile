export default function PageHeader({ eyebrow, title, description, actions }) {
  return (
    <div className="admin-page-head">
      <div className="admin-page-head__text">
        {eyebrow ? <span className="admin-page-head__eyebrow">{eyebrow}</span> : null}
        <h1>{title}</h1>
        {description ? <p>{description}</p> : null}
      </div>
      {actions ? <div className="admin-page-head__actions">{actions}</div> : null}
    </div>
  );
}
