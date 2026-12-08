import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  updateDoc,
  Unsubscribe
} from "firebase/firestore"
import { db } from "@/infrastructure/firebase"
import { Transaction, TransactionInput } from "@/domain/models/transaction"

// users/{uid}/transactions/{id}  -> one document per transaction
const txRef = (uid: string) => collection(db, "users", uid, "transactions")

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
