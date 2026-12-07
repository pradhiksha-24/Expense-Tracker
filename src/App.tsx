import {
  BarChart3,
  ChevronLeft,
  ChevronRight,
  LayoutDashboard,
  ListOrdered,
  Menu,
  Plus,
  Settings2,
  Wallet,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { AnalyticsView } from './components/AnalyticsView';
import { BudgetSettingsView } from './components/BudgetSettingsView';
import { ExpenseFormModal, type ExpenseFormValues } from './components/ExpenseFormModal';
import { OverviewDashboard } from './components/OverviewDashboard';
import { TransactionList } from './components/TransactionList';
import type { BudgetSettings, Expense, ExpenseCategory, ViewTab } from './types/expense';
import {
  createSampleExpenses,
  DEFAULT_BUDGET,
  formatCurrency,
  formatMonthLabel,
  getCurrentMonthKey,
  loadBudgetSettings,
  loadExpenses,
  saveBudgetSettings,
  saveExpenses,
  shiftMonthKey,
} from './utils/storage';

const NAV_ITEMS: Array<{ id: ViewTab; label: string; icon: typeof LayoutDashboard }> = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'transactions', label: 'Transactions', icon: ListOrdered },
  { id: 'analytics', label: 'Analytics', icon: BarChart3 },
  { id: 'budget', label: 'Budget & Data', icon: Settings2 },
];

export default function App() {
  const [expenses, setExpenses] = useState<Expense[]>(() => loadExpenses());
  const [budget, setBudget] = useState<BudgetSettings>(() => loadBudgetSettings());
  const [activeTab, setActiveTab] = useState<ViewTab>('overview');
  const [selectedMonth, setSelectedMonth] = useState<string>(() => getCurrentMonthKey());
  const [selectedCategory, setSelectedCategory] = useState<ExpenseCategory | 'All'>('All');

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    saveExpenses(expenses);
  }, [expenses]);

  useEffect(() => {
    saveBudgetSettings(budget);
  }, [budget]);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = setTimeout(() => setToastMessage(null), 2800);
    return () => clearTimeout(timer);
  }, [toastMessage]);

  const monthFilteredExpenses = useMemo(() => {
    if (selectedMonth === 'all') return expenses;
    return expenses.filter((item) => item.date.startsWith(selectedMonth));
  }, [expenses, selectedMonth]);

  const monthTotalSpent = useMemo(
    () => monthFilteredExpenses.reduce((sum, item) => sum + item.amount, 0),
    [monthFilteredExpenses],
  );

  const monthLabel = formatMonthLabel(selectedMonth);

  const openAddModal = () => {
    setEditingExpense(null);
    setIsModalOpen(true);
  };

  const openEditModal = (expense: Expense) => {
    setEditingExpense(expense);
    setIsModalOpen(true);
  };

  const handleFormSubmit = (values: ExpenseFormValues) => {
    if (editingExpense) {
      setExpenses((prev) =>
        prev.map((item) =>
          item.id === editingExpense.id
            ? {
                ...item,
                ...values,
              }
            : item,
        ),
      );
      setToastMessage(`Updated "${values.title}"`);
    } else {
      const newExpense: Expense = {
        id:
          typeof crypto !== 'undefined' && crypto.randomUUID
            ? crypto.randomUUID()
            : `exp-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        ...values,
        createdAt: Date.now(),
      };
      setExpenses((prev) => [newExpense, ...prev]);

      // Ensure user immediately sees the newly added expense in the active month view
      const expenseMonth = values.date.slice(0, 7);
      if (selectedMonth !== 'all' && selectedMonth !== expenseMonth) {
        setSelectedMonth(expenseMonth);
      }
      setToastMessage(`Added "${values.title}" (${formatCurrency(values.amount)})`);
    }

    setIsModalOpen(false);
    setEditingExpense(null);
  };

  const handleDeleteExpense = (id: string) => {
    const target = expenses.find((item) => item.id === id);
    setExpenses((prev) => prev.filter((item) => item.id !== id));
    if (target) {
      setToastMessage(`Deleted "${target.title}"`);
    }
  };

  const handleUpdateBudget = (next: BudgetSettings) => {
    setBudget(next);
    setToastMessage(`Monthly budget updated to ${formatCurrency(next.monthlyLimit)}`);
  };

  const handleRestoreSamples = () => {
    const samples = createSampleExpenses();
    setExpenses(samples);
    setBudget(DEFAULT_BUDGET);
    setSelectedMonth(getCurrentMonthKey());
    setSelectedCategory('All');
    setToastMessage('Restored sample transactions and default budget.');
  };

  const handleClearAll = () => {
    setExpenses([]);
    setSelectedCategory('All');
    setToastMessage('Cleared all transactions.');
  };

  const handleFilterCategoryFromAnalytics = (category: ExpenseCategory) => {
    setSelectedCategory(category);
    setActiveTab('transactions');
  };

  const currentTabTitle =
    NAV_ITEMS.find((item) => item.id === activeTab)?.label ?? 'Overview';

  const budgetUsagePct =
    budget.monthlyLimit > 0 ? Math.round((monthTotalSpent / budget.monthlyLimit) * 100) : 0;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col lg:flex-row">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 bg-white border-r border-slate-200 z-30">
        <div className="h-16 px-6 flex items-center gap-2.5 border-b border-slate-200">
          <div className="h-8 w-8 rounded-lg bg-emerald-700 text-white flex items-center justify-center shrink-0">
            <Wallet className="h-4 w-4" aria-hidden="true" />
          </div>
          <span className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap">
            SpendSmart
          </span>
        </div>

        <nav className="flex-1 px-3 py-5 space-y-1" aria-label="Primary navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 text-sm font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                  isActive
                    ? 'bg-emerald-50 text-emerald-800'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <Icon
                  className={`h-4 w-4 shrink-0 ${
                    isActive ? 'text-emerald-700' : 'text-slate-400'
                  }`}
                  aria-hidden="true"
                />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-200">
          <div className="bg-slate-50 border border-slate-200 rounded-lg p-3.5">
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>{selectedMonth === 'all' ? 'All Time' : monthLabel}</span>
              <span className="font-mono-num font-semibold text-slate-700">
                {budgetUsagePct}%
              </span>
            </div>
            <div className="mt-2 h-1.5 w-full bg-slate-200 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-300 ${
                  budgetUsagePct > 100
                    ? 'bg-red-600'
                    : budgetUsagePct >= budget.alertThreshold
                      ? 'bg-amber-500'
                      : 'bg-emerald-600'
                }`}
                style={{ width: `${Math.min(budgetUsagePct, 100)}%` }}
              />
            </div>
            <div className="mt-2 text-xs font-mono-num text-slate-700">
              {formatCurrency(monthTotalSpent)}{' '}
              <span className="text-slate-400">/ {formatCurrency(budget.monthlyLimit)}</span>
            </div>
          </div>
        </div>
      </aside>

      {/* Mobile Navigation Drawer */}
      {isMobileNavOpen && (
        <div
          className="fixed inset-0 z-40 lg:hidden bg-slate-900/40"
          onClick={() => setIsMobileNavOpen(false)}
        >
          <aside
            className="w-64 h-full bg-white border-r border-slate-200 flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="h-14 px-5 flex items-center justify-between border-b border-slate-200">
              <div className="flex items-center gap-2.5">
                <div className="h-7 w-7 rounded-lg bg-emerald-700 text-white flex items-center justify-center">
                  <Wallet className="h-4 w-4" aria-hidden="true" />
                </div>
                <span className="font-display text-base font-bold text-slate-900">
                  SpendSmart
                </span>
              </div>
              <button
                type="button"
                aria-label="Close navigation menu"
                onClick={() => setIsMobileNavOpen(false)}
                className="p-2 text-slate-500 hover:text-slate-800 rounded-lg cursor-pointer"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
            <nav className="flex-1 p-3 space-y-1" aria-label="Mobile navigation">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setActiveTab(item.id);
                      setIsMobileNavOpen(false);
                    }}
                    className={`w-full flex items-center gap-3 px-3.5 py-3 text-sm font-medium rounded-lg transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-emerald-50 text-emerald-800'
                        : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                    }`}
                  >
                    <Icon
                      className={`h-4 w-4 ${isActive ? 'text-emerald-700' : 'text-slate-400'}`}
                      aria-hidden="true"
                    />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        {/* Top Header */}
        <header className="sticky top-0 z-20 h-14 sm:h-16 bg-white/95 backdrop-blur-xs border-b border-slate-200 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              aria-label="Open navigation menu"
              onClick={() => setIsMobileNavOpen(true)}
              className="lg:hidden p-2 -ml-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>
            <h1 className="text-base sm:text-lg font-semibold text-slate-900 truncate">
              {currentTabTitle}
            </h1>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={openAddModal}
              className="inline-flex items-center gap-1.5 px-3.5 sm:px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Add Expense</span>
            </button>
          </div>
        </header>

        {/* Workspace Toolbar (Month Selector) */}
        <div className="px-4 sm:px-6 lg:px-8 pt-5 pb-1">
          <div className="max-w-6xl mx-auto flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <p className="text-xs sm:text-sm text-slate-500">
              Viewing expenses for{' '}
              <span className="font-semibold text-slate-800">{monthLabel}</span>
            </p>

            <div className="flex items-center gap-2 self-start sm:self-auto">
              <div className="inline-flex items-center bg-white border border-slate-200 rounded-lg p-0.5">
                <button
                  type="button"
                  aria-label="Previous month"
                  onClick={() =>
                    setSelectedMonth((prev) =>
                      prev === 'all'
                        ? shiftMonthKey(getCurrentMonthKey(), -1)
                        : shiftMonthKey(prev, -1),
                    )
                  }
                  className="p-1.5 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-md transition-colors cursor-pointer"
                >
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                </button>
                <span className="px-3 text-xs font-medium text-slate-800 whitespace-nowrap min-w-[120px] text-center">
                  {monthLabel}
                </span>
                <button
                  type="button"
                  aria-label="Next month"
                  onClick={() =>
                    setSelectedMonth((prev) =>
                      prev === 'all'
                        ? getCurrentMonthKey()
                        : shiftMonthKey(prev, 1),
                    )
                  }
                  className="p-1.5 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-md transition-colors cursor-pointer"
                >
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              <button
                type="button"
                onClick={() =>
                  setSelectedMonth((prev) =>
                    prev === 'all' ? getCurrentMonthKey() : 'all',
                  )
                }
                className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  selectedMonth === 'all'
                    ? 'bg-emerald-700 border-emerald-700 text-white'
                    : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}
              >
                {selectedMonth === 'all' ? 'Current Month' : 'All Months'}
              </button>
            </div>
          </div>
        </div>

        {/* Main Viewport */}
        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-5">
          <div className="max-w-6xl mx-auto">
            {activeTab === 'overview' && (
              <OverviewDashboard
                expenses={monthFilteredExpenses}
                budget={budget}
                monthKey={selectedMonth}
                monthLabel={monthLabel}
                selectedCategory={selectedCategory}
                onCategoryChange={setSelectedCategory}
                onUpdateBudget={handleUpdateBudget}
                onEditExpense={openEditModal}
                onDeleteExpense={handleDeleteExpense}
                onAddExpense={openAddModal}
                onNavigateTransactions={() => setActiveTab('transactions')}
              />
            )}

            {activeTab === 'transactions' && (
              <TransactionList
                expenses={monthFilteredExpenses}
                selectedCategory={selectedCategory}
                onCategoryChange={setSelectedCategory}
                onEdit={openEditModal}
                onDelete={handleDeleteExpense}
                onAddExpense={openAddModal}
              />
            )}

            {activeTab === 'analytics' && (
              <AnalyticsView
                expenses={monthFilteredExpenses}
                monthKey={selectedMonth}
                monthLabel={monthLabel}
                onFilterByCategory={handleFilterCategoryFromAnalytics}
                onAddExpense={openAddModal}
              />
            )}

            {activeTab === 'budget' && (
              <BudgetSettingsView
                budget={budget}
                expenses={expenses}
                monthTotalSpent={monthTotalSpent}
                monthLabel={monthLabel}
                onUpdateBudget={handleUpdateBudget}
                onRestoreSamples={handleRestoreSamples}
                onClearAll={handleClearAll}
              />
            )}
          </div>
        </main>
      </div>

      {/* Add / Edit Expense Modal */}
      <ExpenseFormModal
        isOpen={isModalOpen}
        editingExpense={editingExpense}
        onClose={() => {
          setIsModalOpen(false);
          setEditingExpense(null);
        }}
        onSubmit={handleFormSubmit}
      />

      {/* Action Feedback Toast */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 flex items-center gap-2.5 bg-slate-900 text-white text-xs font-medium px-4 py-2.5 rounded-lg shadow-lg"
        >
          <span>{toastMessage}</span>
          <button
            type="button"
            aria-label="Dismiss notification"
            onClick={() => setToastMessage(null)}
            className="text-slate-400 hover:text-white cursor-pointer"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}
