import { saveBudget, subscribeToBudget } from "@/repository/settingsRepository"

/** Live monthly budget of the user  */
export const observeBudget = subscribeToBudget





/** Saves the monthly budget  */
export const setMonthlyBudget = async (uid: string, amount: number) => {
  if (!(amount >= 0)) throw new Error("Budget must be 0 or more.")
  await saveBudget(uid, amount)
}
