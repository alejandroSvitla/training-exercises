'use client';

import { type FC, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { getCategoryIcon, getPriorityColor, getStatusColor } from '@/lib/utils';
import { SortableHeader, type SortOrder } from './SortableHeader';
import { TriageButton } from './TriageButton';
import { AITriageModal } from './AITriageModal';
import type { ServiceRequestRow } from './types';

export type { ServiceRequestRow };

type SortField = 'id' | 'title' | 'category' | 'priority' | 'status' | 'location';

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
  // Keep only the id so the modal always reads the latest row from `rows`.
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selectedRequest = rows?.find((r) => r.id === selectedId) ?? null;
  const triggerRef = useRef<HTMLButtonElement | null>(null);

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
        const fresh = body.data as ServiceRequestRow[];
        // A GET that started before a PATCH can resolve after it: keep the
        // newer copy of each row (ISO timestamps compare lexicographically).
        setRows((prev) => {
          if (!prev) return fresh;
          const current = new Map(prev.map((r) => [r.id, r]));
          return fresh.map((r) => {
            const local = current.get(r.id);
            return local && local.updatedAt > r.updatedAt ? local : r;
          });
        });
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

  const handleCloseModal = () => {
    setSelectedId(null);
    triggerRef.current?.focus();
  };

  const handleApplied = (updated: ServiceRequestRow) => {
    setRows((prev) => (prev ? prev.map((r) => (r.id === updated.id ? updated : r)) : prev));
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
              <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">
                AI
              </th>
            </tr>
          </thead>
          <tbody
            className={`divide-y divide-slate-200 transition-opacity ${isLoading && rows ? 'opacity-60' : ''}`}
          >
            {rows === null && isLoading && (
              <tr>
                <td colSpan={COLUMNS.length + 1} className="px-4 py-6 text-center text-sm text-slate-500">
                  Loading service requests…
                </td>
              </tr>
            )}
            {rows !== null && rows.length === 0 && !error && (
              <tr>
                <td colSpan={COLUMNS.length + 1} className="px-4 py-6 text-center text-sm text-slate-500">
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
                <td className="px-4 py-3">
                  <TriageButton
                    requestId={req.id}
                    onClick={(e) => {
                      triggerRef.current = e.currentTarget;
                      setSelectedId(req.id);
                    }}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {selectedRequest && (
        <AITriageModal
          request={selectedRequest}
          onClose={handleCloseModal}
          onApplied={handleApplied}
        />
      )}
    </div>
  );
};
