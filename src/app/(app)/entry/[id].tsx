import { useState } from "react"
import { Alert, Linking, Pressable, ScrollView, StyleSheet, Text, View } from "react-native"
import { Image } from "expo-image"
import { router, Stack, useLocalSearchParams } from "expo-router"
import MaterialIcons from "@react-native-vector-icons/material-icons"
import Button from "@/components/Button"
import { useEntries } from "@/context/EntriesContext"
import { categoryColors, colors, radius } from "@/constants/theme"
import { formatDate } from "@/utils/format"

const EntryDetailScreen = () => {
  const { id } = useLocalSearchParams<{ id: string }>()
  const { entries, removeEntry, toggleFavorite } = useEntries()
  const [deleting, setDeleting] = useState(false)
  const entry = entries.find((e) => e.id === id)

  // After a delete the entry disappears from state; show nothing while navigating back
  if (!entry) {
    return (
      <View style={styles.center}>
        <Text style={{ color: colors.textMuted }}>Entry not found.</Text>
      </View>
    )
  }

  const handleDelete = () =>
    Alert.alert("Delete entry", "This memory will be permanently removed.", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          setDeleting(true)
          try {
            await removeEntry(entry.id)
            router.back()
          } catch {
            setDeleting(false)
            Alert.alert("Error", "Could not delete the entry. Try again.")
          }
        }
      }
    ])

  const openMap = () => {
    if (entry.latitude == null || entry.longitude == null) return
    Linking.openURL(
      `https://www.google.com/maps/search/?api=1&query=${entry.latitude},${entry.longitude}`
    )
  }

  return (
    <ScrollView contentContainerStyle={{ paddingBottom: 40 }}>
      <Stack.Screen
        options={{
          title: entry.title,
          headerRight: () => (
            <Pressable
              hitSlop={10}
              onPress={() => toggleFavorite(entry)}
              accessibilityLabel="Toggle favorite"
            >
              <MaterialIcons
                name={entry.favorite ? "favorite" : "favorite-border"}
                size={26}
                color={entry.favorite ? colors.danger : colors.primary}
              />
            </Pressable>
          )
        }}
      />
      {entry.photo ? (
        <Image source={{ uri: entry.photo }} style={styles.photo} contentFit="cover" />
      ) : (
        <View style={[styles.photo, styles.noPhoto]}>
          <MaterialIcons name="landscape" size={64} color={colors.textMuted} />
        </View>
      )}

      <View style={styles.body}>
        <View
          style={[
            styles.badge,
            { backgroundColor: categoryColors[entry.category] ?? colors.primary }
          ]}
        >
          <Text style={styles.badgeText}>{entry.category}</Text>
        </View>
        <Text style={styles.title}>{entry.title}</Text>
        <Text style={styles.date}>{formatDate(entry.createdAt)}</Text>

        {!!entry.placeName && (
          <Pressable style={styles.place} onPress={openMap}>
            <MaterialIcons name="place" size={20} color={colors.primary} />
            <Text style={styles.placeText}>{entry.placeName}</Text>
            {entry.latitude != null && (
              <MaterialIcons name="open-in-new" size={16} color={colors.primary} />
            )}
          </Pressable>
        )}

        {!!entry.notes && <Text style={styles.notes}>{entry.notes}</Text>}

        <View style={{ gap: 12, marginTop: 28 }}>
          <Button
            title="Edit entry"
            onPress={() =>
              router.push({ pathname: "/entry/form", params: { id: entry.id } })
            }
          />
          <Button
            title="Delete entry"
            variant="danger"
            loading={deleting}
            onPress={handleDelete}
          />
        </View>
      </View>
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
  photo: { width: "100%", height: 280, backgroundColor: colors.primarySoft },
  noPhoto: { alignItems: "center", justifyContent: "center" },
  body: { padding: 20 },
  badge: {
    alignSelf: "flex-start",
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: radius.pill
  },
  badgeText: { color: "#fff", fontWeight: "700", fontSize: 12 },
  title: { fontSize: 26, fontWeight: "800", color: colors.text, marginTop: 10 },
  date: { color: colors.textMuted, marginTop: 2 },
  place: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 14,
    backgroundColor: colors.primarySoft,
    padding: 10,
    borderRadius: radius.md,
    alignSelf: "flex-start"
  },
  placeText: { color: colors.primaryDark, fontWeight: "600", flexShrink: 1 },
  notes: { fontSize: 16, lineHeight: 24, color: colors.text, marginTop: 18 }
})

export default EntryDetailScreen
