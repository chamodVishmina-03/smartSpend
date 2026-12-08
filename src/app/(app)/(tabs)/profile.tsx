import { useState } from "react"
import { Alert, ScrollView, StyleSheet, Text, View } from "react-native"
import MaterialIcons from "@react-native-vector-icons/material-icons"
import Button from "@/components/Button"
import Input from "@/components/Input"
import { useAuth } from "@/context/AuthContext"
import { useTransactions } from "@/context/TransactionsContext"
import { colors, radius } from "@/constants/theme"
import { formatMoney } from "@/utils/money"

const ProfileScreen = () => {
  const { user, logout } = useAuth()
  const { transactions, monthlyBudget, setMonthlyBudget } = useTransactions()
  const [budget, setBudget] = useState(monthlyBudget ? String(monthlyBudget) : "")
  const [saving, setSaving] = useState(false)

  const saveBudget = async () => {
    const value = parseFloat(budget)
    if (isNaN(value) || value < 0) return Alert.alert("Budget", "Enter a valid amount.")
    setSaving(true)
    try {
      await setMonthlyBudget(value)
      Alert.alert("Saved", value > 0 ? `Budget set to ${formatMoney(value)}.` : "Budget removed.")
    } catch {
      Alert.alert("Error", "Could not save the budget.")
    } finally {
      setSaving(false)
    }
  }

  const confirmLogout = () =>
    Alert.alert("Sign out", "Are you sure you want to sign out?", [
      { text: "Cancel", style: "cancel" },
      { text: "Sign out", style: "destructive", onPress: () => logout() }
    ])

  return (
    <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
      <View style={styles.avatar}>
        <MaterialIcons name="person" size={52} color="#fff" />
      </View>
      <Text style={styles.name}>{user?.displayName || "SpendSmart user"}</Text>
      <Text style={styles.email}>{user?.email}</Text>
      <Text style={styles.count}>{transactions.length} transactions recorded</Text>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Monthly budget</Text>
        <Text style={styles.cardHint}>
          You&apos;ll get a notification at 80% and when you go over. Enter 0 to turn it off.
        </Text>
        <Input
          label="Budget (Rs.)"
          value={budget}
          onChangeText={(v) => setBudget(v.replace(/[^0-9.]/g, ""))}
          keyboardType="decimal-pad"
          placeholder="30000"
        />
        <Button title="Save budget" onPress={saveBudget} loading={saving} />
      </View>

      <View style={{ alignSelf: "stretch", marginTop: 24 }}>
        <Button title="Sign out" variant="outline" onPress={confirmLogout} />
      </View>
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  container: { alignItems: "center", padding: 24, paddingTop: 32 },
  avatar: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center"
  },
  name: { fontSize: 22, fontWeight: "800", color: colors.text, marginTop: 12 },
  email: { color: colors.textMuted, marginTop: 2 },
  count: { color: colors.textMuted, fontSize: 12, marginTop: 4, marginBottom: 24 },
  card: {
    alignSelf: "stretch",
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: 16
  },
  cardTitle: { fontSize: 16, fontWeight: "700", color: colors.text },
  cardHint: { fontSize: 12, color: colors.textMuted, marginTop: 4, marginBottom: 14 }
})

export default ProfileScreen
