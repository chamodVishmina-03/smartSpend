export const MIN_PASSWORD_LENGTH = 6

export const isValidEmail = (email: string) => /^\S+@\S+\.\S+$/.test(email)

/** Amount of a transaction: must be a number greater than 0 */
export const parseAmount = (text: string): number | null => {
  const value = parseFloat(text)
  return !isNaN(value) && value > 0 ? value : null
}

/** Monthly budget: a number, 0 means "turn off" */
export const parseBudget = (text: string): number | null => {
  const value = parseFloat(text)
  return !isNaN(value) && value >= 0 ? value : null
}
