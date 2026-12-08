/** Noon timestamp for "N days ago" (0 = today) */
export const daysAgo = (n: number) => {
  const d = new Date()
  d.setHours(12, 0, 0, 0)
  d.setDate(d.getDate() - n)
  return d.getTime()
}

/** Is the timestamp in the current month (offset 0) or N months away? */
export const inMonth = (ts: number, offset: number) => {
  const d = new Date(ts)
  const ref = new Date()
  ref.setDate(1)
  ref.setMonth(ref.getMonth() + offset)
  return d.getMonth() === ref.getMonth() && d.getFullYear() === ref.getFullYear()
}
