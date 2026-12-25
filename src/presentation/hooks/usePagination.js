import { useMemo, useState } from 'react';

/** Client-side pagination state for CMS tables & grids. */
export default function usePagination(items, initialPageSize = 8) {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(initialPageSize);

  const totalItems = items.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const safePage = Math.min(page, totalPages);

  const pageItems = useMemo(
    () => items.slice((safePage - 1) * pageSize, safePage * pageSize),
    [items, safePage, pageSize],
  );

  const resetPage = () => setPage(1);

  return {
    page: safePage,
    setPage,
    pageSize,
    setPageSize: (value) => {
      setPageSize(value);
      setPage(1);
    },
    totalItems,
    totalPages,
    pageItems,
    resetPage,
  };
}
