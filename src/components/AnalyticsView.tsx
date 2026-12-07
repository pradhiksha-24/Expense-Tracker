import { useMemo } from 'react';
import { CATEGORY_ICONS, CATEGORY_META, EXPENSE_CATEGORIES } from '../constants/categories';
import type { Expense, ExpenseCategory } from '../types/expense';
import { formatCurrency, formatDisplayDate } from '../utils/storage';
import { SpendingCharts } from './SpendingCharts';

interface AnalyticsViewProps {
  expenses: Expense[];
  monthKey: string;
  monthLabel: string;
  onFilterByCategory: (category: ExpenseCategory) => void;
  onAddExpense: () => void;
}

export function AnalyticsView({
  expenses,
  monthKey,
  monthLabel,
  onFilterByCategory,
  onAddExpense,
}: AnalyticsViewProps) {
  const totalSpent = useMemo(
    () => expenses.reduce((sum, item) => sum + item.amount, 0),
    [expenses],
  );

  const categoryRows = useMemo(() => {
    return EXPENSE_CATEGORIES.map((category) => {
      const items = expenses.filter((item) => item.category === category);
      const amount = items.reduce((sum, item) => sum + item.amount, 0);
      const avg = items.length > 0 ? amount / items.length : 0;
      const share = totalSpent > 0 ? (amount / totalSpent) * 100 : 0;
      return {
        category,
        count: items.length,
        amount,
        avg,
        share,
        color: CATEGORY_META[category].color,
        description: CATEGORY_META[category].description,
      };
    }).sort((a, b) => b.amount - a.amount);
  }, [expenses, totalSpent]);

  const topExpenses = useMemo(
    () => [...expenses].sort((a, b) => b.amount - a.amount).slice(0, 5),
    [expenses],
  );

  return (
    <div className="space-y-6">
      <SpendingCharts
        expenses={expenses}
        monthKey={monthKey}
        onSelectCategory={onFilterByCategory}
        onAddExpense={onAddExpense}
      />

      {expenses.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Category Ledger */}
          <section className="lg:col-span-7 bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200">
              <h2 className="text-base font-semibold text-slate-900">Category Summary</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Detailed spending breakdown across categories for {monthLabel}
              </p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-medium text-slate-500">
                    <th className="py-3 pl-6 pr-3">Category</th>
                    <th className="py-3 px-3 text-right">Count</th>
                    <th className="py-3 px-3 text-right">Avg / Tx</th>
                    <th className="py-3 px-3 text-right">Share</th>
                    <th className="py-3 pl-3 pr-6 text-right">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {categoryRows.map((row) => {
                    const Icon = CATEGORY_ICONS[row.category];
                    return (
                      <tr key={row.category} className="hover:bg-slate-50/80 transition-colors">
                        <td className="py-3 pl-6 pr-3">
                          <button
                            type="button"
                            onClick={() => row.count > 0 && onFilterByCategory(row.category)}
                            className={`flex items-center gap-2.5 text-left ${
                              row.count > 0
                                ? 'cursor-pointer hover:text-emerald-700'
                                : 'cursor-default opacity-60'
                            }`}
                          >
                            <Icon className="h-4 w-4 text-slate-400 shrink-0" aria-hidden="true" />
                            <div>
                              <div className="font-medium text-slate-900">{row.category}</div>
                              <div className="text-[11px] text-slate-500 hidden sm:block">
                                {row.description}
                              </div>
                            </div>
                          </button>
                        </td>
                        <td className="py-3 px-3 text-right font-mono-num text-xs text-slate-600">
                          {row.count}
                        </td>
                        <td className="py-3 px-3 text-right font-mono-num text-xs text-slate-600">
                          {formatCurrency(row.avg)}
                        </td>
                        <td className="py-3 px-3 text-right font-mono-num text-xs text-slate-600">
                          {row.share.toFixed(1)}%
                        </td>
                        <td className="py-3 pl-3 pr-6 text-right font-mono-num font-semibold text-slate-900">
                          {formatCurrency(row.amount)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>

          {/* Largest Single Expenses */}
          <section className="lg:col-span-5 bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200">
              <h2 className="text-base font-semibold text-slate-900">Largest Expenses</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Top individual transactions during {monthLabel}
              </p>
            </div>
            <ul className="divide-y divide-slate-100">
              {topExpenses.map((item, idx) => (
                <li
                  key={item.id}
                  className="px-6 py-3.5 flex items-center justify-between gap-3 hover:bg-slate-50/70 transition-colors"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-mono-num text-xs text-slate-400">
                        0{idx + 1}.
                      </span>
                      <span className="text-sm font-medium text-slate-900 truncate">
                        {item.title}
                      </span>
                    </div>
                    <div className="mt-0.5 pl-6 text-xs text-slate-500">
                      <span>{item.category}</span>
                      <span aria-hidden="true"> · </span>
                      <span className="font-mono-num">{formatDisplayDate(item.date)}</span>
                    </div>
                  </div>
                  <div className="font-mono-num text-sm font-semibold text-slate-900 shrink-0">
                    {formatCurrency(item.amount)}
                  </div>
                </li>
              ))}
            </ul>
          </section>
        </div>
      )}
    </div>
  );
}
