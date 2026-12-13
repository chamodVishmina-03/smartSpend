import { doc, onSnapshot, setDoc, Unsubscribe } from "firebase/firestore"
import { db } from "@/database/firebase"

// users/{uid}/settings/main -> { monthlyBudget }
const settingsRef = (uid: string) => doc(db, "users", uid, "settings", "main")


export const subscribeToBudget = (
  uid: string,
  onData: (budget: number) => void
): Unsubscribe =>
  onSnapshot(
    settingsRef(uid),
    (snap) => onData(snap.exists() ? Number(snap.data().monthlyBudget) || 0 : 0),
    () => onData(0)
  )


  // save budget 
export const saveBudget = async (uid: string, monthlyBudget: number) => {
  await setDoc(settingsRef(uid), { monthlyBudget }, { merge: true })
}
