import { memo } from "react"
import { Pressable, StyleSheet, Text, View } from "react-native"
import { Image } from "expo-image"
import MaterialIcons from "@react-native-vector-icons/material-icons"
import { categoryColors, colors, radius } from "@/constants/theme"
import { Entry } from "@/types/entry"
import { formatDate } from "@/utils/format"

interface Props {
  entry: Entry
  onPress: (id: string) => void
  onToggleFavorite: (entry: Entry) => void
}

// memo + stable callbacks from the parent => only changed cards re-render
const EntryCard = ({ entry, onPress, onToggleFavorite }: Props) => (
  <Pressable
    onPress={() => onPress(entry.id)}
    style={({ pressed }) => [styles.card, pressed && { opacity: 0.9 }]}
    accessibilityRole="button"
    accessibilityLabel={`Open entry ${entry.title}`}
  >
    {entry.photo ? (
      <Image
        source={{ uri: entry.photo }}
        style={styles.photo}
        contentFit="cover"
        transition={200}
      />
    ) : (
      <View style={[styles.photo, styles.noPhoto]}>
        <MaterialIcons name="landscape" size={40} color={colors.textMuted} />
      </View>
    )}

    <View style={styles.body}>
      <View style={styles.rowBetween}>
        <View
          style={[
            styles.badge,
            { backgroundColor: categoryColors[entry.category] ?? colors.primary }
          ]}
        >
          <Text style={styles.badgeText}>{entry.category}</Text>
        </View>
        <Pressable
          hitSlop={10}
          onPress={() => onToggleFavorite(entry)}
          accessibilityLabel="Toggle favorite"
        >
          <MaterialIcons
            name={entry.favorite ? "favorite" : "favorite-border"}
            size={24}
            color={entry.favorite ? colors.danger : colors.textMuted}
          />
        </Pressable>
      </View>

      <Text style={styles.title} numberOfLines={1}>
        {entry.title}
      </Text>
      {!!entry.placeName && (
        <View style={styles.row}>
          <MaterialIcons name="place" size={14} color={colors.primary} />
          <Text style={styles.meta} numberOfLines={1}>
            {entry.placeName}
          </Text>
        </View>
      )}
      <Text style={styles.date}>{formatDate(entry.createdAt)}</Text>
    </View>
  </Pressable>
)

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    marginBottom: 16,
    overflow: "hidden",
    elevation: 2,
    shadowColor: "#000",
    shadowOpacity: 0.07,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 }
  },
  photo: { width: "100%", height: 170, backgroundColor: colors.primarySoft },
  noPhoto: { alignItems: "center", justifyContent: "center" },
  body: { padding: 14, gap: 4 },
  rowBetween: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center"
  },
  row: { flexDirection: "row", alignItems: "center", gap: 4 },
  badge: { paddingHorizontal: 10, paddingVertical: 3, borderRadius: radius.pill },
  badgeText: { color: "#fff", fontSize: 11, fontWeight: "700" },
  title: { fontSize: 18, fontWeight: "700", color: colors.text, marginTop: 6 },
  meta: { fontSize: 13, color: colors.textMuted, flex: 1 },
  date: { fontSize: 12, color: colors.textMuted }
})

export default memo(EntryCard)
