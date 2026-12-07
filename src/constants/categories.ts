import {
  BookOpen,
  Car,
  Film,
  MoreHorizontal,
  Receipt,
  ShoppingBag,
  Utensils,
  type LucideIcon,
} from 'lucide-react';
import type { CategoryMeta, ExpenseCategory } from '../types/expense';

export const EXPENSE_CATEGORIES: ExpenseCategory[] = [
  'Food',
  'Travel',
  'Shopping',
  'Education',
  'Entertainment',
  'Bills',
  'Others',
];

export const CATEGORY_META: Record<ExpenseCategory, CategoryMeta> = {
  Food: {
    name: 'Food',
    color: '#16A34A', // Emerald green
    chartHoverColor: '#15803D',
    description: 'Groceries, dining, cafes & daily meals',
  },
  Travel: {
    name: 'Travel',
    color: '#0D9488', // Teal
    chartHoverColor: '#0F766E',
    description: 'Metro, fuel, cabs, flights & transit',
  },
  Shopping: {
    name: 'Shopping',
    color: '#2563EB', // Crisp blue
    chartHoverColor: '#1D4ED8',
    description: 'Apparel, electronics & home essentials',
  },
  Education: {
    name: 'Education',
    color: '#7C3AED', // Indigo violet
    chartHoverColor: '#6D28D9',
    description: 'Books, courses, workshops & tuition',
  },
  Entertainment: {
    name: 'Entertainment',
    color: '#D97706', // Warm amber
    chartHoverColor: '#B45309',
    description: 'Movies, streaming, concerts & events',
  },
  Bills: {
    name: 'Bills',
    color: '#DC2626', // Crimson
    chartHoverColor: '#B91C1C',
    description: 'Rent, electricity, internet & utilities',
  },
  Others: {
    name: 'Others',
    color: '#475569', // Slate
    chartHoverColor: '#334155',
    description: 'Health, gifts & miscellaneous items',
  },
};

export const CATEGORY_ICONS: Record<ExpenseCategory, LucideIcon> = {
  Food: Utensils,
  Travel: Car,
  Shopping: ShoppingBag,
  Education: BookOpen,
  Entertainment: Film,
  Bills: Receipt,
  Others: MoreHorizontal,
};
