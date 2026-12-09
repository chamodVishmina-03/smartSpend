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
import { observeBudget, setMonthlyBudget as saveBudget } from "@/business/services/budgetService"
import {
  pickReceiptFromGallery,
  prepareReceipt
} from "@/business/services/receiptService"
import {
  addTransaction as addTransactionService,
  editTransaction as editTransactionService,
  observeTransactions,
  removeTransaction as removeTransactionService
} from "@/business/services/transactionService"
import { Transaction, TransactionInput } from "@/models/transaction"

/**
 * Presentation-side STATE only: holds the data screens need (list, budget,
 * loading, error) and delegates every action to the business services.
 */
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
  /** Opens the photo library and returns a compressed receipt (or null) */
  pickReceiptFromGallery: () => Promise<string | null>
  /** Compresses a freshly captured camera photo */
  prepareReceipt: (uri: string) => Promise<string>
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

  // Live-sync with the business services whenever the signed-in user changes
  useEffect(() => {
    if (!uid) {
      dispatch({ type: "RESET" })
      return
    }
    dispatch({ type: "LOADING" })
    const unsubTx = observeTransactions(
      uid,
      (items: any) => dispatch({ type: "SET_TRANSACTIONS", items }),
      (e: { message: any }) => dispatch({ type: "ERROR", message: e.message })
    )
    const unsubBudget = observeBudget(uid, (budget: any) =>
      dispatch({ type: "SET_BUDGET", budget })
    )
    return () => {
      unsubTx()
      unsubBudget()
    }
  }, [uid])

  const addTransaction = useCallback(
    async (input: TransactionInput) => {
      if (!uid) throw new Error("Not signed in")
      await addTransactionService(uid, input, {
        transactions: stateRef.current.transactions,
        monthlyBudget: stateRef.current.monthlyBudget
      })
    },
    [uid]
  )

  const editTransaction = useCallback(
    async (id: string, input: TransactionInput) => {
      if (!uid) throw new Error("Not signed in")
      await editTransactionService(uid, id, input)
    },
    [uid]
  )

  const removeTransaction = useCallback(
    async (id: string) => {
      if (!uid) throw new Error("Not signed in")
      await removeTransactionService(uid, id)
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
      setDraftReceipt,
      pickReceiptFromGallery,
      prepareReceipt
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
