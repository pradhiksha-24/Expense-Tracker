import type { BudgetSettings, Expense } from '../types/expense';

const EXPENSES_STORAGE_KEY = 'spendsmart_expenses_v1';
const BUDGET_STORAGE_KEY = 'spendsmart_budget_v1';
const INITIALIZED_STORAGE_KEY = 'spendsmart_initialized_v1';

export const DEFAULT_BUDGET: BudgetSettings = {
  monthlyLimit: 25000,
  alertThreshold: 80,
};

function padTwo(value: number): string {
  return String(value).padStart(2, '0');
}

export function getCurrentMonthKey(): string {
  const now = new Date();
  return `${now.getFullYear()}-${padTwo(now.getMonth() + 1)}`;
}

export function getTodayDateString(): string {
  const now = new Date();
  return `${now.getFullYear()}-${padTwo(now.getMonth() + 1)}-${padTwo(now.getDate())}`;
}

export function shiftMonthKey(monthKey: string, delta: number): string {
  const [yearStr, monthStr] = monthKey.split('-');
  const date = new Date(Number(yearStr), Number(monthStr) - 1 + delta, 1);
  return `${date.getFullYear()}-${padTwo(date.getMonth() + 1)}`;
}

export function formatMonthLabel(monthKey: string): string {
  if (monthKey === 'all') return 'All Months';
  const [yearStr, monthStr] = monthKey.split('-');
  const date = new Date(Number(yearStr), Number(monthStr) - 1, 1);
  return date.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });
}

export function formatCurrency(amount: number, showDecimals = false): string {
  const abs = Math.abs(amount);
  const formatted = new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: showDecimals ? 2 : abs % 1 !== 0 ? 2 : 0,
    maximumFractionDigits: 2,
  }).format(abs);
  return amount < 0 ? `-${formatted}` : formatted;
}

export function formatDisplayDate(dateStr: string): string {
  const [year, month, day] = dateStr.split('-').map(Number);
  if (!year || !month || !day) return dateStr;
  const date = new Date(year, month - 1, day);
  return date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function createSampleExpenses(): Expense[] {
  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth() + 1;
  const maxDay = Math.max(now.getDate(), 6);

  const clampDay = (preferredDay: number): string => {
    const day = Math.min(preferredDay, maxDay);
    return `${currentYear}-${padTwo(currentMonth)}-${padTwo(day)}`;
  };

  const prevMonthDate = new Date(currentYear, currentMonth - 2, 1);
  const prevYear = prevMonthDate.getFullYear();
  const prevMonth = prevMonthDate.getMonth() + 1;
  const prevDateStr = (day: number) => `${prevYear}-${padTwo(prevMonth)}-${padTwo(day)}`;

  const baseTime = Date.now();

  return [
    {
      id: 'sample-1',
      title: 'Electricity & Broadband Bill',
      amount: 3450,
      category: 'Bills',
      date: clampDay(1),
      description: 'Monthly BESCOM electricity and fiber internet recharge',
      createdAt: baseTime - 800000,
    },
    {
      id: 'sample-2',
      title: 'Weekly Organic Groceries',
      amount: 2180,
      category: 'Food',
      date: clampDay(2),
      description: 'Fresh vegetables, dairy, and pantry staples from local market',
      createdAt: baseTime - 700000,
    },
    {
      id: 'sample-3',
      title: 'Metro Card & Commute Pass',
      amount: 1200,
      category: 'Travel',
      date: clampDay(3),
      description: 'Monthly metro smart card top-up and auto rides',
      createdAt: baseTime - 600000,
    },
    {
      id: 'sample-4',
      title: 'System Design Handbook',
      amount: 1650,
      category: 'Education',
      date: clampDay(4),
      description: 'Technical reference book and online workshop notes',
      createdAt: baseTime - 500000,
    },
    {
      id: 'sample-5',
      title: 'Running Shoes & Socks',
      amount: 3890,
      category: 'Shopping',
      date: clampDay(4),
      description: 'Lightweight daily trainers for morning runs',
      createdAt: baseTime - 400000,
    },
    {
      id: 'sample-6',
      title: 'Weekend Dinner with Friends',
      amount: 1840,
      category: 'Food',
      date: clampDay(5),
      description: 'South Indian thali and filter coffee at Indiranagar',
      createdAt: baseTime - 300000,
    },
    {
      id: 'sample-7',
      title: 'IMAX Movie & Popcorn',
      amount: 980,
      category: 'Entertainment',
      date: clampDay(6),
      description: 'Evening screening tickets and snacks',
      createdAt: baseTime - 200000,
    },
    {
      id: 'sample-8',
      title: 'Pharmacy & First Aid Kit',
      amount: 640,
      category: 'Others',
      date: clampDay(6),
      description: 'Vitamins and basic medical supplies',
      createdAt: baseTime - 100000,
    },
    {
      id: 'sample-prev-1',
      title: 'Home Rent & Maintenance',
      amount: 12500,
      category: 'Bills',
      date: prevDateStr(5),
      description: 'Monthly apartment rent and society maintenance',
      createdAt: baseTime - 1200000,
    },
    {
      id: 'sample-prev-2',
      title: 'Intercity Train Ticket',
      amount: 1850,
      category: 'Travel',
      date: prevDateStr(18),
      description: 'Round-trip chair car ticket for weekend visit',
      createdAt: baseTime - 1100000,
    },
    {
      id: 'sample-prev-3',
      title: 'Coffee & Bakery Supplies',
      amount: 1420,
      category: 'Food',
      date: prevDateStr(22),
      description: 'Specialty coffee beans and sourdough loaf',
      createdAt: baseTime - 1000000,
    },
  ];
}

export function loadExpenses(): Expense[] {
  try {
    const initialized = localStorage.getItem(INITIALIZED_STORAGE_KEY);
    const raw = localStorage.getItem(EXPENSES_STORAGE_KEY);

    if (!initialized && !raw) {
      const sample = createSampleExpenses();
      localStorage.setItem(EXPENSES_STORAGE_KEY, JSON.stringify(sample));
      localStorage.setItem(INITIALIZED_STORAGE_KEY, 'true');
      return sample;
    }

    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return createSampleExpenses();
  }
}

export function saveExpenses(expenses: Expense[]): void {
  try {
    localStorage.setItem(EXPENSES_STORAGE_KEY, JSON.stringify(expenses));
    localStorage.setItem(INITIALIZED_STORAGE_KEY, 'true');
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function loadBudgetSettings(): BudgetSettings {
  try {
    const raw = localStorage.getItem(BUDGET_STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(BUDGET_STORAGE_KEY, JSON.stringify(DEFAULT_BUDGET));
      return DEFAULT_BUDGET;
    }
    const parsed = JSON.parse(raw);
    const monthlyLimit =
      typeof parsed?.monthlyLimit === 'number' && parsed.monthlyLimit > 0
        ? parsed.monthlyLimit
        : DEFAULT_BUDGET.monthlyLimit;
    const alertThreshold =
      typeof parsed?.alertThreshold === 'number' &&
      parsed.alertThreshold >= 50 &&
      parsed.alertThreshold <= 100
        ? parsed.alertThreshold
        : DEFAULT_BUDGET.alertThreshold;
    return { monthlyLimit, alertThreshold };
  } catch {
    return DEFAULT_BUDGET;
  }
}

export function saveBudgetSettings(settings: BudgetSettings): void {
  try {
    localStorage.setItem(BUDGET_STORAGE_KEY, JSON.stringify(settings));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function exportExpensesToCsv(expenses: Expense[]): void {
  const headers = ['Date', 'Title', 'Category', 'Amount (INR)', 'Description'];
  const escapeCell = (value: string) => `"${value.replace(/"/g, '""')}"`;

  const rows = expenses.map((item) => [
    item.date,
    escapeCell(item.title),
    item.category,
    item.amount.toFixed(2),
    escapeCell(item.description || ''),
  ]);

  const csvContent = [headers.join(','), ...rows.map((row) => row.join(','))].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', `spendsmart-expenses-${getTodayDateString()}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
