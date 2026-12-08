import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useRef
} from "react"
import { useAuth } from "@/context/AuthContext"
import {
  createTransaction,
  deleteTransaction,
  saveBudget,
  subscribeToBudget,
  subscribeToTransactions,
  updateTransaction
} from "@/services/transactions"
import { sendBudgetAlert } from "@/services/notifications"
import { Transaction, TransactionInput } from "@/types/transaction"
import { formatMoney, inMonth, sumBy } from "@/utils/money"

interface State {
  transactions: Transaction[]
  monthlyBudget: number
  loading: boolean
  error: string | null
  /** receipt captured on the camera screen, waiting for the form */
  draftReceipt: string | null
}

type Action =
  | { type: "LOADING" }
  | { type: "SET_TRANSACTIONS"; items: Transaction[] }
  | { type: "SET_BUDGET"; budget: number }
  | { type: "ERROR"; message: string }
  | { type: "RESET" }
  | { type: "SET_DRAFT_RECEIPT"; receipt: string | null }

const initialState: State = {
  transactions: [],
  monthlyBudget: 0,
  loading: true,
  error: null,
  draftReceipt: null
}

const reducer = (state: State, action: Action): State => {
  switch (action.type) {
    case "LOADING":
      return { ...state, loading: true, error: null }
    case "SET_TRANSACTIONS":
      return { ...state, transactions: action.items, loading: false, error: null }
    case "SET_BUDGET":
      return { ...state, monthlyBudget: action.budget }
    case "ERROR":
      return { ...state, loading: false, error: action.message }
    case "RESET":
      return initialState
    case "SET_DRAFT_RECEIPT":
      return { ...state, draftReceipt: action.receipt }
  }
}

interface ContextValue extends State {
  addTransaction: (input: TransactionInput) => Promise<void>
  editTransaction: (id: string, input: TransactionInput) => Promise<void>
  removeTransaction: (id: string) => Promise<void>
  setMonthlyBudget: (amount: number) => Promise<void>
  setDraftReceipt: (receipt: string | null) => void
}

const TransactionsContext = createContext<ContextValue | null>(null)

export const TransactionsProvider = ({ children }: { children: ReactNode }) => {
  const { user } = useAuth()
  const uid = user?.uid
  const [state, dispatch] = useReducer(reducer, initialState)

  // Keep the latest state available to callbacks without re-creating them
  const stateRef = useRef(state)
  useEffect(() => {
    stateRef.current = state
  }, [state])

  // Live-sync with Firestore whenever the signed-in user changes
  useEffect(() => {
    if (!uid) {
      dispatch({ type: "RESET" })
      return
    }
    dispatch({ type: "LOADING" })
    const unsubTx = subscribeToTransactions(
      uid,
      (items) => dispatch({ type: "SET_TRANSACTIONS", items }),
      (e) => dispatch({ type: "ERROR", message: e.message })
    )
    const unsubBudget = subscribeToBudget(uid, (budget) =>
      dispatch({ type: "SET_BUDGET", budget })
    )
    return () => {
      unsubTx()
      unsubBudget()
    }
  }, [uid])

  /** Fires a notification when this month's spending crosses 80% / 100% */
  const checkBudget = useCallback((before: number, after: number) => {
    const budget = stateRef.current.monthlyBudget
    if (budget <= 0) return
    const was = before / budget
    const now = after / budget
    if (was < 1 && now >= 1) {
      sendBudgetAlert(
        "Budget exceeded",
        `You've spent ${formatMoney(after)} of your ${formatMoney(budget)} budget.`
      )
    } else if (was < 0.8 && now >= 0.8) {
      sendBudgetAlert(
        "Budget warning",
        `You've used ${Math.round(now * 100)}% of your monthly budget.`
      )
    }
  }, [])

  const monthSpent = () =>
    sumBy(
      stateRef.current.transactions.filter((t) => inMonth(t.date, 0)),
      "expense"
    )

  const addTransaction = useCallback(
    async (input: TransactionInput) => {
      if (!uid) throw new Error("Not signed in")
      const before = monthSpent()
      await createTransaction(uid, input)
      if (input.type === "expense" && inMonth(input.date, 0)) {
        checkBudget(before, before + input.amount)
      }
    },
    [uid, checkBudget]
  )

  const editTransaction = useCallback(
    async (id: string, input: TransactionInput) => {
      if (!uid) throw new Error("Not signed in")
      await updateTransaction(uid, id, input)
    },
    [uid]
  )

  const removeTransaction = useCallback(
    async (id: string) => {
      if (!uid) throw new Error("Not signed in")
      await deleteTransaction(uid, id)
    },
    [uid]
  )

  const setMonthlyBudget = useCallback(
    async (amount: number) => {
      if (!uid) throw new Error("Not signed in")
      await saveBudget(uid, amount)
    },
    [uid]
  )

  const setDraftReceipt = useCallback(
    (receipt: string | null) => dispatch({ type: "SET_DRAFT_RECEIPT", receipt }),
    []
  )

  const value = useMemo(
    () => ({
      ...state,
      addTransaction,
      editTransaction,
      removeTransaction,
      setMonthlyBudget,
      setDraftReceipt
    }),
    [
      state,
      addTransaction,
      editTransaction,
      removeTransaction,
      setMonthlyBudget,
      setDraftReceipt
    ]
  )

  return (
    <TransactionsContext.Provider value={value}>
      {children}
    </TransactionsContext.Provider>
  )
}

export const useTransactions = () => {
  const ctx = useContext(TransactionsContext)
  if (!ctx) throw new Error("useTransactions must be used inside <TransactionsProvider>")
  return ctx
}
