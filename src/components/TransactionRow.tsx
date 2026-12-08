import { memo } from "react"
import { Pressable, StyleSheet, Text, View } from "react-native"
import MaterialIcons from "@react-native-vector-icons/material-icons"
import { colors, radius, shadow } from "@/constants/theme"
import {
  CATEGORY_ICONS,
  categoryColor,
  categoryTint
} from "@/constants/categoryIcons"
import { Transaction } from "@/domain/models/transaction"
import { formatMoney } from "@/utils/format"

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
      style={({ pressed }) => [styles.card, pressed && { opacity: 0.85 }]}
      accessibilityRole="button"
      accessibilityLabel={`${item.category} ${formatMoney(item.amount)}`}
    >
      <View style={[styles.icon, { backgroundColor: categoryTint(item.category) }]}>
        <MaterialIcons
          name={CATEGORY_ICONS[item.category] ?? "more-horiz"}
          size={22}
          color={categoryColor(item.category)}
        />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={styles.note} numberOfLines={1}>
          {item.note || item.category}
        </Text>
        <View style={styles.meta}>
          <Text style={styles.sub}>{item.category}</Text>
          {!!item.receipt && (
            <View style={styles.receiptTag}>
              <MaterialIcons name="receipt" size={12} color={colors.primary} />
              <Text style={styles.receiptText}>Receipt</Text>
            </View>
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
  card: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 12,
    marginBottom: 10,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    ...shadow.card
  },
  icon: {
    width: 46,
    height: 46,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center"
  },
  note: { fontSize: 15, fontWeight: "700", color: colors.text },
  meta: { flexDirection: "row", alignItems: "center", gap: 8, marginTop: 3 },
  sub: { fontSize: 12, color: colors.textMuted },
  receiptTag: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    backgroundColor: colors.primarySoft,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: radius.pill
  },
  receiptText: { fontSize: 10, color: colors.primary, fontWeight: "600" },
  amount: { fontSize: 15, fontWeight: "800" }
})

export default memo(TransactionRow)
