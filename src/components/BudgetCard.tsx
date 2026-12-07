import { AlertTriangle, CheckCircle2, Pencil, ShieldAlert, X } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import type { BudgetSettings } from '../types/expense';
import { formatCurrency } from '../utils/storage';

interface BudgetCardProps {
  totalSpent: number;
  budget: BudgetSettings;
  monthLabel: string;
  isAllMonths: boolean;
  onUpdateBudget: (next: BudgetSettings) => void;
}

export function BudgetCard({
  totalSpent,
  budget,
  monthLabel,
  isAllMonths,
  onUpdateBudget,
}: BudgetCardProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [limitInput, setLimitInput] = useState(String(budget.monthlyLimit));
  const [error, setError] = useState<string | null>(null);

  const effectiveLimit = budget.monthlyLimit;
  const remaining = effectiveLimit - totalSpent;
  const rawPercent = effectiveLimit > 0 ? (totalSpent / effectiveLimit) * 100 : 0;
  const clampedPercent = Math.min(Math.max(rawPercent, 0), 100);

  const isExceeded = totalSpent > effectiveLimit;
  const isWarning = !isExceeded && rawPercent >= budget.alertThreshold;

  const handleOpenEdit = () => {
    setLimitInput(String(budget.monthlyLimit));
    setError(null);
    setIsEditing(true);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const numeric = Number(limitInput);
    if (!limitInput.trim() || Number.isNaN(numeric)) {
      setError('Please enter a valid numeric budget amount.');
      return;
    }
    if (numeric <= 0) {
      setError('Monthly budget must be greater than ₹0.');
      return;
    }
    if (numeric > 10000000) {
      setError('Budget amount cannot exceed ₹1,00,00,000.');
      return;
    }

    onUpdateBudget({
      ...budget,
      monthlyLimit: Math.round(numeric * 100) / 100,
    });
    setIsEditing(false);
    setError(null);
  };

  const barColorClass = isExceeded
    ? 'bg-red-600'
    : isWarning
      ? 'bg-amber-500'
      : 'bg-emerald-600';

  const statusConfig = isExceeded
    ? {
        container: 'bg-red-50 border-red-200 text-red-900',
        icon: <ShieldAlert className="h-4 w-4 shrink-0 text-red-600" aria-hidden="true" />,
        label: 'Budget Exceeded',
        detail: `You have exceeded your monthly budget by ${formatCurrency(Math.abs(remaining))}.`,
      }
    : isWarning
      ? {
          container: 'bg-amber-50 border-amber-200 text-amber-900',
          icon: <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600" aria-hidden="true" />,
          label: 'Approaching Limit',
          detail: `${rawPercent.toFixed(0)}% of your monthly budget used (${formatCurrency(remaining)} remaining).`,
        }
      : {
          container: 'bg-emerald-50 border-emerald-200 text-emerald-950',
          icon: <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />,
          label: 'Within Budget',
          detail: `${rawPercent.toFixed(0)}% of your monthly limit spent. ${formatCurrency(remaining)} available.`,
        };

  return (
    <section
      aria-labelledby="budget-progress-heading"
      className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
            <span>Monthly Budget</span>
            <span aria-hidden="true">·</span>
            <span>{isAllMonths ? 'Compared against monthly limit' : monthLabel}</span>
          </div>
          <h2
            id="budget-progress-heading"
            className="mt-1 text-lg font-semibold text-slate-900 tracking-tight"
          >
            Spending Progress & Budget Alert
          </h2>
        </div>

        {!isEditing ? (
          <button
            type="button"
            onClick={handleOpenEdit}
            className="inline-flex items-center gap-1.5 self-start px-3 py-2 text-xs font-medium text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600"
          >
            <Pencil className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
            <span>Edit Monthly Budget</span>
          </button>
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-col items-end gap-1.5 w-full sm:w-auto">
            <div className="flex items-center gap-2 w-full sm:w-auto">
              <div className="relative flex-1 sm:w-44">
                <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-slate-500 font-mono-num">
                  ₹
                </span>
                <input
                  type="number"
                  step="any"
                  min="1"
                  aria-label="Monthly budget in Rupees"
                  value={limitInput}
                  onChange={(e) => {
                    setLimitInput(e.target.value);
                    if (error) setError(null);
                  }}
                  className="w-full pl-7 pr-3 py-1.5 text-sm font-mono-num bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-600/20 focus:border-emerald-600"
                  autoFocus
                />
              </div>
              <button
                type="submit"
                className="px-3 py-1.5 text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Save
              </button>
              <button
                type="button"
                aria-label="Cancel editing budget"
                onClick={() => {
                  setIsEditing(false);
                  setError(null);
                }}
                className="p-1.5 text-slate-500 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            {error && (
              <p role="alert" className="text-xs text-red-600">
                {error}
              </p>
            )}
          </form>
        )}
      </div>

      {/* Progress Meter */}
      <div className="mt-5">
        <div className="flex flex-wrap items-baseline justify-between gap-2 mb-2 text-sm">
          <div className="flex items-baseline gap-2">
            <span className="font-mono-num text-xl font-semibold text-slate-900">
              {formatCurrency(totalSpent)}
            </span>
            <span className="text-slate-500">
              spent of{' '}
              <span className="font-mono-num font-medium text-slate-700">
                {formatCurrency(effectiveLimit)}
              </span>
            </span>
          </div>
          <span
            className={`font-mono-num text-sm font-semibold ${
              isExceeded ? 'text-red-700' : isWarning ? 'text-amber-700' : 'text-emerald-700'
            }`}
          >
            {rawPercent.toFixed(1)}%
          </span>
        </div>

        <div
          className="relative h-3 w-full bg-slate-100 rounded-full overflow-hidden border border-slate-200/70"
          role="progressbar"
          aria-valuenow={Math.round(rawPercent)}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Monthly budget spent percentage"
        >
          <div
            className={`h-full rounded-full transition-all duration-300 ${barColorClass}`}
            style={{ width: `${clampedPercent}%` }}
          />
          {budget.alertThreshold < 100 && (
            <div
              title={`Alert threshold at ${budget.alertThreshold}%`}
              className="absolute top-0 bottom-0 w-0.5 bg-slate-400/70"
              style={{ left: `${budget.alertThreshold}%` }}
            />
          )}
        </div>

        <div className="mt-2 flex items-center justify-between text-xs text-slate-500 font-mono-num">
          <span>₹0</span>
          <span>
            Alert threshold ({budget.alertThreshold}%):{' '}
            {formatCurrency((effectiveLimit * budget.alertThreshold) / 100)}
          </span>
          <span>{formatCurrency(effectiveLimit)}</span>
        </div>
      </div>

      {/* Explicit Budget Alert Banner */}
      <div
        role="status"
        className={`mt-4 flex items-start sm:items-center gap-3 px-4 py-3 border rounded-lg text-sm ${statusConfig.container}`}
      >
        <div className="mt-0.5 sm:mt-0">{statusConfig.icon}</div>
        <div className="flex flex-col sm:flex-row sm:items-center sm:gap-2">
          <span className="font-semibold whitespace-nowrap">{statusConfig.label}:</span>
          <span className="text-xs sm:text-sm opacity-90">{statusConfig.detail}</span>
        </div>
      </div>
    </section>
  );
}
