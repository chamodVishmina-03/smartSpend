import { useMemo, useState } from "react"
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native"
import MaterialIcons from "@react-native-vector-icons/material-icons"
import EmptyState from "@/components/EmptyState"
import { useTransactions } from "@/context/TransactionsContext"
import { colors, radius } from "@/constants/theme"
import { CATEGORY_ICONS } from "@/types/transaction"
import { formatMoney, inMonth, monthLabel, sumBy } from "@/utils/money"

const StatsScreen = () => {
  const { transactions } = useTransactions()
  const [offset, setOffset] = useState(0) // 0 = this month, -1 = last month ...

  const { income, expense, byCategory } = useMemo(() => {
    const month = transactions.filter((t) => inMonth(t.date, offset))
    const totals: Record<string, number> = {}
    month.forEach((t) => {
      if (t.type === "expense") totals[t.category] = (totals[t.category] ?? 0) + t.amount
    })
    return {
      income: sumBy(month, "income"),
      expense: sumBy(month, "expense"),
      byCategory: Object.entries(totals).sort((a, b) => b[1] - a[1])
    }
  }, [transactions, offset])

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.monthRow}>
        <Pressable hitSlop={12} onPress={() => setOffset((o) => o - 1)}>
          <MaterialIcons name="chevron-left" size={30} color={colors.primary} />
        </Pressable>
        <Text style={styles.month}>{monthLabel(offset)}</Text>
        <Pressable hitSlop={12} disabled={offset === 0} onPress={() => setOffset((o) => o + 1)}>
          <MaterialIcons
            name="chevron-right"
            size={30}
            color={offset === 0 ? colors.border : colors.primary}
          />
        </Pressable>
      </View>

      <View style={styles.totals}>
        <View style={styles.totalCard}>
          <Text style={styles.totalLabel}>Income</Text>
          <Text style={[styles.totalValue, { color: colors.success }]}>{formatMoney(income)}</Text>
        </View>
        <View style={styles.totalCard}>
          <Text style={styles.totalLabel}>Expenses</Text>
          <Text style={[styles.totalValue, { color: colors.danger }]}>{formatMoney(expense)}</Text>
        </View>
      </View>

      <Text style={styles.heading}>Spending by category</Text>
      {byCategory.length === 0 ? (
        <EmptyState
          icon="pie-chart-outline"
          title="No expenses"
          message="Nothing spent in this month."
        />
      ) : (
        byCategory.map(([cat, value]) => {
          const pct = Math.round((value / expense) * 100)
          return (
            <View key={cat} style={styles.item}>
              <View style={styles.itemTop}>
                <View style={styles.itemName}>
                  <MaterialIcons name={CATEGORY_ICONS[cat] ?? "more-horiz"} size={18} color={colors.textMuted} />
                  <Text style={styles.catText}>{cat}</Text>
                </View>
                <Text style={styles.catValue}>
                  {formatMoney(value)} · {pct}%
                </Text>
              </View>
              <View style={styles.track}>
                <View style={[styles.fill, { width: `${pct}%` }]} />
              </View>
            </View>
          )
        })
      )}
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  container: { padding: 16, paddingBottom: 40 },
  monthRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 16 },
  month: { fontSize: 18, fontWeight: "800", color: colors.text },
  totals: { flexDirection: "row", gap: 12, marginBottom: 24 },
  totalCard: { flex: 1, backgroundColor: colors.surface, borderRadius: radius.md, padding: 14 },
  totalLabel: { color: colors.textMuted, fontSize: 12 },
  totalValue: { fontSize: 17, fontWeight: "800", marginTop: 4 },
  heading: { fontSize: 16, fontWeight: "700", color: colors.text, marginBottom: 12 },
  item: { marginBottom: 16 },
  itemTop: { flexDirection: "row", justifyContent: "space-between", marginBottom: 6 },
  itemName: { flexDirection: "row", alignItems: "center", gap: 6 },
  catText: { fontSize: 14, color: colors.text },
  catValue: { fontSize: 13, color: colors.textMuted },
  track: { height: 8, borderRadius: 4, backgroundColor: colors.border },
  fill: { height: 8, borderRadius: 4, backgroundColor: colors.primary }
})

export default StatsScreen
