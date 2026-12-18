import type { TriageResponse } from '@/types';
import { getCategoryIcon, getPriorityColor } from '@/lib/utils';

export type ConfidenceLevel = 'High' | 'Medium' | 'Low';

export function getConfidenceLevel(confidence: number): ConfidenceLevel {
  if (confidence >= 80) return 'High';
  if (confidence >= 50) return 'Medium';
  return 'Low';
}

const CONFIDENCE_STYLES: Record<ConfidenceLevel, string> = {
  High: 'bg-green-100 text-green-800',
  Medium: 'bg-yellow-100 text-yellow-800',
  Low: 'bg-red-100 text-red-800',
};

export function ConfidenceBadge({ confidence }: { confidence: number }) {
  const level = getConfidenceLevel(confidence);
  return (
    <span
      className={`text-xs px-2 py-0.5 rounded-full font-medium ${CONFIDENCE_STYLES[level]}`}
    >
      {level} ({confidence}%)
    </span>
  );
}

interface TriageResultCardProps {
  result: TriageResponse;
  title?: string;
}

export function TriageResultCard({ result, title = 'Triage Result' }: TriageResultCardProps) {
  return (
    <div className="bg-white rounded-lg shadow-sm border p-6 space-y-4">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-lg font-semibold text-slate-900">{title}</h2>
        {result.cached && (
          <span className="text-xs px-2 py-0.5 rounded-full font-medium bg-slate-100 text-slate-700">
            Cached
          </span>
        )}
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="bg-slate-50 rounded-lg p-3">
          <p className="text-xs text-slate-500 mb-1">Category</p>
          <p className="font-medium text-slate-900">
            {getCategoryIcon(result.category)} {result.category}
          </p>
        </div>
        <div className="bg-slate-50 rounded-lg p-3">
          <p className="text-xs text-slate-500 mb-1">Priority</p>
          <span
            className={`text-xs px-2 py-0.5 rounded-full font-medium ${getPriorityColor(result.priority)}`}
          >
            {result.priority}
          </span>
        </div>
        <div className="bg-slate-50 rounded-lg p-3">
          <p className="text-xs text-slate-500 mb-1">Skill Level</p>
          <p className="font-medium capitalize text-slate-900">{result.skillLevel}</p>
        </div>
        <div className="bg-slate-50 rounded-lg p-3">
          <p className="text-xs text-slate-500 mb-1">AI confidence (its own estimate)</p>
          <ConfidenceBadge confidence={result.confidence} />
        </div>
      </div>

      <div>
        <p className="text-xs text-slate-500 mb-1">AI Reasoning</p>
        <p className="text-sm text-slate-900 bg-slate-50 rounded-lg p-3">{result.reasoning}</p>
      </div>

      <div>
        <p className="text-xs text-slate-500 mb-1">Suggested Customer Response</p>
        <div className="text-sm text-slate-900 bg-blue-50 border border-blue-100 rounded-lg p-3 italic">
          {result.suggestedResponse}
        </div>
      </div>
    </div>
  );
}
