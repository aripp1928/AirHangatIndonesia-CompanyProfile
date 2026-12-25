import { ChevronLeft, ChevronRight } from 'lucide-react';

const PAGE_SIZE_OPTIONS = [8, 10, 12, 20, 50];

export default function AdminPagination({
  page,
  totalPages,
  totalItems,
  pageSize,
  onPageChange,
  onPageSizeChange,
  itemLabel = 'item',
}) {
  if (!totalItems) return null;

  const start = (page - 1) * pageSize + 1;
  const end = Math.min(totalItems, page * pageSize);

  const windowPages = [];
  const windowStart = Math.max(1, Math.min(page - 2, totalPages - 4));
  const windowEnd = Math.min(totalPages, windowStart + 4);
  for (let value = windowStart; value <= windowEnd; value += 1) windowPages.push(value);

  return (
    <nav className="admin-pagination" aria-label="Pagination">
      <span className="admin-pagination__summary">
        Menampilkan <strong>{start}–{end}</strong> dari <strong>{totalItems}</strong> {itemLabel}
      </span>

      <div className="admin-pagination__controls">
        <label className="select-field select-field--sm admin-pagination__size">
          <span className="sr-only">Jumlah item per halaman</span>
          <select value={pageSize} onChange={(event) => onPageSizeChange(Number(event.target.value))}>
            {PAGE_SIZE_OPTIONS.map((size) => (
              <option key={size} value={size}>
                {size} / halaman
              </option>
            ))}
          </select>
        </label>

        <button
          type="button"
          className="btn btn--outline-dark btn--sm"
          onClick={() => onPageChange(page - 1)}
          disabled={page <= 1}
        >
          <ChevronLeft size={15} aria-hidden="true" />
          Sebelumnya
        </button>

        <div className="admin-pagination__pages" role="group" aria-label="Halaman">
          {windowPages.map((value) => (
            <button
              key={value}
              type="button"
              className={`admin-pagination__page ${value === page ? 'is-active' : ''}`}
              onClick={() => onPageChange(value)}
              aria-current={value === page ? 'page' : undefined}
            >
              {value}
            </button>
          ))}
        </div>

        <button
          type="button"
          className="btn btn--outline-dark btn--sm"
          onClick={() => onPageChange(page + 1)}
          disabled={page >= totalPages}
        >
          Berikutnya
          <ChevronRight size={15} aria-hidden="true" />
        </button>
      </div>
    </nav>
  );
}
