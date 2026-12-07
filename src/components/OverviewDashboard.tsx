import { useMemo } from 'react';
import type { BudgetSettings, Expense, ExpenseCategory } from '../types/expense';
import { formatCurrency } from '../utils/storage';
import { BudgetCard } from './BudgetCard';
import { SpendingCharts } from './SpendingCharts';
import { TransactionList } from './TransactionList';

interface OverviewDashboardProps {
  expenses: Expense[];
  budget: BudgetSettings;
  monthKey: string;
  monthLabel: string;
  selectedCategory: ExpenseCategory | 'All';
  onCategoryChange: (cat: ExpenseCategory | 'All') => void;
  onUpdateBudget: (next: BudgetSettings) => void;
  onEditExpense: (expense: Expense) => void;
  onDeleteExpense: (id: string) => void;
  onAddExpense: () => void;
  onNavigateTransactions: () => void;
}

export function OverviewDashboard({
  expenses,
  budget,
  monthKey,
  monthLabel,
  selectedCategory,
  onCategoryChange,
  onUpdateBudget,
  onEditExpense,
  onDeleteExpense,
  onAddExpense,
  onNavigateTransactions,
}: OverviewDashboardProps) {
  const totalSpent = useMemo(
    () => expenses.reduce((sum, item) => sum + item.amount, 0),
    [expenses],
  );

  const remainingBudget = budget.monthlyLimit - totalSpent;
  const averageTransaction = expenses.length > 0 ? totalSpent / expenses.length : 0;

  const topCategory = useMemo(() => {
    if (expenses.length === 0) return null;
    const totals = new Map<ExpenseCategory, number>();
    for (const item of expenses) {
      totals.set(item.category, (totals.get(item.category) ?? 0) + item.amount);
    }
    let best: { category: ExpenseCategory; amount: number } | null = null;
    for (const [category, amount] of totals.entries()) {
      if (!best || amount > best.amount) {
        best = { category, amount };
      }
    }
    return best;
  }, [expenses]);

  const handleSelectChartCategory = (category: ExpenseCategory) => {
    onCategoryChange(selectedCategory === category ? 'All' : category);
  };

  return (
    <div className="space-y-6">
      {/* 4-Column KPI Strip */}
      <section
        aria-label="Monthly spending summary"
        className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4"
      >
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">
            {monthKey === 'all' ? 'Total Recorded Expenses' : 'Total Monthly Expenses'}
          </p>
          <p className="mt-2 text-2xl font-bold text-slate-900 font-mono-num tracking-tight">
            {formatCurrency(totalSpent)}
          </p>
          <p className="mt-1.5 text-xs text-slate-500">
            {monthLabel} · Avg {formatCurrency(averageTransaction)} / tx
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Remaining Budget</p>
          <p
            className={`mt-2 text-2xl font-bold font-mono-num tracking-tight ${
              remainingBudget < 0 ? 'text-red-700' : 'text-emerald-700'
            }`}
          >
            {formatCurrency(remainingBudget)}
          </p>
          <p className="mt-1.5 text-xs text-slate-500 font-mono-num">
            {remainingBudget < 0
              ? `Over limit of ${formatCurrency(budget.monthlyLimit)}`
              : `Out of ${formatCurrency(budget.monthlyLimit)} limit`}
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Transaction Count</p>
          <p className="mt-2 text-2xl font-bold text-slate-900 font-mono-num tracking-tight">
            {expenses.length}
          </p>
          <p className="mt-1.5 text-xs text-slate-500">
            {expenses.length === 1 ? 'Expense logged' : 'Expenses logged'} in {monthLabel}
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Top Category</p>
          <p className="mt-2 text-2xl font-bold text-slate-900 tracking-tight truncate">
            {topCategory ? topCategory.category : '—'}
          </p>
          <p className="mt-1.5 text-xs text-slate-500 font-mono-num">
            {topCategory
              ? `${formatCurrency(topCategory.amount)} (${((topCategory.amount / totalSpent) * 100).toFixed(0)}% of spend)`
              : 'No expenses recorded'}
          </p>
        </div>
      </section>

      {/* Budget Progress & Alerts */}
      <BudgetCard
        totalSpent={totalSpent}
        budget={budget}
        monthLabel={monthLabel}
        isAllMonths={monthKey === 'all'}
        onUpdateBudget={onUpdateBudget}
      />

      {/* Interactive Charts */}
      <SpendingCharts
        expenses={expenses}
        monthKey={monthKey}
        onSelectCategory={handleSelectChartCategory}
        onAddExpense={onAddExpense}
      />

      {/* Recent Transactions */}
      <TransactionList
        expenses={expenses}
        selectedCategory={selectedCategory}
        onCategoryChange={onCategoryChange}
        onEdit={onEditExpense}
        onDelete={onDeleteExpense}
        onAddExpense={onAddExpense}
        compact
        onViewAll={onNavigateTransactions}
      />
    </div>
  );
}
