import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
  User
} from "firebase/auth"
import { auth, isFirebaseConfigured } from "@/infrastructure/firebase"
import { AppUser } from "@/domain/models/user"

/** True when the Firebase keys from .env are present */
export const isBackendConfigured = isFirebaseConfigured

const toAppUser = (u: User): AppUser => ({
  uid: u.uid,
  email: u.email,
  displayName: u.displayName
})

/** Turns Firebase error codes into messages a user can understand */
const friendlyAuthError = (code?: string): string => {
  switch (code) {
    case "auth/invalid-email":
      return "That email address doesn't look right."
    case "auth/user-not-found":
    case "auth/wrong-password":
    case "auth/invalid-credential":
      return "Incorrect email or password."
    case "auth/email-already-in-use":
      return "An account with this email already exists."
    case "auth/weak-password":
      return "Password must be at least 6 characters."
    case "auth/network-request-failed":
      return "Network error. Check your connection and try again."
    case "auth/too-many-requests":
      return "Too many attempts. Please wait a moment and try again."
    case "auth/operation-not-allowed":
    case "auth/configuration-not-found":
      return "Email/Password sign-in is not enabled. In Firebase Console go to Authentication > Sign-in method and enable it."
    case "auth/invalid-api-key":
    case "auth/api-key-not-valid.-please-pass-a-valid-api-key.":
      return "Invalid Firebase API key. Check your .env values."
    default:
      return `Something went wrong${code ? ` (${code})` : ""}. Please try again.`
  }
}

/** Calls back whenever the signed-in user changes (also once at start-up) */
export const observeAuth = (onChange: (user: AppUser | null) => void) =>
  onAuthStateChanged(auth, (u) => onChange(u ? toAppUser(u) : null))

export const signIn = async (email: string, password: string) => {
  try {
    await signInWithEmailAndPassword(auth, email.trim(), password)
  } catch (e: any) {
    throw new Error(friendlyAuthError(e?.code))
  }
}

export const signUp = async (
  name: string,
  email: string,
  password: string
): Promise<AppUser> => {
  try {
    const cred = await createUserWithEmailAndPassword(auth, email.trim(), password)
    await updateProfile(cred.user, { displayName: name.trim() })
    return toAppUser(cred.user)
  } catch (e: any) {
    throw new Error(friendlyAuthError(e?.code))
  }
}

export const signOutUser = () => signOut(auth)

/** Sends Firebase's "reset your password" email to the given address */
export const sendPasswordReset = async (email: string) => {
  try {
    await sendPasswordResetEmail(auth, email.trim())
  } catch (e: any) {
    throw new Error(friendlyAuthError(e?.code))
  }
}
