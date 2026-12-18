import { type FC } from 'react';
import { getPriorityColor } from '@/lib/utils';

interface PriorityComparisonProps {
  currentPriority: string;
  suggestedPriority: string;
  reasoning: string;
  confidence: number;
}

const badgeClass = 'inline-block text-sm px-3 py-1 rounded-full font-medium';

export const PriorityComparison: FC<PriorityComparisonProps> = ({
  currentPriority,
  suggestedPriority,
  reasoning,
  confidence,
}) => {
  const isSame = currentPriority === suggestedPriority;

  return (
    <section aria-label="Priority comparison" className="space-y-3">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <p className="text-xs font-medium text-slate-500 uppercase mb-1">Current priority</p>
          <span className={`${badgeClass} ${getPriorityColor(currentPriority)}`}>{currentPriority}</span>
        </div>
        <div>
          <p className="text-xs font-medium text-slate-500 uppercase mb-1">AI suggested</p>
          <span className={`${badgeClass} ${getPriorityColor(suggestedPriority)}`}>{suggestedPriority}</span>
        </div>
      </div>
      {isSame && <p className="text-sm text-slate-600">Same priority</p>}
      <div>
        <p className="text-xs font-medium text-slate-500 uppercase mb-1">
          AI reasoning (confidence {Math.round(confidence)}%)
        </p>
        <p className="text-sm text-slate-800">{reasoning}</p>
      </div>
    </section>
  );
};
