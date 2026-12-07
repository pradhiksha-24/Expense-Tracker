import { Download, RotateCcw, Trash2 } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import type { BudgetSettings, Expense } from '../types/expense';
import { exportExpensesToCsv, formatCurrency } from '../utils/storage';

interface BudgetSettingsViewProps {
  budget: BudgetSettings;
  expenses: Expense[];
  monthTotalSpent: number;
  monthLabel: string;
  onUpdateBudget: (next: BudgetSettings) => void;
  onRestoreSamples: () => void;
  onClearAll: () => void;
}

export function BudgetSettingsView({
  budget,
  expenses,
  monthTotalSpent,
  monthLabel,
  onUpdateBudget,
  onRestoreSamples,
  onClearAll,
}: BudgetSettingsViewProps) {
  const [monthlyLimit, setMonthlyLimit] = useState(String(budget.monthlyLimit));
  const [alertThreshold, setAlertThreshold] = useState(String(budget.alertThreshold));
  const [error, setError] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState(false);
  const [confirmAction, setConfirmAction] = useState<'restore' | 'clear' | null>(null);

  const handleSave = (e: FormEvent) => {
    e.preventDefault();
    const limitNum = Number(monthlyLimit);
    const thresholdNum = Number(alertThreshold);

    if (!monthlyLimit.trim() || Number.isNaN(limitNum) || limitNum <= 0) {
      setError('Monthly budget must be greater than ₹0.');
      return;
    }
    if (limitNum > 10000000) {
      setError('Monthly budget cannot exceed ₹1,00,00,000.');
      return;
    }
    if (Number.isNaN(thresholdNum) || thresholdNum < 50 || thresholdNum > 100) {
      setError('Alert threshold must be between 50% and 100%.');
      return;
    }

    onUpdateBudget({
      monthlyLimit: Math.round(limitNum * 100) / 100,
      alertThreshold: Math.round(thresholdNum),
    });
    setError(null);
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2500);
  };

  const previewLimit = Number(monthlyLimit) > 0 ? Number(monthlyLimit) : budget.monthlyLimit;
  const previewThreshold =
    Number(alertThreshold) >= 50 && Number(alertThreshold) <= 100
      ? Number(alertThreshold)
      : budget.alertThreshold;

  return (
    <div className="max-w-3xl space-y-6">
      {/* Budget Configuration */}
      <section className="bg-white border border-slate-200 rounded-xl p-6">
        <h2 className="text-base font-semibold text-slate-900">Monthly Budget & Alerts</h2>
        <p className="text-xs text-slate-500 mt-1">
          Configure your monthly spending target in Indian Rupees (₹) and choose when warning alerts trigger.
        </p>

        <form onSubmit={handleSave} noValidate className="mt-6 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label htmlFor="settings-limit" className="block text-sm font-medium text-slate-700 mb-1.5">
                Monthly Budget Limit (₹)
              </label>
              <div className="relative">
                <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-mono-num text-slate-500">
                  ₹
                </span>
                <input
                  id="settings-limit"
                  type="number"
                  min="1"
                  step="any"
                  value={monthlyLimit}
                  onChange={(e) => {
                    setMonthlyLimit(e.target.value);
                    if (error) setError(null);
                  }}
                  className="w-full pl-8 pr-3.5 py-2.5 text-sm font-mono-num bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-600/20 focus:border-emerald-600"
                />
              </div>
              <p className="mt-1.5 text-xs text-slate-500 font-mono-num">
                Current spend ({monthLabel}): {formatCurrency(monthTotalSpent)}
              </p>
            </div>

            <div>
              <label htmlFor="settings-threshold" className="block text-sm font-medium text-slate-700 mb-1.5">
                Warning Alert Threshold ({previewThreshold}%)
              </label>
              <input
                id="settings-threshold"
                type="range"
                min="50"
                max="100"
                step="5"
                value={previewThreshold}
                onChange={(e) => {
                  setAlertThreshold(e.target.value);
                  if (error) setError(null);
                }}
                className="w-full accent-emerald-700 cursor-pointer mt-2"
              />
              <p className="mt-2 text-xs text-slate-500 font-mono-num">
                Warning triggers at {formatCurrency((previewLimit * previewThreshold) / 100)}
              </p>
            </div>
          </div>

          {error && (
            <p role="alert" className="text-xs text-red-600">
              {error}
            </p>
          )}

          <div className="flex items-center gap-3 pt-2">
            <button
              type="submit"
              className="px-5 py-2.5 text-sm font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg transition-colors cursor-pointer"
            >
              Save Budget Settings
            </button>
            {savedNotice && (
              <span className="text-xs font-medium text-emerald-700">
                Budget preferences saved to browser storage.
              </span>
            )}
          </div>
        </form>
      </section>

      {/* Local Data & Export */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
        <div>
          <h2 className="text-base font-semibold text-slate-900">Data Storage & Export</h2>
          <p className="text-xs text-slate-500 mt-1">
            All expenses and budget settings are saved automatically in your browser&apos;s local storage.
          </p>
        </div>

        <div className="divide-y divide-slate-100 border-t border-slate-100">
          {/* CSV Export */}
          <div className="py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <h3 className="text-sm font-medium text-slate-900">Export Expenses to CSV</h3>
              <p className="text-xs text-slate-500 mt-0.5 font-mono-num">
                Download all {expenses.length} saved transactions as a spreadsheet file.
              </p>
            </div>
            <button
              type="button"
              disabled={expenses.length === 0}
              onClick={() => exportExpensesToCsv(expenses)}
              className="inline-flex items-center gap-2 self-start sm:self-auto px-4 py-2 text-xs font-medium text-slate-700 bg-slate-50 hover:bg-slate-100 disabled:opacity-50 disabled:cursor-not-allowed border border-slate-200 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Download CSV</span>
            </button>
          </div>

          {/* Restore Sample Data */}
          <div className="py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <h3 className="text-sm font-medium text-slate-900">Restore Sample Transactions</h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Reset your ledger to the starter sample transactions and default ₹25,000 budget.
              </p>
            </div>
            {confirmAction === 'restore' ? (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onRestoreSamples();
                    setMonthlyLimit('25000');
                    setAlertThreshold('80');
                    setConfirmAction(null);
                  }}
                  className="px-3 py-2 text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg transition-colors cursor-pointer"
                >
                  Confirm Restore
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmAction(null)}
                  className="px-3 py-2 text-xs font-medium text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmAction('restore')}
                className="inline-flex items-center gap-2 self-start sm:self-auto px-4 py-2 text-xs font-medium text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Restore Samples</span>
              </button>
            )}
          </div>

          {/* Clear All */}
          <div className="pt-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <h3 className="text-sm font-medium text-slate-900">Clear All Transactions</h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Remove every recorded expense so you can start tracking from scratch.
              </p>
            </div>
            {confirmAction === 'clear' ? (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onClearAll();
                    setConfirmAction(null);
                  }}
                  className="px-3 py-2 text-xs font-semibold text-white bg-red-600 hover:bg-red-700 rounded-lg transition-colors cursor-pointer"
                >
                  Confirm Clear All
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmAction(null)}
                  className="px-3 py-2 text-xs font-medium text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                type="button"
                disabled={expenses.length === 0}
                onClick={() => setConfirmAction('clear')}
                className="inline-flex items-center gap-2 self-start sm:self-auto px-4 py-2 text-xs font-medium text-red-700 bg-red-50 hover:bg-red-100 disabled:opacity-50 disabled:cursor-not-allowed border border-red-200 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Clear All Data</span>
              </button>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
