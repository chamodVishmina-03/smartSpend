import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer
} from "react"
import { useAuth } from "@/context/AuthContext"
import {
  createEntry,
  deleteEntry,
  subscribeToEntries,
  updateEntry
} from "@/services/entries"
import { Entry, EntryInput } from "@/types/entry"

interface State {
  entries: Entry[]
  loading: boolean
  error: string | null
  /** photo captured on the camera screen, waiting to be used by the form */
  draftPhoto: string | null
}

type Action =
  | { type: "LOADING" }
  | { type: "SET_ENTRIES"; entries: Entry[] }
  | { type: "ERROR"; message: string }
  | { type: "RESET" }
  | { type: "SET_DRAFT_PHOTO"; photo: string | null }

const initialState: State = {
  entries: [],
  loading: true,
  error: null,
  draftPhoto: null
}

const reducer = (state: State, action: Action): State => {
  switch (action.type) {
    case "LOADING":
      return { ...state, loading: true, error: null }
    case "SET_ENTRIES":
      return { ...state, entries: action.entries, loading: false, error: null }
    case "ERROR":
      return { ...state, loading: false, error: action.message }
    case "RESET":
      return initialState
    case "SET_DRAFT_PHOTO":
      return { ...state, draftPhoto: action.photo }
  }
}

interface EntriesContextValue extends State {
  addEntry: (input: EntryInput) => Promise<void>
  editEntry: (id: string, changes: Partial<EntryInput>) => Promise<void>
  removeEntry: (id: string) => Promise<void>
  toggleFavorite: (entry: Entry) => Promise<void>
  setDraftPhoto: (photo: string | null) => void
}

const EntriesContext = createContext<EntriesContextValue | null>(null)

export const EntriesProvider = ({ children }: { children: ReactNode }) => {
  const { user } = useAuth()
  const uid = user?.uid
  const [state, dispatch] = useReducer(reducer, initialState)

  // Live-sync with Firestore whenever the signed-in user changes
  useEffect(() => {
    if (!uid) {
      dispatch({ type: "RESET" })
      return
    }
    dispatch({ type: "LOADING" })
    return subscribeToEntries(
      uid,
      (entries) => dispatch({ type: "SET_ENTRIES", entries }),
      (e) => dispatch({ type: "ERROR", message: e.message })
    )
  }, [uid])

  const addEntry = useCallback(
    async (input: EntryInput) => {
      if (!uid) throw new Error("Not signed in")
      await createEntry(uid, input)
    },
    [uid]
  )

  const editEntry = useCallback(
    async (id: string, changes: Partial<EntryInput>) => {
      if (!uid) throw new Error("Not signed in")
      await updateEntry(uid, id, changes)
    },
    [uid]
  )

  const removeEntry = useCallback(
    async (id: string) => {
      if (!uid) throw new Error("Not signed in")
      await deleteEntry(uid, id)
    },
    [uid]
  )

  const toggleFavorite = useCallback(
    (entry: Entry) => editEntry(entry.id, { favorite: !entry.favorite }),
    [editEntry]
  )

  const setDraftPhoto = useCallback(
    (photo: string | null) => dispatch({ type: "SET_DRAFT_PHOTO", photo }),
    []
  )

  const value = useMemo(
    () => ({
      ...state,
      addEntry,
      editEntry,
      removeEntry,
      toggleFavorite,
      setDraftPhoto
    }),
    [state, addEntry, editEntry, removeEntry, toggleFavorite, setDraftPhoto]
  )

  return (
    <EntriesContext.Provider value={value}>{children}</EntriesContext.Provider>
  )
}

export const useEntries = () => {
  const ctx = useContext(EntriesContext)
  if (!ctx) throw new Error("useEntries must be used inside <EntriesProvider>")
  return ctx
}
