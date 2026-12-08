import { useEffect, useState } from "react"
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View
} from "react-native"
import { Image } from "expo-image"
import { router, useLocalSearchParams } from "expo-router"
import { useSafeAreaInsets } from "react-native-safe-area-context"
import MaterialIcons from "@react-native-vector-icons/material-icons"
import Button from "@/components/Button"
import Input from "@/components/Input"
import { useTransactions } from "@/context/TransactionsContext"
import { colors, radius } from "@/constants/theme"
import { CATEGORY_ICONS } from "@/constants/categoryIcons"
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
          <Pressable hitSlop={12} onPress={() => router.back()} accessibilityLabel="Close">
            <MaterialIcons name="close" size={26} color={colors.text} />
          </Pressable>
        </View>

        {/* Expense / Income toggle */}
        <View style={styles.segment}>
          {(["expense", "income"] as const).map((t) => (
            <Pressable
              key={t}
              onPress={() => switchType(t)}
              style={[styles.segItem, type === t && styles.segActive]}
            >
              <Text style={[styles.segText, type === t && { color: colors.text }]}>
                {t === "expense" ? "Expense" : "Income"}
              </Text>
            </Pressable>
          ))}
        </View>

        <Input
          label="Amount (Rs.) *"
          value={amount}
          onChangeText={(v) => {
            setAmount(v.replace(/[^0-9.]/g, ""))
            setError(null)
          }}
          keyboardType="decimal-pad"
          placeholder="1500"
          style={styles.amountInput}
          error={error}
        />

        <Text style={styles.label}>Category</Text>
        <View style={styles.chips}>
          {categories.map((c) => (
            <Pressable
              key={c}
              onPress={() => setCategory(c)}
              style={[styles.chip, category === c && styles.chipActive]}
            >
              <MaterialIcons
                name={CATEGORY_ICONS[c]}
                size={15}
                color={category === c ? "#fff" : colors.textMuted}
              />
              <Text style={[styles.chipText, category === c && { color: "#fff" }]}>{c}</Text>
            </Pressable>
          ))}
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

        <Input
          label="Note"
          value={note}
          onChangeText={setNote}
          placeholder="Lunch with friends"
          maxLength={80}
        />

        {/* Optional receipt */}
        <Text style={styles.label}>Receipt (optional)</Text>
        {currentReceipt ? (
          <View style={{ marginBottom: 16 }}>
            <Image source={{ uri: currentReceipt }} style={styles.receipt} contentFit="cover" />
            <Pressable
              style={styles.removeReceipt}
              onPress={() => {
                setDraftReceipt(null)
                setReceipt(null)
              }}
            >
              <MaterialIcons name="delete-outline" size={18} color={colors.danger} />
              <Text style={{ color: colors.danger, fontWeight: "600" }}>Remove receipt</Text>
            </Pressable>
          </View>
        ) : (
          <View style={styles.receiptActions}>
            <Pressable style={styles.receiptBtn} onPress={() => router.push("/camera")}>
              <MaterialIcons name="photo-camera" size={20} color={colors.primary} />
              <Text style={styles.receiptBtnText}>Camera</Text>
            </Pressable>
            <Pressable style={styles.receiptBtn} onPress={chooseReceipt}>
              <MaterialIcons name="photo-library" size={20} color={colors.primary} />
              <Text style={styles.receiptBtnText}>Gallery</Text>
            </Pressable>
          </View>
        )}

        <View style={{ gap: 12, marginTop: 8 }}>
          <Button
            title={existing ? "Save changes" : "Save transaction"}
            onPress={handleSave}
          />
          {existing && <Button title="Delete transaction" variant="danger" onPress={handleDelete} />}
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
  headerTitle: { fontSize: 20, fontWeight: "800", color: colors.text },
  segment: {
    flexDirection: "row",
    backgroundColor: colors.border,
    borderRadius: radius.md,
    padding: 4,
    marginBottom: 18
  },
  segItem: { flex: 1, alignItems: "center", paddingVertical: 10, borderRadius: radius.sm },
  segActive: { backgroundColor: colors.surface },
  segText: { fontWeight: "600", color: colors.textMuted },
  amountInput: { fontSize: 24, height: 60, fontWeight: "700" },
  label: { fontSize: 13, fontWeight: "600", color: colors.text, marginBottom: 8 },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 18 },
  chip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    borderWidth: 1,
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
    paddingVertical: 14,
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderStyle: "dashed",
    borderColor: colors.primary
  },
  receiptBtnText: { color: colors.primary, fontWeight: "600" },
  receipt: { width: "100%", height: 200, borderRadius: radius.md },
  removeReceipt: { flexDirection: "row", alignItems: "center", gap: 6, marginTop: 8 }
})

export default TransactionFormScreen
