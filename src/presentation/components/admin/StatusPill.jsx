const LABELS = {
  published: 'Tayang',
  draft: 'Draf',
  scheduled: 'Terjadwal',
  archived: 'Arsip',
};

export default function StatusPill({ status = 'published', submittedForReview = false }) {
  const known = Boolean(LABELS[status]);
  const safeStatus = known ? status : 'draft';
  return (
    <span className="status-pill-row">
      <span className={`status-pill status-pill--${safeStatus}`}>
        <span className="status-pill__dot" aria-hidden="true" />
        {LABELS[safeStatus] ?? status}
      </span>
      {submittedForReview && safeStatus === 'draft' ? (
        <span className="mini-tag mini-tag--review">Menunggu tinjauan</span>
      ) : null}
    </span>
  );
}
