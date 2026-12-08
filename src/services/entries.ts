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
import { db } from "@/config/firebase"
import { Entry, EntryInput } from "@/types/entry"

// Every user's entries live under users/{uid}/entries
const entriesRef = (uid: string) => collection(db, "users", uid, "entries")

/** READ – real-time subscription to the user's entries (newest first) */
export const subscribeToEntries = (
  uid: string,
  onData: (entries: Entry[]) => void,
  onError: (error: Error) => void
): Unsubscribe =>
  onSnapshot(
    query(entriesRef(uid), orderBy("createdAt", "desc")),
    (snapshot) =>
      onData(
        snapshot.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Entry, "id">) }))
      ),
    onError
  )

/** CREATE */
export const createEntry = async (uid: string, input: EntryInput) => {
  const now = Date.now()
  const ref = await addDoc(entriesRef(uid), {
    ...input,
    createdAt: now,
    updatedAt: now
  })
  return ref.id
}

/** UPDATE */
export const updateEntry = async (
  uid: string,
  id: string,
  changes: Partial<EntryInput>
) => {
  await updateDoc(doc(db, "users", uid, "entries", id), {
    ...changes,
    updatedAt: Date.now()
  })
}

/** DELETE */
export const deleteEntry = async (uid: string, id: string) => {
  await deleteDoc(doc(db, "users", uid, "entries", id))
}
