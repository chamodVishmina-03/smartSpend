import { useMemo, useState } from "react"
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View
} from "react-native"
import { router } from "expo-router"
import MaterialIcons from "@react-native-vector-icons/material-icons"
import EmptyState from "@/components/EmptyState"
import EntryList from "@/components/EntryList"
import { useEntries } from "@/context/EntriesContext"
import { colors, radius } from "@/constants/theme"
import { CATEGORIES } from "@/types/entry"

const JournalScreen = () => {
  const { entries } = useEntries()
  const [search, setSearch] = useState("")
  const [category, setCategory] = useState<string | null>(null)

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return entries.filter(
      (e) =>
        (!category || e.category === category) &&
        (!q ||
          e.title.toLowerCase().includes(q) ||
          e.placeName.toLowerCase().includes(q) ||
          e.notes.toLowerCase().includes(q))
    )
  }, [entries, search, category])

  const header = (
    <View style={{ marginBottom: 12 }}>
      <View style={styles.searchBox}>
        <MaterialIcons name="search" size={22} color={colors.textMuted} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search title, place or notes"
          placeholderTextColor={colors.textMuted}
          value={search}
          onChangeText={setSearch}
          returnKeyType="search"
        />
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        {[null, ...CATEGORIES].map((c) => {
          const active = category === c
          return (
            <Pressable
              key={c ?? "all"}
              onPress={() => setCategory(c)}
              style={[styles.chip, active && styles.chipActive]}
            >
              <Text style={[styles.chipText, active && { color: "#fff" }]}>
                {c ?? "All"}
              </Text>
            </Pressable>
          )
        })}
      </ScrollView>
    </View>
  )

  return (
    <View style={{ flex: 1 }}>
      <EntryList
        data={filtered}
        header={header}
        empty={
          entries.length === 0 ? (
            <EmptyState
              icon="photo-camera"
              title="No memories yet"
              message="Tap the + button to add your first trip entry."
            />
          ) : (
            <EmptyState
              icon="search-off"
              title="No matches"
              message="Try a different search or category."
            />
          )
        }
      />
      <Pressable
        style={styles.fab}
        onPress={() =>
          router.push({ pathname: "/entry/form", params: {} })
        }
        accessibilityLabel="Add entry"
      >
        <MaterialIcons name="add" size={32} color="#fff" />
      </Pressable>
    </View>
  )
}

const styles = StyleSheet.create({
  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.surface,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 14,
    height: 46,
    marginBottom: 12
  },
  searchInput: { flex: 1, marginLeft: 8, fontSize: 15, color: colors.text },
  chip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    marginRight: 8
  },
  chipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  chipText: { color: colors.text, fontWeight: "600", fontSize: 13 },
  fab: {
    position: "absolute",
    right: 20,
    bottom: 24,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
    elevation: 6,
    shadowColor: "#000",
    shadowOpacity: 0.25,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 }
  }
})

export default JournalScreen
