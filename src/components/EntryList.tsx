import { ReactElement, useCallback } from "react"
import { ActivityIndicator, FlatList, StyleSheet, Text, View } from "react-native"
import { router } from "expo-router"
import EntryCard from "@/components/EntryCard"
import { useEntries } from "@/context/EntriesContext"
import { colors } from "@/constants/theme"
import { Entry } from "@/types/entry"

interface Props {
  data: Entry[]
  header?: ReactElement
  empty: ReactElement
}

/** Shared list used by the Journal and Favorites tabs */
const EntryList = ({ data, header, empty }: Props) => {
  const { loading, error, toggleFavorite } = useEntries()

  const openEntry = useCallback(
    (id: string) => router.push({ pathname: "/entry/[id]", params: { id } }),
    []
  )

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    )
  }

  return (
    <FlatList
      data={data}
      keyExtractor={(item) => item.id}
      renderItem={({ item }) => (
        <EntryCard
          entry={item}
          onPress={openEntry}
          onToggleFavorite={toggleFavorite}
        />
      )}
      ListHeaderComponent={
        <>
          {!!error && <Text style={styles.error}>{error}</Text>}
          {header}
        </>
      }
      ListEmptyComponent={empty}
      contentContainerStyle={styles.list}
      keyboardShouldPersistTaps="handled"
      initialNumToRender={5}
      windowSize={7}
      removeClippedSubviews
    />
  )
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
  list: { padding: 16, paddingBottom: 100 },
  error: {
    backgroundColor: "#FDECEC",
    color: colors.danger,
    padding: 12,
    borderRadius: 10,
    marginBottom: 12
  }
})

export default EntryList
