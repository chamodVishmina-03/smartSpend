import { useMemo, useState } from "react"
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native"
import MaterialIcons from "@react-native-vector-icons/material-icons"
import EmptyState from "@/components/EmptyState"
import { useTransactions } from "@/context/TransactionsContext"
import { colors, radius, shadow } from "@/constants/theme"
import {
  CATEGORY_ICONS,
  categoryColor,
  categoryTint
} from "@/constants/categoryIcons"
import { categoryBreakdown, monthTotals } from "@/business/rules/summary"
import { formatMoney, monthLabel } from "@/utils/format"

const StatsScreen = () => {
  const { transactions } = useTransactions()
  const [offset, setOffset] = useState(0) // 0 = this month, -1 = last month ...

  const { income, expense } = useMemo(
    () => monthTotals(transactions, offset),
    [transactions, offset]
  )
  const byCategory = useMemo(
    () => categoryBreakdown(transactions, offset),
    [transactions, offset]
  )
  const net = income - expense

  return (
    <ScrollView contentContainerStyle={styles.container}>
      {/* Month switcher */}
      <View style={styles.monthRow}>
        <Pressable
          style={styles.arrow}
          hitSlop={8}
          onPress={() => setOffset((o) => o - 1)}
          accessibilityLabel="Previous month"
        >
          <MaterialIcons name="chevron-left" size={26} color={colors.primary} />
        </Pressable>
        <Text style={styles.month}>{monthLabel(offset)}</Text>
        <Pressable
          style={[styles.arrow, offset === 0 && { opacity: 0.35 }]}
          hitSlop={8}
          disabled={offset === 0}
          onPress={() => setOffset((o) => o + 1)}
          accessibilityLabel="Next month"
        >
          <MaterialIcons name="chevron-right" size={26} color={colors.primary} />
        </Pressable>
      </View>

      {/* Income / Expense */}
      <View style={styles.totals}>
        <View style={styles.totalCard}>
          <View style={[styles.totalIcon, { backgroundColor: colors.successSoft }]}>
            <MaterialIcons name="south-west" size={18} color={colors.success} />
          </View>
          <Text style={styles.totalLabel}>Income</Text>
          <Text style={[styles.totalValue, { color: colors.success }]}>
            {formatMoney(income)}
          </Text>
        </View>
        <View style={styles.totalCard}>
          <View style={[styles.totalIcon, { backgroundColor: colors.dangerSoft }]}>
            <MaterialIcons name="north-east" size={18} color={colors.danger} />
          </View>
          <Text style={styles.totalLabel}>Expenses</Text>
          <Text style={[styles.totalValue, { color: colors.danger }]}>
            {formatMoney(expense)}
          </Text>
        </View>
      </View>

      <View style={styles.netCard}>
        <Text style={styles.netLabel}>Net this month</Text>
        <Text style={[styles.netValue, { color: net >= 0 ? colors.success : colors.danger }]}>
          {net >= 0 ? "+" : "-"}
          {formatMoney(Math.abs(net))}
        </Text>
      </View>

      {/* Spending by category */}
      <Text style={styles.heading}>Spending by category</Text>
      {byCategory.length === 0 ? (
        <EmptyState
          icon="pie-chart-outline"
          title="No expenses"
          message="Nothing was spent in this month."
        />
      ) : (
        <View style={styles.card}>
          {/* One stacked bar showing the whole month */}
          <View style={styles.stack}>
            {byCategory.map(([cat, value]) => (
              <View
                key={cat}
                style={{ flex: value, backgroundColor: categoryColor(cat) }}
              />
            ))}
          </View>

          {byCategory.map(([cat, value]) => {
            const pct = Math.round((value / expense) * 100)
            return (
              <View key={cat} style={styles.item}>
                <View style={[styles.itemIcon, { backgroundColor: categoryTint(cat) }]}>
                  <MaterialIcons
                    name={CATEGORY_ICONS[cat] ?? "more-horiz"}
                    size={18}
                    color={categoryColor(cat)}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <View style={styles.itemTop}>
                    <Text style={styles.catText}>{cat}</Text>
                    <Text style={styles.catValue}>{formatMoney(value)}</Text>
                  </View>
                  <View style={styles.track}>
                    <View
                      style={[
                        styles.fill,
                        { width: `${pct}%`, backgroundColor: categoryColor(cat) }
                      ]}
                    />
                  </View>
                </View>
                <Text style={styles.pct}>{pct}%</Text>
              </View>
            )
          })}
        </View>
      )}
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  container: { padding: 16, paddingBottom: 40 },
  monthRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 16
  },
  arrow: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.surface,
    alignItems: "center",
    justifyContent: "center",
    ...shadow.card
  },
  month: { fontSize: 18, fontWeight: "800", color: colors.text },
  totals: { flexDirection: "row", gap: 12, marginBottom: 12 },
  totalCard: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: 14,
    ...shadow.card
  },
  totalIcon: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 10
  },
  totalLabel: { color: colors.textMuted, fontSize: 12 },
  totalValue: { fontSize: 18, fontWeight: "800", marginTop: 2 },
  netCard: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: 16,
    marginBottom: 24,
    ...shadow.card
  },
  netLabel: { fontWeight: "600", color: colors.text },
  netValue: { fontSize: 18, fontWeight: "800" },
  heading: { fontSize: 18, fontWeight: "800", color: colors.text, marginBottom: 12 },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: 16,
    ...shadow.card
  },
  stack: {
    flexDirection: "row",
    height: 14,
    borderRadius: 7,
    overflow: "hidden",
    marginBottom: 18,
    gap: 2
  },
  item: { flexDirection: "row", alignItems: "center", gap: 12, marginBottom: 16 },
  itemIcon: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center"
  },
  itemTop: { flexDirection: "row", justifyContent: "space-between", marginBottom: 6 },
  catText: { fontSize: 14, fontWeight: "600", color: colors.text },
  catValue: { fontSize: 13, color: colors.textMuted },
  track: { height: 6, borderRadius: 3, backgroundColor: colors.border },
  fill: { height: 6, borderRadius: 3 },
  pct: { width: 38, textAlign: "right", fontSize: 12, fontWeight: "700", color: colors.textMuted }
})

export default StatsScreen
