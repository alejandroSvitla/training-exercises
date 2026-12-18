export const SORT_FIELDS = [
  'id',
  'title',
  'category',
  'priority',
  'status',
  'location',
  'createdAt',
] as const;

export type SortField = (typeof SORT_FIELDS)[number];
export type SortOrder = 'asc' | 'desc';

// Minimal structural type: matches the seed.json record shape without
// depending on src/types/index.ts (which disagrees with the data).
export interface SortableServiceRequest {
  id: string;
  title: string;
  category: string;
  priority: string;
  status: string;
  location: string;
  createdAt: string;
}

const PRIORITY_RANK: Record<string, number> = {
  emergency: 0,
  urgent: 1,
  routine: 2,
  low: 3,
};

const STATUS_RANK: Record<string, number> = {
  open: 0,
  assigned: 1,
  'in-progress': 2,
  completed: 3,
};

function isKnown(rank: Record<string, number>, value: string): boolean {
  return Object.prototype.hasOwnProperty.call(rank, value);
}

function compareText(a: string, b: string): number {
  return a.toLowerCase().localeCompare(b.toLowerCase());
}

function compareById(a: { id: string }, b: { id: string }): number {
  return a.id < b.id ? -1 : a.id > b.id ? 1 : 0;
}

/**
 * Sorts service requests without mutating the input.
 * Unknown priority/status values always go last, in both directions.
 * Ties are broken by id ascending.
 */
export function sortServiceRequests<T extends SortableServiceRequest>(
  items: readonly T[],
  sortBy: SortField,
  sortOrder: SortOrder
): T[] {
  const dir = sortOrder === 'desc' ? -1 : 1;

  const compare = (a: T, b: T): number => {
    let result = 0;

    switch (sortBy) {
      case 'id':
        result = compareById(a, b) * dir;
        break;
      case 'title':
      case 'category':
      case 'location':
        result = compareText(a[sortBy], b[sortBy]) * dir;
        break;
      case 'priority':
      case 'status': {
        const rank = sortBy === 'priority' ? PRIORITY_RANK : STATUS_RANK;
        const aKnown = isKnown(rank, a[sortBy]);
        const bKnown = isKnown(rank, b[sortBy]);
        if (aKnown !== bKnown) {
          // Unknown values last regardless of direction.
          return aKnown ? -1 : 1;
        }
        if (aKnown && bKnown) {
          result = (rank[a[sortBy]] - rank[b[sortBy]]) * dir;
        }
        break;
      }
      case 'createdAt': {
        const at = Date.parse(a.createdAt);
        const bt = Date.parse(b.createdAt);
        const aValid = !Number.isNaN(at);
        const bValid = !Number.isNaN(bt);
        if (aValid !== bValid) return aValid ? -1 : 1;
        if (aValid && bValid) result = (at - bt) * dir;
        break;
      }
    }

    return result !== 0 ? result : compareById(a, b);
  };

  return [...items].sort(compare);
}
