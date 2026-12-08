import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  setDoc,
  updateDoc,
  Unsubscribe
} from "firebase/firestore"
import { db } from "@/config/firebase"
import { Transaction, TransactionInput } from "@/types/transaction"

// users/{uid}/transactions/{id}      -> one document per transaction
// users/{uid}/settings/main          -> { monthlyBudget }
const txRef = (uid: string) => collection(db, "users", uid, "transactions")
const settingsRef = (uid: string) => doc(db, "users", uid, "settings", "main")

/** READ – live list of transactions, newest first */
export const subscribeToTransactions = (
  uid: string,
  onData: (items: Transaction[]) => void,
  onError: (e: Error) => void
): Unsubscribe =>
  onSnapshot(
    query(txRef(uid), orderBy("date", "desc")),
    (snap) =>
      onData(
        snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Transaction, "id">) }))
      ),
    onError
  )

/** CREATE */
export const createTransaction = async (uid: string, input: TransactionInput) => {
  const now = Date.now()
  await addDoc(txRef(uid), { ...input, createdAt: now, updatedAt: now })
}

/** UPDATE */
export const updateTransaction = async (
  uid: string,
  id: string,
  changes: Partial<TransactionInput>
) => {
  await updateDoc(doc(db, "users", uid, "transactions", id), {
    ...changes,
    updatedAt: Date.now()
  })
}

/** DELETE */
export const deleteTransaction = async (uid: string, id: string) => {
  await deleteDoc(doc(db, "users", uid, "transactions", id))
}

/** Monthly budget (stored per user) */
export const subscribeToBudget = (
  uid: string,
  onData: (budget: number) => void
): Unsubscribe =>
  onSnapshot(
    settingsRef(uid),
    (snap) => onData(snap.exists() ? Number(snap.data().monthlyBudget) || 0 : 0),
    () => onData(0)
  )

export const saveBudget = async (uid: string, monthlyBudget: number) => {
  await setDoc(settingsRef(uid), { monthlyBudget }, { merge: true })
}
