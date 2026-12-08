import { useCallback, useMemo, useState } from "react"
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View
} from "react-native"
import { router } from "expo-router"
import { useSafeAreaInsets } from "react-native-safe-area-context"
import MaterialIcons from "@react-native-vector-icons/material-icons"
import EmptyState from "@/components/EmptyState"
import TransactionRow from "@/components/TransactionRow"
import { useAuth } from "@/context/AuthContext"
import { useTransactions } from "@/context/TransactionsContext"
import { colors, radius } from "@/constants/theme"
import {
  budgetUsagePercent,
  calculateBalance,
  filterByType,
  monthTotals,
  TransactionFilter
} from "@/domain/rules/summary"
import { formatMoney, monthLabel } from "@/utils/format"

const FILTERS: { label: string; value: TransactionFilter }[] = [
  { label: "All", value: "all" },
  { label: "Expense", value: "expense" },
  { label: "Income", value: "income" }
]

const HomeScreen = () => {
  const { user } = useAuth()
  const insets = useSafeAreaInsets()
  const { transactions, monthlyBudget, loading, error } = useTransactions()
  const [filter, setFilter] = useState<TransactionFilter>("all")

  // Business rules live in src/domain – the screen only displays the results
  const { income: monthIncome, expense: monthExpense } = useMemo(
    () => monthTotals(transactions, 0),
    [transactions]
  )
  const balance = calculateBalance(monthlyBudget, monthIncome, monthExpense)
  const usage = budgetUsagePercent(monthExpense, monthlyBudget)

  const visible = useMemo(
    () => filterByType(transactions, filter),
    [transactions, filter]
  )

  const openTransaction = useCallback(
    (id: string) =>
      router.push({ pathname: "/transaction/form", params: { id } }),
    []
  )

  const pct = Math.min(100, usage)
  const over = usage > 100

  const header = (
    <View>
      <Text style={styles.greet}>
        Hi, {user?.displayName?.split(" ")[0] || "there"}
      </Text>
      <Text style={styles.month}>{monthLabel(0)}</Text>

      <View style={styles.balanceCard}>
        <Text style={styles.balanceLabel}>Total balance</Text>
        <Text style={styles.balanceValue}>{formatMoney(balance)}</Text>
        <View style={styles.flow}>
          <View style={styles.flowItem}>
            <MaterialIcons name="south-west" size={16} color="#BFF0D6" />
            <Text style={styles.flowText}>{formatMoney(monthIncome)}</Text>
          </View>
          <View style={styles.flowItem}>
            <MaterialIcons name="north-east" size={16} color="#FFC9C9" />
            <Text style={styles.flowText}>{formatMoney(monthExpense)}</Text>
          </View>
        </View>
      </View>

      {monthlyBudget > 0 ? (
        <View style={styles.budget}>
          <View style={styles.budgetRow}>
            <Text style={styles.budgetTitle}>Monthly budget</Text>
            <Text style={{ color: over ? colors.danger : colors.textMuted, fontSize: 12 }}>
              {Math.round(usage)}% of{" "}
              {formatMoney(monthlyBudget)}
            </Text>
          </View>
          <View style={styles.track}>
            <View
              style={[
                styles.fill,
                {
                  width: `${pct}%`,
                  backgroundColor: pct >= 80 ? colors.danger : colors.success
                }
              ]}
            />
          </View>
        </View>
      ) : (
        <Pressable
          style={styles.budgetHint}
          onPress={() => router.push("/profile")}
        >
          <MaterialIcons name="savings" size={18} color={colors.primary} />
          <Text style={{ color: colors.primaryDark, flex: 1 }}>
            Set a monthly budget in Profile to get spending alerts.
          </Text>
        </Pressable>
      )}

      <View style={styles.filters}>
        {FILTERS.map((f) => (
          <Pressable
            key={f.value}
            onPress={() => setFilter(f.value)}
            style={[styles.chip, filter === f.value && styles.chipActive]}
          >
            <Text style={[styles.chipText, filter === f.value && { color: "#fff" }]}>
              {f.label}
            </Text>
          </Pressable>
        ))}
      </View>
      {!!error && <Text style={styles.error}>{error}</Text>}
    </View>
  )

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    )
  }

  return (
    <View style={{ flex: 1 }}>
      <FlatList
        data={visible}
        keyExtractor={(t) => t.id}
        renderItem={({ item }) => (
          <TransactionRow item={item} onPress={openTransaction} />
        )}
        ListHeaderComponent={header}
        ListEmptyComponent={
          <EmptyState
            icon="receipt-long"
            title="No transactions yet"
            message="Tap the + tab to add your first expense or income."
          />
        }
        contentContainerStyle={[styles.list, { paddingTop: insets.top + 16 }]}
        initialNumToRender={10}
        windowSize={7}
        removeClippedSubviews
      />
    </View>
  )
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
  list: { padding: 16, paddingBottom: 40 },
  greet: { fontSize: 13, color: colors.textMuted },
  month: { fontSize: 20, fontWeight: "800", color: colors.text, marginBottom: 12 },
  balanceCard: {
    backgroundColor: colors.primary,
    borderRadius: radius.lg,
    padding: 18,
    marginBottom: 14
  },
  balanceLabel: { color: "#CDEBED", fontSize: 13 },
  balanceValue: { color: "#fff", fontSize: 30, fontWeight: "800", marginVertical: 4 },
  flow: { flexDirection: "row", justifyContent: "space-between", marginTop: 8 },
  flowItem: { flexDirection: "row", alignItems: "center", gap: 4 },
  flowText: { color: "#fff", fontWeight: "600", fontSize: 13 },
  budget: { marginBottom: 14 },
  budgetRow: { flexDirection: "row", justifyContent: "space-between", marginBottom: 6 },
  budgetTitle: { fontWeight: "600", color: colors.text, fontSize: 13 },
  track: { height: 8, borderRadius: 4, backgroundColor: colors.border },
  fill: { height: 8, borderRadius: 4 },
  budgetHint: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: colors.primarySoft,
    padding: 12,
    borderRadius: radius.md,
    marginBottom: 14
  },
  filters: { flexDirection: "row", gap: 8, marginBottom: 4 },
  chip: {
    paddingHorizontal: 16,
    paddingVertical: 7,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border
  },
  chipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  chipText: { color: colors.text, fontWeight: "600", fontSize: 13 },
  error: {
    backgroundColor: "#FDECEC",
    color: colors.danger,
    padding: 12,
    borderRadius: 10,
    marginTop: 8
  }
})

export default HomeScreen
