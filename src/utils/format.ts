export const formatDate = (timestamp: number) =>
  new Date(timestamp).toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric"
  })

export const friendlyAuthError = (code?: string): string => {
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

export const isValidEmail = (email: string) => /^\S+@\S+\.\S+$/.test(email)
