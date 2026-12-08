export type BudgetAlertLevel = "warning" | "exceeded"

export const WARNING_THRESHOLD = 0.8

export interface BudgetAlert {
  level: BudgetAlertLevel
  percent: number
}

/**
 * Decides whether a new expense pushes spending over a threshold.
 * Returns an alert only when a threshold is crossed (80% or 100%).
 */
export const getBudgetAlert = (
  spentBefore: number,
  spentAfter: number,
  budget: number
): BudgetAlert | null => {
  if (budget <= 0) return null
  const was = spentBefore / budget
  const now = spentAfter / budget
  const percent = Math.round(now * 100)

  if (was < 1 && now >= 1) return { level: "exceeded", percent }
  if (was < WARNING_THRESHOLD && now >= WARNING_THRESHOLD) {
    return { level: "warning", percent }
  }
  return null
}
