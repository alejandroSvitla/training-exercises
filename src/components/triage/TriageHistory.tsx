import type { TriageResponse } from '@/types';
import { ConfidenceBadge } from './TriageResultCard';

export interface TriageHistoryEntry {
  id: number;
  description: string;
  result: TriageResponse;
}

interface TriageHistoryProps {
  entries: TriageHistoryEntry[];
  selectedId: number | null;
  onSelect: (entry: TriageHistoryEntry) => void;
}

export function TriageHistory({ entries, selectedId, onSelect }: TriageHistoryProps) {
  return (
    <div className="bg-white rounded-lg shadow-sm border p-6">
      <h2 className="text-sm font-medium text-slate-700 mb-3">
        History (last 10, this session only)
      </h2>
      {entries.length === 0 ? (
        <p className="text-sm text-slate-500">No results yet.</p>
      ) : (
        <ul className="space-y-2">
          {entries.map((entry) => (
            <li key={entry.id}>
              <button
                type="button"
                onClick={() => onSelect(entry)}
                aria-current={entry.id === selectedId ? 'true' : undefined}
                className={`w-full text-left text-sm p-2 rounded border transition-colors hover:bg-slate-50 ${
                  entry.id === selectedId ? 'border-blue-400 bg-blue-50' : 'border-slate-200'
                }`}
              >
                <span className="block text-slate-900 truncate">{entry.description}</span>
                <span className="mt-1 flex items-center gap-2 text-xs text-slate-600">
                  <span className="capitalize">
                    {entry.result.category} · {entry.result.priority}
                  </span>
                  <ConfidenceBadge confidence={entry.result.confidence} />
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
