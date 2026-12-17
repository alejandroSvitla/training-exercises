'use client';

import { useRef, useState } from 'react';
import type { BatchTriageItem, TriageResponse } from '@/types';
import { TriageResultCard } from '@/components/triage/TriageResultCard';
import { TriageHistory, type TriageHistoryEntry } from '@/components/triage/TriageHistory';

// Mirrors MAX_BATCH_SIZE in src/lib/triage-schemas.ts. Not imported: that file
// pulls zod into the client bundle.
const MAX_BATCH_SIZE = 10;
const HISTORY_SIZE = 10;

type Mode = 'single' | 'batch';

type Panel =
  | { kind: 'single'; entry: TriageHistoryEntry }
  | { kind: 'batch'; rows: { description: string; item: BatchTriageItem }[] };

export default function AITriagePage() {
  const [mode, setMode] = useState<Mode>('single');
  const [description, setDescription] = useState('');
  const [batchText, setBatchText] = useState('');
  const [panel, setPanel] = useState<Panel | null>(null);
  const [history, setHistory] = useState<TriageHistoryEntry[]>([]);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const nextId = useRef(1);

  const batchLines = batchText
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
  const overLimit = batchLines.length > MAX_BATCH_SIZE;

  const addToHistory = (items: { description: string; result: TriageResponse }[]) => {
    const entries = items.map((i) => ({ ...i, id: nextId.current++ }));
    setHistory((prev) => [...[...entries].reverse(), ...prev].slice(0, HISTORY_SIZE));
    return entries;
  };

  const post = async (url: string, body: unknown) => {
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    return response.json();
  };

  const handleTriage = async () => {
    if (!description.trim()) return;

    setLoading(true);
    setError(null);
    setPanel(null);
    setSelectedId(null);

    try {
      const data = await post('/api/ai/triage', { description });

      if (!data.success) {
        setError(data.error || 'Triage failed');
        return;
      }

      const [entry] = addToHistory([{ description: description.trim(), result: data.data }]);
      setPanel({ kind: 'single', entry });
      setSelectedId(entry.id);
    } catch {
      setError('Failed to connect to AI service. Make sure GROQ_API_KEY is set in .env.local');
    } finally {
      setLoading(false);
    }
  };

  const handleBatch = async () => {
    if (batchLines.length === 0 || overLimit) return;

    setLoading(true);
    setError(null);
    setPanel(null);
    setSelectedId(null);

    try {
      const data = await post('/api/ai/triage/batch', { descriptions: batchLines });

      if (!data.success) {
        setError(data.error || 'Batch triage failed');
        return;
      }

      const items: BatchTriageItem[] = data.data;
      const rows = items.map((item, i) => ({ description: batchLines[i], item }));
      addToHistory(
        rows.flatMap((r) =>
          r.item.success ? [{ description: r.description, result: r.item.data }] : []
        )
      );
      setPanel({ kind: 'batch', rows });
    } catch {
      setError('Failed to connect to AI service. Make sure GROQ_API_KEY is set in .env.local');
    } finally {
      setLoading(false);
    }
  };

  const handleSelect = (entry: TriageHistoryEntry) => {
    setError(null);
    setPanel({ kind: 'single', entry });
    setSelectedId(entry.id);
  };

  const exampleRequests = [
    "Water is flooding the server room from a burst pipe above. Electrical equipment at risk.",
    "The thermostat in conference room 3B seems miscalibrated. Room temperature reads 68°F but feels much warmer.",
    "Need to install a new badge reader at the loading dock entrance. Not urgent — planning for next month.",
    "Smoke detector in stairwell B keeps triggering false alarms at 3 AM. Building security has to respond each time.",
  ];

  const modeButton = (value: Mode, label: string) => (
    <button
      type="button"
      aria-pressed={mode === value}
      onClick={() => {
        setMode(value);
        setError(null);
      }}
      className={`px-3 py-1.5 text-sm font-medium rounded-md border transition-colors ${
        mode === value
          ? 'bg-blue-600 text-white border-blue-600'
          : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
      }`}
    >
      {label}
    </button>
  );

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-900 mb-2">🤖 AI Service Request Triage</h1>
      <p className="text-slate-600 mb-6">
        Powered by Groq. Enter a service request description and AI will automatically categorize,
        prioritize, and suggest a response.
      </p>

      <div className="grid gap-6 lg:grid-cols-2">
        <div>
          <div className="bg-white rounded-lg shadow-sm border p-6">
            <div role="group" aria-label="Triage mode" className="flex gap-2 mb-4">
              {modeButton('single', 'Single request')}
              {modeButton('batch', 'Batch')}
            </div>

            {mode === 'single' ? (
              <>
                <label
                  htmlFor="triage-description"
                  className="block text-sm font-medium text-slate-700 mb-2"
                >
                  Service Request Description
                </label>
                <textarea
                  id="triage-description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={6}
                  className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Describe the service request..."
                />
                <button
                  type="button"
                  onClick={handleTriage}
                  disabled={loading || !description.trim()}
                  className="mt-3 w-full bg-blue-600 text-white py-2 px-4 rounded-md font-medium text-sm hover:bg-blue-700 disabled:bg-slate-300 disabled:cursor-not-allowed transition-colors"
                >
                  {loading ? '🔄 Analyzing...' : '🤖 Triage with AI'}
                </button>
              </>
            ) : (
              <>
                <label
                  htmlFor="triage-batch"
                  className="block text-sm font-medium text-slate-700 mb-2"
                >
                  Service Request Descriptions (one per line)
                </label>
                <textarea
                  id="triage-batch"
                  value={batchText}
                  onChange={(e) => setBatchText(e.target.value)}
                  rows={8}
                  aria-describedby="triage-batch-count"
                  className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder={'One description per line.\nBlank lines are ignored.'}
                />
                <p
                  id="triage-batch-count"
                  className={`mt-1 text-xs ${overLimit ? 'text-red-700 font-medium' : 'text-slate-500'}`}
                >
                  {batchLines.length} / {MAX_BATCH_SIZE} descriptions
                  {overLimit && ` - remove ${batchLines.length - MAX_BATCH_SIZE} to continue`}
                </p>
                <button
                  type="button"
                  onClick={handleBatch}
                  disabled={loading || batchLines.length === 0 || overLimit}
                  className="mt-3 w-full bg-blue-600 text-white py-2 px-4 rounded-md font-medium text-sm hover:bg-blue-700 disabled:bg-slate-300 disabled:cursor-not-allowed transition-colors"
                >
                  {loading ? '🔄 Analyzing...' : '🤖 Triage batch with AI'}
                </button>
              </>
            )}

            <div role="alert">
              {error && (
                <div className="mt-3 p-3 bg-red-50 border border-red-200 rounded-md text-sm text-red-700">
                  {error}
                </div>
              )}
            </div>
          </div>

          <div className="mt-4 bg-white rounded-lg shadow-sm border p-6">
            <h3 className="text-sm font-medium text-slate-700 mb-3">Try these examples:</h3>
            <div className="space-y-2">
              {exampleRequests.map((example, i) => (
                <button
                  type="button"
                  key={i}
                  onClick={() => {
                    if (mode === 'single') setDescription(example);
                    else setBatchText((prev) => (prev.trim() ? `${prev.replace(/\n+$/, '')}\n${example}` : example));
                  }}
                  className="w-full text-left text-sm text-slate-600 p-2 rounded hover:bg-slate-50 border border-transparent hover:border-slate-200 transition-colors"
                >
                  &quot;{example}&quot;
                </button>
              ))}
            </div>
          </div>

          <div className="mt-4">
            <TriageHistory entries={history} selectedId={selectedId} onSelect={handleSelect} />
          </div>
        </div>

        <div aria-live="polite">
          {panel?.kind === 'single' ? (
            <div className="space-y-2">
              <p className="text-xs text-slate-500">
                Request: <span className="text-slate-700">{panel.entry.description}</span>
              </p>
              <TriageResultCard result={panel.entry.result} />
            </div>
          ) : panel?.kind === 'batch' ? (
            <div className="space-y-4">
              <h2 className="text-lg font-semibold text-slate-900">
                Batch results ({panel.rows.filter((r) => r.item.success).length} of{' '}
                {panel.rows.length} succeeded)
              </h2>
              <ol className="space-y-4">
                {panel.rows.map((row, i) => (
                  <li key={i}>
                    <p className="text-xs text-slate-500 mb-1">
                      {i + 1}. <span className="text-slate-700">{row.description}</span>
                    </p>
                    {row.item.success ? (
                      <TriageResultCard result={row.item.data} title="Triage Result" />
                    ) : (
                      <div className="p-3 bg-red-50 border border-red-200 rounded-md text-sm text-red-700">
                        Failed: {row.item.error}
                      </div>
                    )}
                  </li>
                ))}
              </ol>
            </div>
          ) : (
            <div className="bg-slate-100 rounded-lg p-8 text-center text-slate-500">
              <span className="text-4xl block mb-3">🤖</span>
              <p>Enter a service request description and click &quot;Triage with AI&quot; to see the result.</p>
              <p className="text-xs mt-2">Requires GROQ_API_KEY in .env.local</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
