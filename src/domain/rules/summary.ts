import { Transaction, TransactionType } from "@/domain/models/transaction"
import { inMonth } from "@/domain/rules/dates"

export type TransactionFilter = "all" | TransactionType

export const sumBy = (list: Transaction[], type: TransactionType) =>
  list.reduce((total, t) => (t.type === type ? total + t.amount : total), 0)

/** Income and expense totals for one month (offset 0 = this month) */
export const monthTotals = (list: Transaction[], offset: number) => {
  const month = list.filter((t) => inMonth(t.date, offset))
  return { income: sumBy(month, "income"), expense: sumBy(month, "expense") }
}

/** Expense per category for one month, biggest first */
export const categoryBreakdown = (
  list: Transaction[],
  offset: number
): [string, number][] => {
  const totals: Record<string, number> = {}
  list.forEach((t) => {
    if (t.type === "expense" && inMonth(t.date, offset)) {
      totals[t.category] = (totals[t.category] ?? 0) + t.amount
    }
  })
  return Object.entries(totals).sort((a, b) => b[1] - a[1])
}

/** Money left this month: budget (+ any income) minus what was spent */
export const calculateBalance = (budget: number, income: number, expense: number) =>
  budget + income - expense

/** Percentage of the budget used (0 when no budget is set) */
export const budgetUsagePercent = (spent: number, budget: number) =>
  budget > 0 ? (spent / budget) * 100 : 0

export const filterByType = (list: Transaction[], filter: TransactionFilter) =>
  filter === "all" ? list : list.filter((t) => t.type === filter)

export interface DayGroup {
  /** Start-of-day timestamp */
  day: number
  items: Transaction[]
}

/** Groups transactions (already newest first) by calendar day */
export const groupByDay = (list: Transaction[]): DayGroup[] => {
  const groups = new Map<number, Transaction[]>()
  list.forEach((t) => {
    const d = new Date(t.date)
    d.setHours(0, 0, 0, 0)
    const key = d.getTime()
    groups.set(key, [...(groups.get(key) ?? []), t])
  })
  return [...groups.entries()]
    .sort((a, b) => b[0] - a[0])
    .map(([day, items]) => ({ day, items }))
}
