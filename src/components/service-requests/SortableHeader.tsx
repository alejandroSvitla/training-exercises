import { type FC } from 'react';

export type SortOrder = 'asc' | 'desc';

interface SortableHeaderProps<F extends string = string> {
  label: string;
  field: F;
  activeField: F | null;
  order: SortOrder;
  onSort: (field: F) => void;
}

export const SortableHeader: FC<SortableHeaderProps> = ({
  label,
  field,
  activeField,
  order,
  onSort,
}) => {
  const isActive = activeField === field;
  const ariaSort = isActive ? (order === 'asc' ? 'ascending' : 'descending') : 'none';
  const name = isActive
    ? `Sort by ${label}, ${order === 'asc' ? 'ascending' : 'descending'}`
    : `Sort by ${label}`;

  return (
    <th
      scope="col"
      aria-sort={ariaSort}
      className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase"
    >
      <button
        type="button"
        onClick={() => onSort(field)}
        aria-label={name}
        className="inline-flex items-center gap-1 rounded uppercase focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-1 hover:text-slate-900"
      >
        {label}
        <span
          aria-hidden="true"
          className={`text-[10px] ${isActive ? 'text-slate-900' : 'text-slate-300'}`}
        >
          {isActive && order === 'desc' ? '▼' : '▲'}
        </span>
      </button>
    </th>
  );
};
