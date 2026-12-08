import { Alert, StyleSheet, Text, View } from "react-native"
import MaterialIcons from "@react-native-vector-icons/material-icons"
import Button from "@/components/Button"
import { useAuth } from "@/context/AuthContext"
import { useEntries } from "@/context/EntriesContext"
import { colors, radius } from "@/constants/theme"

const ProfileScreen = () => {
  const { user, logout } = useAuth()
  const { entries } = useEntries()

  const places = new Set(entries.map((e) => e.placeName).filter(Boolean)).size
  const favorites = entries.filter((e) => e.favorite).length

  const confirmLogout = () =>
    Alert.alert("Sign out", "Are you sure you want to sign out?", [
      { text: "Cancel", style: "cancel" },
      { text: "Sign out", style: "destructive", onPress: () => logout() }
    ])

  return (
    <View style={styles.container}>
      <View style={styles.avatar}>
        <MaterialIcons name="person" size={52} color="#fff" />
      </View>
      <Text style={styles.name}>{user?.displayName || "Traveller"}</Text>
      <Text style={styles.email}>{user?.email}</Text>

      <View style={styles.stats}>
        <Stat label="Entries" value={entries.length} />
        <Stat label="Places" value={places} />
        <Stat label="Favorites" value={favorites} />
      </View>

      <View style={{ alignSelf: "stretch", marginTop: 32 }}>
        <Button title="Sign out" variant="outline" onPress={confirmLogout} />
      </View>
    </View>
  )
}

const Stat = ({ label, value }: { label: string; value: number }) => (
  <View style={styles.stat}>
    <Text style={styles.statValue}>{value}</Text>
    <Text style={styles.statLabel}>{label}</Text>
  </View>
)

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: "center", padding: 24, paddingTop: 40 },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center"
  },
  name: { fontSize: 24, fontWeight: "800", color: colors.text, marginTop: 14 },
  email: { color: colors.textMuted, marginTop: 2 },
  stats: {
    flexDirection: "row",
    gap: 12,
    marginTop: 28,
    alignSelf: "stretch"
  },
  stat: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    paddingVertical: 16,
    alignItems: "center"
  },
  statValue: { fontSize: 24, fontWeight: "800", color: colors.primary },
  statLabel: { color: colors.textMuted, fontSize: 12, marginTop: 2 }
})

export default ProfileScreen
