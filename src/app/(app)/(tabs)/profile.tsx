import { useMemo, useState } from "react"
import { Alert, ScrollView, StyleSheet, Text, View } from "react-native"
import MaterialIcons from "@react-native-vector-icons/material-icons"
import Button from "@/components/Button"
import Input from "@/components/Input"
import { useAuth } from "@/context/AuthContext"
import { useTransactions } from "@/context/TransactionsContext"
import { colors, radius, shadow } from "@/constants/theme"
import { monthTotals } from "@/business/rules/summary"
import { parseBudget } from "@/business/rules/validation"
import { formatMoney } from "@/utils/format"

const ProfileScreen = () => {
  const { user, logout } = useAuth()
  const { transactions, monthlyBudget, setMonthlyBudget } = useTransactions()
  const [budget, setBudget] = useState(monthlyBudget ? String(monthlyBudget) : "")

  const spent = useMemo(() => monthTotals(transactions, 0).expense, [transactions])
  const initial = (user?.displayName || user?.email || "?").charAt(0).toUpperCase()

  const saveBudget = () => {
    const value = parseBudget(budget)
    if (value === null) return Alert.alert("Budget", "Enter a valid amount.")
    // Optimistic: the app updates instantly, Firestore syncs in the background
    setMonthlyBudget(value).catch(() =>
      Alert.alert("Sync failed", "Could not save the budget to the server.")
    )
    Alert.alert("Saved", value > 0 ? `Budget set to ${formatMoney(value)}.` : "Budget removed.")
  }

  const confirmLogout = () =>
    Alert.alert("Sign out", "Are you sure you want to sign out?", [
      { text: "Cancel", style: "cancel" },
      { text: "Sign out", style: "destructive", onPress: () => logout() }
    ])



  return (
    <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
      {/* Profile header */}
      <View style={styles.header}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{initial}</Text>
        </View>
        <Text style={styles.name}>{user?.displayName || "SpendSmart user"}</Text>
        <Text style={styles.email}>{user?.email}</Text>
      </View>

      {/* Quick stats */}
      <View style={styles.stats}>
        <View style={styles.stat}>
          <MaterialIcons name="receipt-long" size={22} color={colors.primary} />
          <Text style={styles.statValue}>{transactions.length}</Text>
          <Text style={styles.statLabel}>Transactions</Text>
        </View>
        <View style={styles.stat}>
          <MaterialIcons name="north-east" size={22} color={colors.danger} />
          <Text style={styles.statValue}>{formatMoney(spent)}</Text>
          <Text style={styles.statLabel}>Spent this month</Text>
        </View>
      </View>

      {/* Budget */}
      <View style={styles.card}>
        <View style={styles.cardHead}>
          <View style={styles.cardIcon}>
            <MaterialIcons name="savings" size={20} color={colors.primary} />
          </View>
          <Text style={styles.cardTitle}>Monthly budget</Text>
        </View>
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
        <Button title="Save budget" onPress={saveBudget} />
      </View>

      <View style={{ marginTop: 20 }}>
        <Button title="Sign out" variant="soft" onPress={confirmLogout} />
      </View>
    </ScrollView>
  )
}




const styles = StyleSheet.create({
  container: { padding: 16, paddingBottom: 40 },
  header: { alignItems: "center", paddingVertical: 16 },
  avatar: {
    width: 92,
    height: 92,
    borderRadius: 46,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 4,
    borderColor: colors.primarySoft
  },
  avatarText: { fontSize: 38, fontWeight: "800", color: "#fff" },
  name: { fontSize: 22, fontWeight: "800", color: colors.text, marginTop: 12 },
  email: { color: colors.textMuted, marginTop: 2 },
  stats: { flexDirection: "row", gap: 12, marginBottom: 16 },
  stat: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: 16,
    gap: 4,
    ...shadow.card
  },
  statValue: { fontSize: 18, fontWeight: "800", color: colors.text, marginTop: 4 },
  statLabel: { fontSize: 12, color: colors.textMuted },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: 16,
    ...shadow.card
  },
  cardHead: { flexDirection: "row", alignItems: "center", gap: 10 },
  cardIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.primarySoft,
    alignItems: "center",
    justifyContent: "center"
  },
  cardTitle: { fontSize: 16, fontWeight: "800", color: colors.text },
  cardHint: { fontSize: 12, color: colors.textMuted, marginTop: 10, marginBottom: 14 }
})

export default ProfileScreen
