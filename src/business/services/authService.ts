import {
  isBackendConfigured,
  observeAuth,
  sendPasswordReset,
  signIn,
  signOutUser,
  signUp
} from "@/repository/authRepository"
import { isValidEmail, MIN_PASSWORD_LENGTH } from "@/business/rules/validation"
import { AppUser } from "@/models/user"

export { isBackendConfigured }




/** Calls back whenever the signed-in user changes */
export const observeAuthState = observeAuth

const assertEmail = (email: string) => {
  if (!isValidEmail(email)) throw new Error("Enter a valid email address.")
}

const assertPassword = (password: string) => {
  if (password.length < MIN_PASSWORD_LENGTH) {
    throw new Error(`Password must be at least ${MIN_PASSWORD_LENGTH} characters.`)
  }
}





/** Validates the credentials and signs in */
export const login = async (email: string, password: string) => {
  assertEmail(email)
  assertPassword(password)
  await signIn(email, password)
}



/** Validates the sign-up form and  creates the account */
export const register = async (
  name: string,
  email: string,
  password: string,
  confirm: string
): Promise<AppUser> => {
  if (!name.trim()) throw new Error("Please enter your name.")
  assertEmail(email)
  assertPassword(password)
  if (password !== confirm) throw new Error("Passwords do not match.")
  return signUp(name, email, password)
}





// Signout 
export const logout = () => signOutUser()





//Reset Password
export const resetPassword = async (email: string) => {
  assertEmail(email)
  await sendPasswordReset(email)
}
