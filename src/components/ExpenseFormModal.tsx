import { X } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { CATEGORY_ICONS, EXPENSE_CATEGORIES } from '../constants/categories';
import type { Expense, ExpenseCategory } from '../types/expense';
import { getTodayDateString } from '../utils/storage';

export interface ExpenseFormValues {
  title: string;
  amount: number;
  category: ExpenseCategory;
  date: string;
  description: string;
}

interface ExpenseFormModalProps {
  isOpen: boolean;
  editingExpense: Expense | null;
  onClose: () => void;
  onSubmit: (values: ExpenseFormValues) => void;
}

interface FormErrors {
  title?: string;
  amount?: string;
  category?: string;
  date?: string;
  description?: string;
}

export function ExpenseFormModal({
  isOpen,
  editingExpense,
  onClose,
  onSubmit,
}: ExpenseFormModalProps) {
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState<ExpenseCategory>('Food');
  const [date, setDate] = useState(getTodayDateString());
  const [description, setDescription] = useState('');
  const [errors, setErrors] = useState<FormErrors>({});

  useEffect(() => {
    if (!isOpen) return;
    if (editingExpense) {
      setTitle(editingExpense.title);
      setAmount(String(editingExpense.amount));
      setCategory(editingExpense.category);
      setDate(editingExpense.date);
      setDescription(editingExpense.description);
    } else {
      setTitle('');
      setAmount('');
      setCategory('Food');
      setDate(getTodayDateString());
      setDescription('');
    }
    setErrors({});
  }, [isOpen, editingExpense]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const validate = (): FormErrors => {
    const nextErrors: FormErrors = {};
    const trimmedTitle = title.trim();

    if (!trimmedTitle) {
      nextErrors.title = 'Expense title is required.';
    } else if (trimmedTitle.length < 2) {
      nextErrors.title = 'Title must be at least 2 characters.';
    } else if (trimmedTitle.length > 80) {
      nextErrors.title = 'Title must be 80 characters or fewer.';
    }

    const numericAmount = Number(amount);
    if (!amount.trim()) {
      nextErrors.amount = 'Amount is required.';
    } else if (Number.isNaN(numericAmount) || !Number.isFinite(numericAmount)) {
      nextErrors.amount = 'Please enter a valid number.';
    } else if (numericAmount <= 0) {
      nextErrors.amount = 'Amount must be greater than ₹0.';
    } else if (numericAmount > 10000000) {
      nextErrors.amount = 'Amount cannot exceed ₹1,00,00,000.';
    }

    if (!EXPENSE_CATEGORIES.includes(category)) {
      nextErrors.category = 'Please choose a valid category.';
    }

    if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      nextErrors.date = 'Please choose a valid date.';
    }

    if (description.trim().length > 240) {
      nextErrors.description = 'Description must be 240 characters or fewer.';
    }

    return nextErrors;
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    onSubmit({
      title: title.trim(),
      amount: Math.round(Number(amount) * 100) / 100,
      category,
      date,
      description: description.trim(),
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/45 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="expense-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-lg bg-white border border-slate-200 rounded-xl shadow-xl overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
          <div>
            <h2 id="expense-modal-title" className="text-lg font-semibold text-slate-900">
              {editingExpense ? 'Edit Expense' : 'Add New Expense'}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              {editingExpense
                ? 'Update transaction details below.'
                : 'Record an expense to update your budget and analytics.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="p-6 space-y-4">
          {/* Title */}
          <div>
            <label htmlFor="expense-title" className="block text-sm font-medium text-slate-700 mb-1.5">
              Title <span className="text-red-600">*</span>
            </label>
            <input
              id="expense-title"
              type="text"
              maxLength={80}
              placeholder="e.g., Grocery shopping at BigBasket"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (errors.title) setErrors((prev) => ({ ...prev, title: undefined }));
              }}
              aria-invalid={Boolean(errors.title)}
              className={`w-full px-3.5 py-2.5 text-sm bg-white border rounded-lg focus:outline-none focus:ring-2 transition-colors ${
                errors.title
                  ? 'border-red-400 focus:ring-red-500/20 focus:border-red-600'
                  : 'border-slate-300 focus:ring-emerald-600/20 focus:border-emerald-600'
              }`}
              autoFocus
            />
            {errors.title && (
              <p role="alert" className="mt-1 text-xs text-red-600">
                {errors.title}
              </p>
            )}
          </div>

          {/* Amount & Date Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="expense-amount" className="block text-sm font-medium text-slate-700 mb-1.5">
                Amount (₹) <span className="text-red-600">*</span>
              </label>
              <div className="relative">
                <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-mono-num text-slate-500">
                  ₹
                </span>
                <input
                  id="expense-amount"
                  type="number"
                  step="0.01"
                  min="0.01"
                  placeholder="0.00"
                  value={amount}
                  onChange={(e) => {
                    setAmount(e.target.value);
                    if (errors.amount) setErrors((prev) => ({ ...prev, amount: undefined }));
                  }}
                  aria-invalid={Boolean(errors.amount)}
                  className={`w-full pl-8 pr-3.5 py-2.5 text-sm font-mono-num bg-white border rounded-lg focus:outline-none focus:ring-2 transition-colors ${
                    errors.amount
                      ? 'border-red-400 focus:ring-red-500/20 focus:border-red-600'
                      : 'border-slate-300 focus:ring-emerald-600/20 focus:border-emerald-600'
                  }`}
                />
              </div>
              {errors.amount && (
                <p role="alert" className="mt-1 text-xs text-red-600">
                  {errors.amount}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="expense-date" className="block text-sm font-medium text-slate-700 mb-1.5">
                Date <span className="text-red-600">*</span>
              </label>
              <input
                id="expense-date"
                type="date"
                value={date}
                onChange={(e) => {
                  setDate(e.target.value);
                  if (errors.date) setErrors((prev) => ({ ...prev, date: undefined }));
                }}
                aria-invalid={Boolean(errors.date)}
                className={`w-full px-3.5 py-2.5 text-sm font-mono-num bg-white border rounded-lg focus:outline-none focus:ring-2 transition-colors ${
                  errors.date
                    ? 'border-red-400 focus:ring-red-500/20 focus:border-red-600'
                    : 'border-slate-300 focus:ring-emerald-600/20 focus:border-emerald-600'
                }`}
              />
              {errors.date && (
                <p role="alert" className="mt-1 text-xs text-red-600">
                  {errors.date}
                </p>
              )}
            </div>
          </div>

          {/* Category */}
          <div>
            <span className="block text-sm font-medium text-slate-700 mb-1.5">
              Category <span className="text-red-600">*</span>
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {EXPENSE_CATEGORIES.map((cat) => {
                const Icon = CATEGORY_ICONS[cat];
                const isSelected = category === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => {
                      setCategory(cat);
                      if (errors.category) setErrors((prev) => ({ ...prev, category: undefined }));
                    }}
                    className={`flex items-center gap-2 px-3 py-2 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-emerald-50 border-emerald-600 text-emerald-900'
                        : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <Icon
                      className={`h-3.5 w-3.5 shrink-0 ${
                        isSelected ? 'text-emerald-700' : 'text-slate-400'
                      }`}
                      aria-hidden="true"
                    />
                    <span className="truncate">{cat}</span>
                  </button>
                );
              })}
            </div>
            {errors.category && (
              <p role="alert" className="mt-1 text-xs text-red-600">
                {errors.category}
              </p>
            )}
          </div>

          {/* Description */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label htmlFor="expense-description" className="block text-sm font-medium text-slate-700">
                Description <span className="text-xs font-normal text-slate-400">(optional)</span>
              </label>
              <span className="text-[11px] font-mono-num text-slate-400">
                {description.length}/240
              </span>
            </div>
            <textarea
              id="expense-description"
              rows={2}
              maxLength={240}
              placeholder="Add merchant details, payment note, or context..."
              value={description}
              onChange={(e) => {
                setDescription(e.target.value);
                if (errors.description) setErrors((prev) => ({ ...prev, description: undefined }));
              }}
              className="w-full px-3.5 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-600/20 focus:border-emerald-600 resize-none"
            />
            {errors.description && (
              <p role="alert" className="mt-1 text-xs text-red-600">
                {errors.description}
              </p>
            )}
          </div>

          {/* Actions */}
          <div className="pt-2 flex items-center justify-end gap-3 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 text-sm font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600"
            >
              {editingExpense ? 'Save Changes' : 'Add Expense'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
