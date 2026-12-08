import {
  createTransaction,
  deleteTransaction,
  subscribeToTransactions,
  updateTransaction
} from "@/persistence/transactionRepository"
import { getBudgetAlert } from "@/business/rules/budget"
import { inMonth } from "@/business/rules/dates"
import { monthTotals } from "@/business/rules/summary"
import { notifyBudgetAlert } from "@/business/services/notificationService"
import { Transaction, TransactionInput } from "@/models/transaction"

/** What the service needs to know about the current state of the app */
export interface SpendingContext {
  transactions: Transaction[]
  monthlyBudget: number
}

const assertValid = (input: TransactionInput) => {
  if (!(input.amount > 0)) throw new Error("Amount must be greater than 0.")
}

/** Live list of the user's transactions */
export const observeTransactions = subscribeToTransactions

/**
 * Business flow for a new transaction:
 * validate -> save -> check the monthly budget -> send an alert if needed.
 */
export const addTransaction = async (
  uid: string,
  input: TransactionInput,
  { transactions, monthlyBudget }: SpendingContext
) => {
  assertValid(input)
  const spentBefore = monthTotals(transactions, 0).expense

  const saved = createTransaction(uid, input)

  if (input.type === "expense" && inMonth(input.date, 0)) {
    const spentAfter = spentBefore + input.amount
    const alert = getBudgetAlert(spentBefore, spentAfter, monthlyBudget)
    if (alert) notifyBudgetAlert(alert, spentAfter, monthlyBudget)
  }

  await saved
}

export const editTransaction = async (
  uid: string,
  id: string,
  input: TransactionInput
) => {
  assertValid(input)
  await updateTransaction(uid, id, input)
}

export const removeTransaction = (uid: string, id: string) =>
  deleteTransaction(uid, id)
