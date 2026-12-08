import { Transaction } from "@/types/transaction"

export const formatMoney = (n: number) =>
  "Rs. " + Math.round(n).toLocaleString("en-US")

export const formatShortDate = (ts: number) => {
  const d = new Date(ts)
  const today = new Date()
  const yesterday = new Date()
  yesterday.setDate(today.getDate() - 1)
  if (d.toDateString() === today.toDateString()) return "Today"
  if (d.toDateString() === yesterday.toDateString()) return "Yesterday"
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" })
}

/** Start-of-day timestamp for "N days ago" */
export const daysAgo = (n: number) => {
  const d = new Date()
  d.setHours(12, 0, 0, 0)
  d.setDate(d.getDate() - n)
  return d.getTime()
}

export const monthLabel = (offset: number) => {
  const d = new Date()
  d.setDate(1)
  d.setMonth(d.getMonth() + offset)
  return d.toLocaleDateString("en-US", { month: "long", year: "numeric" })
}

export const inMonth = (ts: number, offset: number) => {
  const d = new Date(ts)
  const ref = new Date()
  ref.setDate(1)
  ref.setMonth(ref.getMonth() + offset)
  return d.getMonth() === ref.getMonth() && d.getFullYear() === ref.getFullYear()
}

export const sumBy = (list: Transaction[], type: Transaction["type"]) =>
  list.reduce((s, t) => (t.type === type ? s + t.amount : s), 0)
