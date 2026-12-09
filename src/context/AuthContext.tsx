import {
  createContext,
  ReactNode,
  SetStateAction,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState
} from "react"
import * as authService from "@/business/services/authService"
import { AppUser } from "@/models/user"

interface AuthContextValue {
  user: AppUser | null
  /** true until the saved session has been restored (or not) */
  initializing: boolean
  /** false when the Firebase keys are missing from .env */
  isConfigured: boolean
  login: (email: string, password: string) => Promise<void>
  register: (
    name: string,
    email: string,
    password: string,
    confirm: string
  ) => Promise<void>
  logout: () => Promise<void>
  resetPassword: (email: string) => Promise<void>
}

const AuthContext = createContext<AuthContextValue | null>(null)

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<AppUser | null>(null)
  const [initializing, setInitializing] = useState(true)

  useEffect(
    () =>
      authService.observeAuthState((appUser: SetStateAction<AppUser | null>) => {
        setUser(appUser)
        setInitializing(false)
      }),
    []
  )

  const login = useCallback(
    (email: string, password: string) => authService.login(email, password),
    []
  )

  const register = useCallback(
    async (name: string, email: string, password: string, confirm: string) => {
      // the service returns the user with the display name already saved
      setUser(await authService.register(name, email, password, confirm))
    },
    []
  )

  const logout = useCallback(() => authService.logout(), [])

  const resetPassword = useCallback(
    (email: string) => authService.resetPassword(email),
    []
  )

  const value = useMemo(
    () => ({
      user,
      initializing,
      isConfigured: authService.isBackendConfigured,
      login,
      register,
      logout,
      resetPassword
    }),
    [user, initializing, login, register, logout, resetPassword]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export const useAuth = () => {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>")
  return ctx
}
