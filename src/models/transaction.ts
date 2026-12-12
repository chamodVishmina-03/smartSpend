export type TransactionType = "expense" | "income"

export const EXPENSE_CATEGORIES = [
  "Food",
  "Transport",
  "Bills",
  "Shopping",
  "Fun",
  "Health",
  "Education",
  "Other"
] as const

export const INCOME_CATEGORIES = ["Salary", "Business", "Gift", "Other"] as const

export interface Transaction {
  id: string
  type: TransactionType
  amount: number
  category: string
  note: string
  /** When the money was spent / received */
  date: number
  /** Optional receipt photo, compressed JPEG data URI */
  receipt: string | null
  createdAt: number
  updatedAt: number
}


export type TransactionInput = Omit<Transaction, "id" | "createdAt" | "updatedAt">
