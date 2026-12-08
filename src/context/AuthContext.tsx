import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState
} from "react"
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
  User
} from "firebase/auth"
import { auth } from "@/config/firebase"
import { friendlyAuthError } from "@/utils/format"

interface AuthContextValue {
  user: User | null
  /** true until Firebase has restored (or not) the saved session */
  initializing: boolean
  login: (email: string, password: string) => Promise<void>
  register: (name: string, email: string, password: string) => Promise<void>
  logout: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | null>(null)

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null)
  const [initializing, setInitializing] = useState(true)
  const [profileVersion, setProfileVersion] = useState(0)

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser)
      setInitializing(false)
    })
    return unsubscribe
  }, [])

  const login = useCallback(async (email: string, password: string) => {
    try {
      await signInWithEmailAndPassword(auth, email.trim(), password)
    } catch (e: any) {
      throw new Error(friendlyAuthError(e?.code))
    }
  }, [])

  const register = useCallback(
    async (name: string, email: string, password: string) => {
      try {
        const cred = await createUserWithEmailAndPassword(
          auth,
          email.trim(),
          password
        )
        await updateProfile(cred.user, { displayName: name.trim() })
        // updateProfile mutates the user in place, so bump a counter to re-render
        setProfileVersion((v) => v + 1)
      } catch (e: any) {
        throw new Error(friendlyAuthError(e?.code))
      }
    },
    []
  )

  const logout = useCallback(async () => {
    await signOut(auth)
  }, [])

  const value = useMemo(
    () => ({ user, initializing, login, register, logout }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [user, profileVersion, initializing, login, register, logout]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export const useAuth = () => {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>")
  return ctx
}
