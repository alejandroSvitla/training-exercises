import { forwardRef, type ButtonHTMLAttributes } from 'react';

interface TriageButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'type' | 'aria-label'> {
  requestId: string;
}

export const TriageButton = forwardRef<HTMLButtonElement, TriageButtonProps>(
  ({ requestId, className, ...props }, ref) => (
    <button
      ref={ref}
      type="button"
      aria-label={`AI triage for ${requestId}`}
      title="AI triage"
      className={`inline-flex h-8 w-8 items-center justify-center rounded-md border border-slate-200 text-base hover:bg-slate-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-1 ${className ?? ''}`}
      {...props}
    >
      <span aria-hidden="true">✨</span>
    </button>
  ),
);

TriageButton.displayName = 'TriageButton';
