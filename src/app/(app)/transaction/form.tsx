import { useEffect, useState } from "react"
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View
} from "react-native"
import { Image } from "expo-image"
import { router, useLocalSearchParams } from "expo-router"
import { useSafeAreaInsets } from "react-native-safe-area-context"
import MaterialIcons from "@react-native-vector-icons/material-icons"
import Button from "@/components/Button"
import Input from "@/components/Input"
import { useTransactions } from "@/context/TransactionsContext"
import { colors, radius, shadow } from "@/constants/theme"
import {
  CATEGORY_ICONS,
  categoryColor
} from "@/constants/categoryIcons"
import {
  EXPENSE_CATEGORIES,
  INCOME_CATEGORIES,
  TransactionType
} from "@/domain/models/transaction"
import { daysAgo } from "@/domain/rules/dates"
import { parseAmount } from "@/domain/rules/validation"
import { formatShortDate } from "@/utils/format"

/** One screen for CREATE (no id) and UPDATE / DELETE (?id=...) */
const TransactionFormScreen = () => {
  const { id } = useLocalSearchParams<{ id?: string }>()
  const {
    transactions,
    addTransaction,
    editTransaction,
    removeTransaction,
    draftReceipt,
    setDraftReceipt,
    pickReceiptFromGallery
  } = useTransactions()
  const existing = id ? transactions.find((t) => t.id === id) : undefined
  const insets = useSafeAreaInsets()

  const [type, setType] = useState<TransactionType>(existing?.type ?? "expense")
  const [amount, setAmount] = useState(existing ? String(existing.amount) : "")
  const [category, setCategory] = useState(existing?.category ?? "Food")
  const [note, setNote] = useState(existing?.note ?? "")
  const [date, setDate] = useState(existing?.date ?? daysAgo(0))
  const [receipt, setReceipt] = useState<string | null>(existing?.receipt ?? null)
  const [error, setError] = useState<string | null>(null)

  // A receipt captured on the camera screen takes priority over the saved one
  const currentReceipt = draftReceipt ?? receipt

  // Don't leak an unused camera photo into the next form
  useEffect(() => () => setDraftReceipt(null), [setDraftReceipt])

  const categories = type === "expense" ? EXPENSE_CATEGORIES : INCOME_CATEGORIES
  const typeColor = type === "expense" ? colors.danger : colors.success

  const switchType = (next: TransactionType) => {
    setType(next)
    setCategory(next === "expense" ? "Food" : "Salary")
  }

  const chooseReceipt = async () => {
    try {
      const uri = await pickReceiptFromGallery()
      if (uri) {
        setDraftReceipt(null)
        setReceipt(uri)
      }
    } catch (e: any) {
      Alert.alert("Photos", e.message ?? "Could not open the photo library.")
    }
  }

  const handleSave = () => {
    const value = parseAmount(amount)
    if (value === null) return setError("Enter an amount greater than 0.")
    setError(null)
    const data = {
      type,
      amount: value,
      category,
      note: note.trim(),
      date,
      receipt: currentReceipt
    }
    // Optimistic save: Firestore updates the local list instantly and syncs in the
    // background, so we don't make the user wait for the server round-trip.
    const request = existing
      ? editTransaction(existing.id, data)
      : addTransaction(data)
    request.catch(() =>
      Alert.alert("Sync failed", "Could not save the transaction to the server.")
    )
    router.back()
  }

  const handleDelete = () =>
    Alert.alert("Delete transaction", "This can't be undone.", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: () => {
          if (!existing) return
          removeTransaction(existing.id).catch(() =>
            Alert.alert("Sync failed", "Could not delete the transaction.")
          )
          router.back()
        }
      }
    ])

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        contentContainerStyle={[styles.container, { paddingTop: insets.top + 16 }]}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.header}>
          <Text style={styles.headerTitle}>
            {existing ? "Edit transaction" : "New transaction"}
          </Text>
          <Pressable
            style={styles.close}
            hitSlop={12}
            onPress={() => router.back()}
            accessibilityLabel="Close"
          >
            <MaterialIcons name="close" size={22} color={colors.text} />
          </Pressable>
        </View>

        {/* Expense / Income toggle */}
        <View style={styles.segment}>
          {(["expense", "income"] as const).map((t) => (
            <Pressable
              key={t}
              onPress={() => switchType(t)}
              style={[
                styles.segItem,
                type === t && {
                  backgroundColor: t === "expense" ? colors.danger : colors.success
                }
              ]}
            >
              <MaterialIcons
                name={t === "expense" ? "north-east" : "south-west"}
                size={16}
                color={type === t ? "#fff" : colors.textMuted}
              />
              <Text style={[styles.segText, type === t && { color: "#fff" }]}>
                {t === "expense" ? "Expense" : "Income"}
              </Text>
            </Pressable>
          ))}
        </View>

        {/* Big amount field */}
        <View style={[styles.amountCard, !!error && { borderColor: colors.danger }]}>
          <Text style={styles.amountLabel}>Amount</Text>
          <View style={styles.amountRow}>
            <Text style={[styles.currency, { color: typeColor }]}>Rs.</Text>
            <TextInput
              style={[styles.amountInput, { color: typeColor }]}
              value={amount}
              onChangeText={(v) => {
                setAmount(v.replace(/[^0-9.]/g, ""))
                setError(null)
              }}
              keyboardType="decimal-pad"
              placeholder="0"
              placeholderTextColor={colors.border}
            />
          </View>
        </View>
        {!!error && <Text style={styles.error}>{error}</Text>}

        <Text style={styles.label}>Category</Text>
        <View style={styles.chips}>
          {categories.map((c) => {
            const active = category === c
            return (
              <Pressable
                key={c}
                onPress={() => setCategory(c)}
                style={[
                  styles.chip,
                  active && { backgroundColor: categoryColor(c), borderColor: categoryColor(c) }
                ]}
              >
                <MaterialIcons
                  name={CATEGORY_ICONS[c]}
                  size={16}
                  color={active ? "#fff" : categoryColor(c)}
                />
                <Text style={[styles.chipText, active && { color: "#fff" }]}>{c}</Text>
              </Pressable>
            )
          })}
        </View>

        <Text style={styles.label}>Date</Text>
        <View style={styles.chips}>
          {[0, 1, 2].map((n) => {
            const ts = daysAgo(n)
            const active = new Date(date).toDateString() === new Date(ts).toDateString()
            return (
              <Pressable
                key={n}
                onPress={() => setDate(ts)}
                style={[styles.chip, active && styles.chipActive]}
              >
                <Text style={[styles.chipText, active && { color: "#fff" }]}>
                  {n === 2 ? "2 days ago" : formatShortDate(ts)}
                </Text>
              </Pressable>
            )
          })}
          {existing && new Date(date).getTime() < daysAgo(2) - 86400000 && (
            <View style={[styles.chip, styles.chipActive]}>
              <Text style={[styles.chipText, { color: "#fff" }]}>{formatShortDate(date)}</Text>
            </View>
          )}
        </View>

        <View style={{ marginTop: 18 }}>
          <Input
            label="Note"
            value={note}
            onChangeText={setNote}
            placeholder="Lunch with friends"
            maxLength={80}
          />
        </View>

        {/* Optional receipt */}
        <Text style={styles.label}>Receipt (optional)</Text>
        {currentReceipt ? (
          <View style={styles.receiptBox}>
            <Image source={{ uri: currentReceipt }} style={styles.receipt} contentFit="cover" />
            <Pressable
              style={styles.removeReceipt}
              onPress={() => {
                setDraftReceipt(null)
                setReceipt(null)
              }}
            >
              <MaterialIcons name="delete-outline" size={18} color={colors.danger} />
              <Text style={{ color: colors.danger, fontWeight: "700" }}>Remove receipt</Text>
            </Pressable>
          </View>
        ) : (
          <View style={styles.receiptActions}>
            <Pressable style={styles.receiptBtn} onPress={() => router.push("/camera")}>
              <MaterialIcons name="photo-camera" size={22} color={colors.primary} />
              <Text style={styles.receiptBtnText}>Camera</Text>
            </Pressable>
            <Pressable style={styles.receiptBtn} onPress={chooseReceipt}>
              <MaterialIcons name="photo-library" size={22} color={colors.primary} />
              <Text style={styles.receiptBtnText}>Gallery</Text>
            </Pressable>
          </View>
        )}

        <View style={{ gap: 12, marginTop: 8 }}>
          <Button
            title={existing ? "Save changes" : "Save transaction"}
            onPress={handleSave}
          />
          {existing && <Button title="Delete transaction" variant="soft" onPress={handleDelete} />}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  )
}

const styles = StyleSheet.create({
  container: { padding: 16, paddingBottom: 48 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 20
  },
  headerTitle: { fontSize: 22, fontWeight: "800", color: colors.text },
  close: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.border,
    alignItems: "center",
    justifyContent: "center"
  },
  segment: {
    flexDirection: "row",
    backgroundColor: colors.border,
    borderRadius: radius.pill,
    padding: 4,
    marginBottom: 16
  },
  segItem: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 11,
    borderRadius: radius.pill
  },
  segText: { fontWeight: "700", color: colors.textMuted },
  amountCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1.5,
    borderColor: colors.border,
    paddingVertical: 14,
    paddingHorizontal: 18,
    ...shadow.card
  },
  amountLabel: { fontSize: 12, color: colors.textMuted, fontWeight: "600" },
  amountRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  currency: { fontSize: 22, fontWeight: "800" },
  amountInput: { flex: 1, fontSize: 38, fontWeight: "800", paddingVertical: 4 },
  error: { color: colors.danger, fontSize: 12, marginTop: 6 },
  label: {
    fontSize: 13,
    fontWeight: "700",
    color: colors.text,
    marginTop: 18,
    marginBottom: 10
  },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 4 },
  chip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    borderWidth: 1.5,
    borderColor: colors.border
  },
  chipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  chipText: { color: colors.text, fontWeight: "600", fontSize: 13 },
  receiptActions: { flexDirection: "row", gap: 10, marginBottom: 16 },
  receiptBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 16,
    borderRadius: radius.lg,
    borderWidth: 1.5,
    borderStyle: "dashed",
    borderColor: colors.primary,
    backgroundColor: colors.primarySoft
  },
  receiptBtnText: { color: colors.primary, fontWeight: "700" },
  receiptBox: { marginBottom: 16 },
  receipt: { width: "100%", height: 200, borderRadius: radius.lg },
  removeReceipt: { flexDirection: "row", alignItems: "center", gap: 6, marginTop: 10 }
})

export default TransactionFormScreen
