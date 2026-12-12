import { useCallback, useMemo, useState } from "react"
import {
  ActivityIndicator,
  Pressable,
  SectionList,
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
import { colors, radius, shadow } from "@/constants/theme"
import { Transaction } from "@/models/transaction"
import {
  budgetUsagePercent,
  calculateBalance,
  filterByType,
  groupByDay,
  monthTotals,
  TransactionFilter
} from "@/business/rules/summary"
import { formatMoney, formatShortDate, monthLabel } from "@/utils/format"

const FILTERS: { label: string; value: TransactionFilter }[] = [
  { label: "All", value: "all" },
  { label: "Expense", value: "expense" },
  { label: "Income", value: "income" }
]

interface Section {
  title: string
  data: Transaction[]
}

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
  const over = monthlyBudget > 0 && monthExpense > monthlyBudget
  const barColor = over || usage >= 80 ? colors.danger : colors.success

  const sections: Section[] = useMemo(
    () =>
      groupByDay(filterByType(transactions, filter)).map((g) => ({
        title: formatShortDate(g.day),
        data: g.items
      })),
    [transactions, filter]
  )

  const openTransaction = useCallback(
    (id: string) =>
      router.push({ pathname: "/transaction/form", params: { id } }),
    []
  )

  const name = user?.displayName?.split(" ")[0] || "there"
  const initial = (user?.displayName || user?.email || "?").charAt(0).toUpperCase()

  
  const header = (
    <View>
      {/* Greeting */}
      <View style={styles.topRow}>
        <View>
          <Text style={styles.greet}>Hello, {name}</Text>
          <Text style={styles.month}>{monthLabel(0)}</Text>
        </View>
        <Pressable
          style={styles.avatar}
          onPress={() => router.push("/profile")}
          accessibilityLabel="Open profile"
        >
          <Text style={styles.avatarText}>{initial}</Text>
        </Pressable>
      </View>

      {/* Balance card */}
      <View style={styles.balanceCard}>
        <View style={styles.circleA} />
        <View style={styles.circleB} />
        <Text style={styles.balanceLabel}>Balance left this month</Text>
        <Text style={styles.balanceValue}>{formatMoney(balance)}</Text>
        <View style={styles.flowRow}>
          <View style={styles.flowPill}>
            <View style={[styles.flowIcon, { backgroundColor: "rgba(255,255,255,0.22)" }]}>
              <MaterialIcons name="south-west" size={16} color="#fff" />
            </View>
            <View>
              <Text style={styles.flowLabel}>Income</Text>
              <Text style={styles.flowValue}>{formatMoney(monthIncome)}</Text>
            </View>
          </View>
          <View style={styles.flowPill}>
            <View style={[styles.flowIcon, { backgroundColor: "rgba(255,255,255,0.22)" }]}>
              <MaterialIcons name="north-east" size={16} color="#fff" />
            </View>
            <View>
              <Text style={styles.flowLabel}>Expenses</Text>
              <Text style={styles.flowValue}>{formatMoney(monthExpense)}</Text>
            </View>
          </View>
        </View>
      </View>

      {/* Budget card */}
      {monthlyBudget > 0 ? (
        <View style={styles.budgetCard}>
          <View style={styles.budgetTop}>
            <Text style={styles.budgetTitle}>Monthly budget</Text>
            <View
              style={[
                styles.usagePill,
                { backgroundColor: over || usage >= 80 ? colors.dangerSoft : colors.successSoft }
              ]}
            >
              <Text style={[styles.usageText, { color: barColor }]}>
                {Math.round(usage)}% used
              </Text>
            </View>
          </View>
          <View style={styles.track}>
            <View
              style={[
                styles.fill,
                { width: `${Math.min(100, usage)}%`, backgroundColor: barColor }
              ]}
            />
          </View>
          <Text style={styles.budgetFoot}>
            {over
              ? `Over budget by ${formatMoney(monthExpense - monthlyBudget)}`
              : `${formatMoney(monthlyBudget - monthExpense)} left of ${formatMoney(monthlyBudget)}`}
          </Text>
        </View>
      ) : (
        <Pressable style={styles.budgetHint} onPress={() => router.push("/profile")}>
          <View style={styles.hintIcon}>
            <MaterialIcons name="savings" size={20} color={colors.primary} />
          </View>
          <Text style={styles.hintText}>
            Set a monthly budget in Profile to track spending and get alerts.
          </Text>
          <MaterialIcons name="chevron-right" size={22} color={colors.primary} />
        </Pressable>
      )}

      {/* Filter */}
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Transactions</Text>
      </View>
      <View style={styles.segment}>
        {FILTERS.map((f) => (
          <Pressable
            key={f.value}
            onPress={() => setFilter(f.value)}
            style={[styles.segItem, filter === f.value && styles.segActive]}
          >
            <Text style={[styles.segText, filter === f.value && { color: colors.primary }]}>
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
    <SectionList
      sections={sections}
      keyExtractor={(t) => t.id}
      renderItem={({ item }) => <TransactionRow item={item} onPress={openTransaction} />}
      renderSectionHeader={({ section }) => (
        <Text style={styles.dayLabel}>{section.title}</Text>
      )}
      stickySectionHeadersEnabled={false}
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
    />
  )
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
  list: { paddingHorizontal: 16, paddingBottom: 32 },
  topRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 16
  },
  greet: { fontSize: 14, color: colors.textMuted },
  month: { fontSize: 22, fontWeight: "800", color: colors.text, marginTop: 2 },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.primarySoft,
    alignItems: "center",
    justifyContent: "center"
  },
  avatarText: { fontSize: 18, fontWeight: "800", color: colors.primary },

  balanceCard: {
    backgroundColor: colors.primary,
    borderRadius: radius.xl,
    padding: 20,
    marginBottom: 14,
    overflow: "hidden",
    shadowColor: colors.primary,
    shadowOpacity: 0.35,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
    elevation: 6
  },
  circleA: {
    position: "absolute",
    top: -50,
    right: -40,
    width: 170,
    height: 170,
    borderRadius: 85,
    backgroundColor: "rgba(255,255,255,0.09)"
  },
  circleB: {
    position: "absolute",
    bottom: -60,
    left: -30,
    width: 130,
    height: 130,
    borderRadius: 65,
    backgroundColor: "rgba(255,255,255,0.07)"
  },
  balanceLabel: { color: "#CDEBED", fontSize: 13, fontWeight: "600" },
  balanceValue: { color: "#fff", fontSize: 34, fontWeight: "800", marginVertical: 6 },
  flowRow: { flexDirection: "row", gap: 10, marginTop: 10 },
  flowPill: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: "rgba(255,255,255,0.14)",
    borderRadius: radius.md,
    padding: 10
  },
  flowIcon: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center"
  },
  flowLabel: { color: "#CDEBED", fontSize: 11 },
  flowValue: { color: "#fff", fontSize: 13, fontWeight: "700" },

  budgetCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: 16,
    marginBottom: 6,
    ...shadow.card
  },
  budgetTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12
  },
  budgetTitle: { fontWeight: "700", color: colors.text, fontSize: 15 },
  usagePill: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: radius.pill },
  usageText: { fontSize: 12, fontWeight: "700" },
  track: { height: 10, borderRadius: 5, backgroundColor: colors.border },
  fill: { height: 10, borderRadius: 5 },
  budgetFoot: { marginTop: 10, fontSize: 12, color: colors.textMuted },
  budgetHint: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: colors.primarySoft,
    padding: 14,
    borderRadius: radius.lg,
    marginBottom: 6
  },
  hintIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.surface,
    alignItems: "center",
    justifyContent: "center"
  },
  hintText: { flex: 1, color: colors.primaryDark, fontSize: 13 },

  sectionHeader: { marginTop: 18, marginBottom: 10 },
  sectionTitle: { fontSize: 18, fontWeight: "800", color: colors.text },
  segment: {
    flexDirection: "row",
    backgroundColor: colors.border,
    borderRadius: radius.pill,
    padding: 4,
    marginBottom: 6
  },
  segItem: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 9,
    borderRadius: radius.pill
  },
  segActive: { backgroundColor: colors.surface, ...shadow.card },
  segText: { fontSize: 13, fontWeight: "700", color: colors.textMuted },
  dayLabel: {
    fontSize: 13,
    fontWeight: "700",
    color: colors.textMuted,
    marginTop: 14,
    marginBottom: 8,
    textTransform: "uppercase",
    letterSpacing: 0.5
  },
  error: {
    backgroundColor: colors.dangerSoft,
    color: colors.danger,
    padding: 12,
    borderRadius: 10,
    marginTop: 8
  }
})

export default HomeScreen
