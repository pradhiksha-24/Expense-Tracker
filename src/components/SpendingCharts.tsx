import { BarChart3, PieChart as PieChartIcon } from 'lucide-react';
import { useMemo, useState } from 'react';
import { CATEGORY_META, EXPENSE_CATEGORIES } from '../constants/categories';
import type { Expense, ExpenseCategory } from '../types/expense';
import { formatCurrency } from '../utils/storage';

interface SpendingChartsProps {
  expenses: Expense[];
  monthKey: string;
  onSelectCategory?: (category: ExpenseCategory) => void;
  onAddExpense?: () => void;
}

interface CategoryStat {
  category: ExpenseCategory;
  amount: number;
  count: number;
  percentage: number;
  color: string;
}

export function SpendingCharts({
  expenses,
  monthKey,
  onSelectCategory,
  onAddExpense,
}: SpendingChartsProps) {
  const [hoveredCategory, setHoveredCategory] = useState<ExpenseCategory | null>(null);
  const [barMode, setBarMode] = useState<'category' | 'daily'>('category');
  const [hoveredBarIndex, setHoveredBarIndex] = useState<number | null>(null);

  const totalSpent = useMemo(
    () => expenses.reduce((sum, item) => sum + item.amount, 0),
    [expenses],
  );

  const categoryStats: CategoryStat[] = useMemo(() => {
    const map = new Map<ExpenseCategory, { amount: number; count: number }>();
    for (const cat of EXPENSE_CATEGORIES) {
      map.set(cat, { amount: 0, count: 0 });
    }
    for (const item of expenses) {
      const current = map.get(item.category) ?? { amount: 0, count: 0 };
      map.set(item.category, {
        amount: current.amount + item.amount,
        count: current.count + 1,
      });
    }

    return EXPENSE_CATEGORIES.map((category) => {
      const entry = map.get(category)!;
      return {
        category,
        amount: entry.amount,
        count: entry.count,
        percentage: totalSpent > 0 ? (entry.amount / totalSpent) * 100 : 0,
        color: CATEGORY_META[category].color,
      };
    }).sort((a, b) => b.amount - a.amount);
  }, [expenses, totalSpent]);

  const activeCategoryStats = useMemo(
    () => categoryStats.filter((stat) => stat.amount > 0),
    [categoryStats],
  );

  // Donut SVG geometry
  const radius = 74;
  const strokeWidth = 24;
  const circumference = 2 * Math.PI * radius;

  const donutSegments = useMemo(() => {
    let cumulativeOffset = 0;
    return activeCategoryStats.map((stat) => {
      const segmentLength = (stat.percentage / 100) * circumference;
      const segment = {
        ...stat,
        dashArray: `${Math.max(segmentLength - 2, 1)} ${circumference}`,
        dashOffset: -cumulativeOffset,
      };
      cumulativeOffset += segmentLength;
      return segment;
    });
  }, [activeCategoryStats, circumference]);

  const highlightedStat = hoveredCategory
    ? categoryStats.find((s) => s.category === hoveredCategory) ?? null
    : activeCategoryStats[0] ?? null;

  // Daily trend data for the bar chart
  const dailyData = useMemo(() => {
    const map = new Map<string, { label: string; fullDate: string; amount: number; count: number }>();
    const sorted = [...expenses].sort((a, b) => a.date.localeCompare(b.date));

    for (const item of sorted) {
      const dayParts = item.date.split('-');
      const shortLabel =
        monthKey === 'all'
          ? `${dayParts[1]}/${dayParts[2]}`
          : String(Number(dayParts[2]));
      const existing = map.get(item.date) ?? {
        label: shortLabel,
        fullDate: item.date,
        amount: 0,
        count: 0,
      };
      existing.amount += item.amount;
      existing.count += 1;
      map.set(item.date, existing);
    }

    return Array.from(map.values()).slice(-14); // Show up to 14 active spending days cleanly
  }, [expenses, monthKey]);

  const maxCategoryAmount = Math.max(...categoryStats.map((c) => c.amount), 1);
  const maxDailyAmount = Math.max(...dailyData.map((d) => d.amount), 1);

  if (expenses.length === 0) {
    return (
      <section className="bg-white border border-slate-200 rounded-xl p-8 text-center">
        <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200">
          <PieChartIcon className="h-5 w-5" aria-hidden="true" />
        </div>
        <h3 className="mt-3 text-base font-semibold text-slate-900">
          No spending data for this period
        </h3>
        <p className="mt-1 text-sm text-slate-500 max-w-md mx-auto">
          Add an expense for this month to see interactive category breakdowns and daily spending trends.
        </p>
        {onAddExpense && (
          <button
            type="button"
            onClick={onAddExpense}
            className="mt-4 inline-flex items-center px-4 py-2 text-sm font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg transition-colors cursor-pointer"
          >
            Add First Expense
          </button>
        )}
      </section>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
      {/* Left: Category Distribution Donut */}
      <section
        aria-labelledby="category-donut-heading"
        className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-5 sm:p-6 flex flex-col justify-between"
      >
        <div>
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2
                id="category-donut-heading"
                className="text-base font-semibold text-slate-900 tracking-tight"
              >
                Category Breakdown
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Hover to inspect or click a category to filter transactions
              </p>
            </div>
            <PieChartIcon className="h-4 w-4 text-slate-400 shrink-0" aria-hidden="true" />
          </div>

          <div className="mt-6 flex flex-col sm:flex-row lg:flex-col xl:flex-row items-center gap-6">
            {/* SVG Donut */}
            <div className="relative flex items-center justify-center w-48 h-48 shrink-0">
              <svg
                viewBox="0 0 200 200"
                className="w-48 h-48 -rotate-90"
                role="img"
                aria-label="Category spending distribution chart"
              >
                <circle
                  cx="100"
                  cy="100"
                  r={radius}
                  fill="transparent"
                  stroke="#F1F5F9"
                  strokeWidth={strokeWidth}
                />
                {donutSegments.map((seg) => {
                  const isHovered = hoveredCategory === seg.category;
                  const isDimmed = hoveredCategory !== null && !isHovered;
                  return (
                    <circle
                      key={seg.category}
                      cx="100"
                      cy="100"
                      r={radius}
                      fill="transparent"
                      stroke={seg.color}
                      strokeWidth={isHovered ? strokeWidth + 4 : strokeWidth}
                      strokeDasharray={seg.dashArray}
                      strokeDashoffset={seg.dashOffset}
                      opacity={isDimmed ? 0.35 : 1}
                      className="transition-all duration-200 cursor-pointer"
                      onMouseEnter={() => setHoveredCategory(seg.category)}
                      onMouseLeave={() => setHoveredCategory(null)}
                      onClick={() => onSelectCategory?.(seg.category)}
                    />
                  );
                })}
              </svg>

              {/* Center Readout */}
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none px-6">
                {highlightedStat ? (
                  <>
                    <span className="text-xs font-medium text-slate-500 truncate max-w-[100px]">
                      {hoveredCategory ? highlightedStat.category : 'Total Spent'}
                    </span>
                    <span className="mt-0.5 text-base font-bold text-slate-900 font-mono-num">
                      {hoveredCategory
                        ? formatCurrency(highlightedStat.amount)
                        : formatCurrency(totalSpent)}
                    </span>
                    <span className="text-[11px] text-slate-500 font-mono-num">
                      {hoveredCategory
                        ? `${highlightedStat.percentage.toFixed(1)}% · ${highlightedStat.count} tx`
                        : `${expenses.length} transactions`}
                    </span>
                  </>
                ) : null}
              </div>
            </div>

            {/* Interactive Legend */}
            <ul className="w-full space-y-1.5">
              {activeCategoryStats.map((stat) => {
                const isHovered = hoveredCategory === stat.category;
                return (
                  <li key={stat.category}>
                    <button
                      type="button"
                      onMouseEnter={() => setHoveredCategory(stat.category)}
                      onMouseLeave={() => setHoveredCategory(null)}
                      onClick={() => onSelectCategory?.(stat.category)}
                      className={`w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg text-left transition-colors cursor-pointer ${
                        isHovered ? 'bg-slate-100' : 'hover:bg-slate-50'
                      }`}
                    >
                      <span className="flex items-center gap-2 min-w-0">
                        <span
                          className="h-2.5 w-2.5 rounded-sm shrink-0"
                          style={{ backgroundColor: stat.color }}
                          aria-hidden="true"
                        />
                        <span className="text-xs font-medium text-slate-700 truncate">
                          {stat.category}
                        </span>
                      </span>
                      <span className="flex items-center gap-2 shrink-0 font-mono-num text-xs">
                        <span className="text-slate-900 font-semibold">
                          {formatCurrency(stat.amount)}
                        </span>
                        <span className="text-slate-400 w-10 text-right">
                          {stat.percentage.toFixed(0)}%
                        </span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </section>

      {/* Right: Category Comparison / Daily Trend Interactive Bar Chart */}
      <section
        aria-labelledby="bar-chart-heading"
        className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-5 sm:p-6 flex flex-col justify-between"
      >
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h2
              id="bar-chart-heading"
              className="text-base font-semibold text-slate-900 tracking-tight"
            >
              {barMode === 'category' ? 'Category-Wise Spending' : 'Daily Spending Activity'}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              {barMode === 'category'
                ? 'Comparison across all seven expense categories'
                : 'Recent active days with recorded expenses'}
            </p>
          </div>

          <div
            className="inline-flex items-center p-1 bg-slate-100 rounded-lg self-start sm:self-auto"
            role="tablist"
            aria-label="Chart view mode"
          >
            <button
              type="button"
              role="tab"
              aria-selected={barMode === 'category'}
              onClick={() => {
                setBarMode('category');
                setHoveredBarIndex(null);
              }}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                barMode === 'category'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              By Category
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={barMode === 'daily'}
              onClick={() => {
                setBarMode('daily');
                setHoveredBarIndex(null);
              }}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                barMode === 'daily'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Daily Trend
            </button>
          </div>
        </div>

        {barMode === 'category' ? (
          <div className="mt-6 space-y-3">
            {categoryStats.map((stat, idx) => {
              const barPct = (stat.amount / maxCategoryAmount) * 100;
              const isHovered = hoveredBarIndex === idx || hoveredCategory === stat.category;
              return (
                <button
                  key={stat.category}
                  type="button"
                  onMouseEnter={() => {
                    setHoveredBarIndex(idx);
                    setHoveredCategory(stat.category);
                  }}
                  onMouseLeave={() => {
                    setHoveredBarIndex(null);
                    setHoveredCategory(null);
                  }}
                  onClick={() => stat.amount > 0 && onSelectCategory?.(stat.category)}
                  className={`w-full text-left group rounded-lg px-2 py-1.5 transition-colors ${
                    stat.amount > 0 ? 'cursor-pointer hover:bg-slate-50' : 'cursor-default opacity-60'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <span className="flex items-center gap-2 font-medium text-slate-700">
                      <span>{stat.category}</span>
                      <span className="text-slate-400 font-normal">
                        ({stat.count} {stat.count === 1 ? 'item' : 'items'})
                      </span>
                    </span>
                    <span className="font-mono-num font-semibold text-slate-900">
                      {formatCurrency(stat.amount)}
                      <span className="ml-2 font-normal text-slate-400">
                        {stat.percentage.toFixed(1)}%
                      </span>
                    </span>
                  </div>
                  <div className="h-2.5 w-full bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{
                        width: `${stat.amount > 0 ? Math.max(barPct, 2) : 0}%`,
                        backgroundColor: isHovered
                          ? CATEGORY_META[stat.category].chartHoverColor
                          : stat.color,
                      }}
                    />
                  </div>
                </button>
              );
            })}
          </div>
        ) : (
          <div className="mt-6">
            <div className="h-56 flex items-end gap-2 sm:gap-3 pt-8 pb-2 border-b border-slate-200">
              {dailyData.map((day, idx) => {
                const heightPct = (day.amount / maxDailyAmount) * 100;
                const isHovered = hoveredBarIndex === idx;
                return (
                  <div
                    key={day.fullDate}
                    className="relative flex-1 h-full flex flex-col justify-end items-center group"
                    onMouseEnter={() => setHoveredBarIndex(idx)}
                    onMouseLeave={() => setHoveredBarIndex(null)}
                  >
                    {/* Hover Tooltip */}
                    {isHovered && (
                      <div className="absolute -top-2 -translate-y-full z-10 bg-slate-900 text-white text-[11px] rounded-md px-2.5 py-1.5 whitespace-nowrap pointer-events-none shadow-sm">
                        <div className="font-medium">{day.fullDate}</div>
                        <div className="font-mono-num text-emerald-300">
                          {formatCurrency(day.amount)} ({day.count} tx)
                        </div>
                      </div>
                    )}

                    <div
                      className={`w-full max-w-[34px] rounded-t-md transition-all duration-200 ${
                        isHovered ? 'bg-emerald-700' : 'bg-emerald-600/85'
                      }`}
                      style={{ height: `${Math.max(heightPct, 6)}%` }}
                    />
                  </div>
                );
              })}
            </div>
            <div className="flex items-center gap-2 sm:gap-3 pt-2">
              {dailyData.map((day) => (
                <div
                  key={day.fullDate}
                  className="flex-1 text-center text-[11px] font-mono-num text-slate-500 truncate"
                >
                  {day.label}
                </div>
              ))}
            </div>
            <div className="mt-3 flex items-center justify-between text-xs text-slate-500">
              <span className="flex items-center gap-1.5">
                <BarChart3 className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                <span>Peak day: {formatCurrency(maxDailyAmount)}</span>
              </span>
              <span className="font-mono-num">
                Showing {dailyData.length} active {dailyData.length === 1 ? 'day' : 'days'}
              </span>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
