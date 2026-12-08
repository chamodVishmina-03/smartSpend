import { useMemo } from "react"
import EmptyState from "@/components/EmptyState"
import EntryList from "@/components/EntryList"
import { useEntries } from "@/context/EntriesContext"

const FavoritesScreen = () => {
  const { entries } = useEntries()
  const favorites = useMemo(() => entries.filter((e) => e.favorite), [entries])

  return (
    <EntryList
      data={favorites}
      empty={
        <EmptyState
          icon="favorite-border"
          title="No favorites yet"
          message="Tap the heart on any entry to keep it here."
        />
      }
    />
  )
}

export default FavoritesScreen
