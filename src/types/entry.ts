export const CATEGORIES = [
  "Adventure",
  "Food",
  "Culture",
  "Nature",
  "City",
  "Relax"
] as const

export type Category = (typeof CATEGORIES)[number]

export interface Entry {
  id: string
  title: string
  notes: string
  category: Category
  placeName: string
  latitude: number | null
  longitude: number | null
  /** Compressed JPEG stored as a data URI so it syncs across devices */
  photo: string | null
  favorite: boolean
  createdAt: number
  updatedAt: number
}

/** Fields the user edits in the form (the rest is managed by the service) */
export type EntryInput = Omit<Entry, "id" | "createdAt" | "updatedAt">
