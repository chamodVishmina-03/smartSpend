import { memo } from "react"
import { Pressable, StyleSheet, Text, View } from "react-native"
import MaterialIcons from "@react-native-vector-icons/material-icons"
import { colors } from "@/constants/theme"
import { CATEGORY_ICONS } from "@/constants/categoryIcons"
import { Transaction } from "@/domain/models/transaction"
import { formatMoney, formatShortDate } from "@/utils/format"

interface Props {
  item: Transaction
  onPress: (id: string) => void
}

// memo: a row only re-renders when its own transaction changes
const TransactionRow = ({ item, onPress }: Props) => {
  const income = item.type === "income"
  return (
    <Pressable
      onPress={() => onPress(item.id)}
      style={({ pressed }) => [styles.row, pressed && { opacity: 0.7 }]}
      accessibilityRole="button"
      accessibilityLabel={`${item.category} ${formatMoney(item.amount)}`}
    >
      <View style={styles.icon}>
        <MaterialIcons
          name={CATEGORY_ICONS[item.category] ?? "more-horiz"}
          size={22}
          color={colors.textMuted}
        />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={styles.note} numberOfLines={1}>
          {item.note || item.category}
        </Text>
        <View style={styles.meta}>
          <Text style={styles.sub}>
            {item.category} · {formatShortDate(item.date)}
          </Text>
          {!!item.receipt && (
            <MaterialIcons name="receipt" size={13} color={colors.primary} />
          )}
        </View>
      </View>
      <Text style={[styles.amount, { color: income ? colors.success : colors.danger }]}>
        {income ? "+" : "-"}
        {Math.round(item.amount).toLocaleString("en-US")}
      </Text>
    </Pressable>
  )
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border
  },
  icon: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: colors.surface,
    alignItems: "center",
    justifyContent: "center"
  },
  note: { fontSize: 15, fontWeight: "600", color: colors.text },
  meta: { flexDirection: "row", alignItems: "center", gap: 6, marginTop: 2 },
  sub: { fontSize: 12, color: colors.textMuted },
  amount: { fontSize: 15, fontWeight: "700" }
})

export default memo(TransactionRow)
