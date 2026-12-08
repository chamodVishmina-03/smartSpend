/** Display formatting only – no business rules here (see src/domain) */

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

export const monthLabel = (offset: number) => {
  const d = new Date()
  d.setDate(1)
  d.setMonth(d.getMonth() + offset)
  return d.toLocaleDateString("en-US", { month: "long", year: "numeric" })
}
