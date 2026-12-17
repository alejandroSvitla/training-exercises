'use client';

import { type FC, useEffect, useState } from 'react';
import Link from 'next/link';
import { getCategoryIcon, getPriorityColor, getStatusColor } from '@/lib/utils';
import { SortableHeader, type SortOrder } from './SortableHeader';

type SortField = 'id' | 'title' | 'category' | 'priority' | 'status' | 'location';

interface ServiceRequestRow {
  id: string;
  title: string;
  description: string;
  category: string;
  priority: string;
  status: string;
  location: string;
  reportedBy: string;
  createdAt: string;
  updatedAt: string;
}

const COLUMNS: { label: string; field: SortField }[] = [
  { label: 'ID', field: 'id' },
  { label: 'Request', field: 'title' },
  { label: 'Category', field: 'category' },
  { label: 'Priority', field: 'priority' },
  { label: 'Status', field: 'status' },
  { label: 'Location', field: 'location' },
];

export const ServiceRequestsTable: FC = () => {
  const [sortField, setSortField] = useState<SortField | null>(null);
  const [order, setOrder] = useState<SortOrder>('asc');
  const [rows, setRows] = useState<ServiceRequestRow[] | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    const params = new URLSearchParams();
    if (sortField) {
      params.set('sortBy', sortField);
      params.set('sortOrder', order);
    }
    const qs = params.toString();

    setIsLoading(true);
    setError(null);

    fetch(`/api/service-requests${qs ? `?${qs}` : ''}`, { signal: controller.signal })
      .then(async (res) => {
        const body = await res.json().catch(() => null);
        if (!res.ok || !body?.success) {
          throw new Error(body?.error ?? `Request failed (${res.status})`);
        }
        setRows(body.data as ServiceRequestRow[]);
        setIsLoading(false);
      })
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        setError(err instanceof Error ? err.message : 'Failed to load service requests');
        setIsLoading(false);
      });

    return () => controller.abort();
  }, [sortField, order]);

  const handleSort = (field: SortField) => {
    if (field === sortField) {
      setOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setOrder('asc');
    }
  };

  return (
    <div>
      <div className="flex justify-end mb-2">
        <span className="text-sm text-slate-500" aria-live="polite">
          {rows ? `${rows.length} total` : ''}
        </span>
      </div>

      {error && (
        <div role="alert" className="mb-4 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <div
        className="bg-white rounded-lg shadow-sm border overflow-hidden"
        aria-busy={isLoading}
      >
        <table className="min-w-full divide-y divide-slate-200">
          <thead className="bg-slate-50">
            <tr>
              {COLUMNS.map((col) => (
                <SortableHeader
                  key={col.field}
                  label={col.label}
                  field={col.field}
                  activeField={sortField}
                  order={order}
                  onSort={(f) => handleSort(f as SortField)}
                />
              ))}
            </tr>
          </thead>
          <tbody
            className={`divide-y divide-slate-200 transition-opacity ${isLoading && rows ? 'opacity-60' : ''}`}
          >
            {rows === null && isLoading && (
              <tr>
                <td colSpan={COLUMNS.length} className="px-4 py-6 text-center text-sm text-slate-500">
                  Loading service requests…
                </td>
              </tr>
            )}
            {rows !== null && rows.length === 0 && !error && (
              <tr>
                <td colSpan={COLUMNS.length} className="px-4 py-6 text-center text-sm text-slate-500">
                  No service requests found.
                </td>
              </tr>
            )}
            {rows?.map((req) => (
              <tr key={req.id} className="hover:bg-slate-50">
                <td className="px-4 py-3">
                  <Link href={`/service-requests/${req.id}`} className="text-blue-600 hover:underline text-sm font-mono">
                    {req.id}
                  </Link>
                </td>
                <td className="px-4 py-3">
                  <Link href={`/service-requests/${req.id}`} className="text-sm font-medium text-slate-900 hover:text-blue-600">
                    {req.title}
                  </Link>
                </td>
                <td className="px-4 py-3 text-sm text-slate-900">
                  {getCategoryIcon(req.category)} {req.category}
                </td>
                <td className="px-4 py-3">
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${getPriorityColor(req.priority)}`}>
                    {req.priority}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${getStatusColor(req.status)}`}>
                    {req.status}
                  </span>
                </td>
                <td className="px-4 py-3 text-sm text-slate-900">{req.location}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
