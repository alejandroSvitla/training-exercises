'use client';

import { type FC, useCallback, useEffect, useRef, useState } from 'react';
import { getCategoryIcon, getPriorityColor, getStatusColor } from '@/lib/utils';
import { PriorityComparison } from './PriorityComparison';
import type { ServiceRequestRow } from './types';

interface TriageResult {
  category: string;
  priority: string;
  skillLevel: string;
  suggestedResponse: string;
  reasoning: string;
  confidence: number;
}

interface AITriageModalProps {
  request: ServiceRequestRow;
  onClose: () => void;
  onApplied: (updated: ServiceRequestRow) => void;
}

const FOCUSABLE =
  'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])';

export const AITriageModal: FC<AITriageModalProps> = ({ request, onClose, onApplied }) => {
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  const backdropMouseDownRef = useRef(false);
  const isSavingRef = useRef(false);

  const [result, setResult] = useState<TriageResult | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  isSavingRef.current = isSaving;

  // Fetch AI triage
  useEffect(() => {
    const controller = new AbortController();
    setIsLoading(true);
    setError(null);
    setResult(null);

    fetch('/api/ai/triage', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ description: request.description }),
      signal: controller.signal,
    })
      .then(async (res) => {
        const body = await res.json().catch(() => null);
        if (!res.ok || !body?.success) {
          throw new Error(body?.error ?? `Request failed (${res.status})`);
        }
        setResult(body.data as TriageResult);
        setIsLoading(false);
      })
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        setError(err instanceof Error ? err.message : 'AI triage failed');
        setIsLoading(false);
      });

    return () => controller.abort();
  }, [request.description, attempt]);

  // Initial focus, scroll lock, Escape and focus trap
  useEffect(() => {
    closeRef.current?.focus();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        if (!isSavingRef.current) onCloseRef.current();
        return;
      }
      if (e.key !== 'Tab' || !panelRef.current) return;
      const items = Array.from(panelRef.current.querySelectorAll<HTMLElement>(FOCUSABLE));
      if (items.length === 0) {
        e.preventDefault();
        return;
      }
      const first = items[0];
      const last = items[items.length - 1];
      const active = document.activeElement;
      if (!panelRef.current.contains(active)) {
        e.preventDefault();
        first.focus();
      } else if (e.shiftKey && active === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && active === last) {
        e.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  const canApply =
    !!result && !isLoading && !isSaving && !error && result.priority !== request.priority;

  const handleApply = useCallback(async () => {
    if (!result) return;
    isSavingRef.current = true;
    setIsSaving(true);
    setSaveError(null);
    try {
      const res = await fetch(`/api/service-requests/${encodeURIComponent(request.id)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ priority: result.priority }),
      });
      const body = await res.json().catch(() => null);
      if (!res.ok || !body?.success) {
        throw new Error(body?.error ?? `Request failed (${res.status})`);
      }
      onApplied(body.data as ServiceRequestRow);
      onCloseRef.current();
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : 'Failed to apply priority');
      setIsSaving(false);
    }
  }, [result, request.id, onApplied]);

  const titleId = `ai-triage-title-${request.id}`;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      onMouseDown={(e) => {
        backdropMouseDownRef.current = e.target === e.currentTarget;
      }}
      onClick={(e) => {
        const startedOnBackdrop = backdropMouseDownRef.current;
        backdropMouseDownRef.current = false;
        if (e.target === e.currentTarget && startedOnBackdrop && !isSaving) onClose();
      }}
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-lg bg-white p-6 shadow-xl"
      >
        <div className="flex items-start justify-between gap-4 mb-4">
          <h2 id={titleId} className="text-lg font-semibold text-slate-900">
            AI triage: {request.id}
          </h2>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            disabled={isSaving}
            className="rounded-md border border-slate-300 px-3 py-1 text-sm text-slate-700 hover:bg-slate-100 focus:outline-none disabled:cursor-not-allowed disabled:opacity-50 focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-1"
          >
            Close
          </button>
        </div>

        <div className="mb-4 space-y-2">
          <p className="text-sm font-medium text-slate-900">{request.title}</p>
          <p className="text-sm text-slate-700">{request.description}</p>
          <dl className="grid grid-cols-2 gap-2 text-sm">
            <div>
              <dt className="text-xs font-medium text-slate-500 uppercase">Category</dt>
              <dd className="text-slate-900">
                {getCategoryIcon(request.category)} {request.category}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-slate-500 uppercase">Location</dt>
              <dd className="text-slate-900">{request.location}</dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-slate-500 uppercase">Priority</dt>
              <dd>
                <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${getPriorityColor(request.priority)}`}>
                  {request.priority}
                </span>
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-slate-500 uppercase">Status</dt>
              <dd>
                <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${getStatusColor(request.status)}`}>
                  {request.status}
                </span>
              </dd>
            </div>
          </dl>
        </div>

        <div className="border-t pt-4" aria-busy={isLoading}>
          <div role="status" aria-live="polite">
            {isLoading && <p className="text-sm text-slate-600">Asking the AI…</p>}
            {result && !isLoading && !error && (
              <p className="sr-only">
                AI suggests {result.priority} priority (current: {request.priority}),{' '}
                {result.confidence}% confidence.
              </p>
            )}
          </div>
          {error && (
            <div className="space-y-2">
              <p role="alert" className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
                {error}
              </p>
              <button
                type="button"
                onClick={() => setAttempt((n) => n + 1)}
                className="rounded-md border border-slate-300 px-3 py-1 text-sm text-slate-700 hover:bg-slate-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-1"
              >
                Retry
              </button>
            </div>
          )}
          {result && !isLoading && !error && (
            <PriorityComparison
              currentPriority={request.priority}
              suggestedPriority={result.priority}
              reasoning={result.reasoning}
              confidence={result.confidence}
            />
          )}
        </div>

        {saveError && (
          <p role="alert" className="mt-4 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
            {saveError}
          </p>
        )}

        <div className="mt-6 flex justify-end">
          <button
            type="button"
            onClick={handleApply}
            disabled={!canApply}
            className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isSaving ? 'Applying…' : 'Apply AI priority'}
          </button>
        </div>
      </div>
    </div>
  );
};
