import { ComponentProps } from "react"
import MaterialIcons from "@react-native-vector-icons/material-icons"

export type TransactionType = "expense" | "income"
type IconName = ComponentProps<typeof MaterialIcons>["name"]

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

export const CATEGORY_ICONS: Record<string, IconName> = {
  Food: "restaurant",
  Transport: "directions-bus",
  Bills: "bolt",
  Shopping: "shopping-bag",
  Fun: "sports-esports",
  Health: "local-hospital",
  Education: "school",
  Other: "more-horiz",
  Salary: "payments",
  Business: "store",
  Gift: "card-giftcard"
}

export interface Transaction {
  id: string
  type: TransactionType
  amount: number
  category: string
  note: string
  /** When the money was spent / received (ms timestamp) */
  date: number
  /** Optional receipt photo, compressed JPEG data URI */
  receipt: string | null
  createdAt: number
  updatedAt: number
}

/** Fields the user edits in the form */
export type TransactionInput = Omit<Transaction, "id" | "createdAt" | "updatedAt">
