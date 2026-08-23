import { useMemo, useState } from 'react';
import { paginate } from '../utils/format';

export interface TableState<T> {
  query: string;
  setQuery: (q: string) => void;
  filter: string | null;
  setFilter: (f: string | null) => void;
  page: number;
  setPage: (p: number) => void;
  view: ReturnType<typeof paginate<T>>;
  filtered: T[];
  reset: () => void;
}

/**
 * Search + filter + pagination for a list. Keeping this in one hook means every
 * table page behaves identically, the way the Figma flows demonstrate.
 */
export function useTableState<T>({
  items,
  perPage = 6,
  searchFields,
  filterFn,
}: {
  items: T[];
  perPage?: number;
  searchFields: (item: T) => (string | number | undefined | null)[];
  filterFn?: (item: T, filter: string) => boolean;
}): TableState<T> {
  const [query, setQueryRaw] = useState('');
  const [filter, setFilterRaw] = useState<string | null>(null);
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((item) => {
      const matchesQuery =
        q.length === 0 ||
        searchFields(item)
          .filter((v) => v !== undefined && v !== null)
          .some((v) => String(v).toLowerCase().includes(q));
      const matchesFilter = !filter || !filterFn || filterFn(item, filter);
      return matchesQuery && matchesFilter;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [items, query, filter]);

  const view = useMemo(() => paginate(filtered, page, perPage), [filtered, page, perPage]);

  return {
    query,
    setQuery: (q: string) => {
      setQueryRaw(q);
      setPage(1);
    },
    filter,
    setFilter: (f: string | null) => {
      setFilterRaw(f);
      setPage(1);
    },
    page: view.page,
    setPage,
    view,
    filtered,
    reset: () => {
      setQueryRaw('');
      setFilterRaw(null);
      setPage(1);
    },
  };
}
