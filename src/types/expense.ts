export type ExpenseCategory =
  | 'Food'
  | 'Travel'
  | 'Shopping'
  | 'Education'
  | 'Entertainment'
  | 'Bills'
  | 'Others';

export interface Expense {
  id: string;
  title: string;
  amount: number;
  category: ExpenseCategory;
  date: string; // YYYY-MM-DD
  description: string;
  createdAt: number;
}

export interface BudgetSettings {
  monthlyLimit: number;
  alertThreshold: number; // Percentage (e.g., 80)
}

export type ViewTab = 'overview' | 'transactions' | 'analytics' | 'budget';

export type SortField = 'date' | 'amount' | 'title';
export type SortDirection = 'asc' | 'desc';

export interface CategoryMeta {
  name: ExpenseCategory;
  color: string;
  chartHoverColor: string;
  description: string;
}
