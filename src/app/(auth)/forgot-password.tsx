import { useState } from "react"
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View
} from "react-native"
import { Link } from "expo-router"
import MaterialIcons from "@react-native-vector-icons/material-icons"
import AuthHero from "@/components/AuthHero"
import Button from "@/components/Button"
import Input from "@/components/Input"
import { useAuth } from "@/context/AuthContext"
import { colors, radius } from "@/constants/theme"
import { isValidEmail } from "@/domain/rules/validation"

const ForgotPasswordScreen = () => {
  const { resetPassword } = useAuth()
  const [email, setEmail] = useState("")
  const [loading, setLoading] = useState(false)
  const [sent, setSent] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSend = async () => {
    if (!isValidEmail(email)) return setError("Enter a valid email address.")
    setError(null)
    setLoading(true)
    try {
      await resetPassword(email)
      setSent(true)
    } catch (e: any) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: colors.primary }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        contentContainerStyle={{ flexGrow: 1 }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <AuthHero
          icon="lock-reset"
          title="Forgot password?"
          subtitle="We'll email you a link to reset it."
        />

        <View style={styles.sheet}>
          {sent ? (
            <View style={styles.success}>
              <View style={styles.successIcon}>
                <MaterialIcons name="mark-email-read" size={36} color={colors.success} />
              </View>
              <Text style={styles.successTitle}>Check your email</Text>
              <Text style={styles.successText}>
                If an account exists for {email.trim()}, a password reset link is on its
                way. Check your spam folder too.
              </Text>
              <View style={{ alignSelf: "stretch", marginTop: 20 }}>
                <Button title="Send again" variant="outline" onPress={() => setSent(false)} />
              </View>
            </View>
          ) : (
            <>
              <Input
                label="Email"
                value={email}
                onChangeText={(v) => {
                  setEmail(v)
                  setError(null)
                }}
                autoCapitalize="none"
                keyboardType="email-address"
                placeholder="you@example.com"
                error={error}
              />
              <Button title="Send reset link" onPress={handleSend} loading={loading} />
            </>
          )}

          <View style={styles.footer}>
            <Link href="/login" style={styles.link}>
              Back to sign in
            </Link>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  )
}

const styles = StyleSheet.create({
  sheet: {
    flexGrow: 1,
    backgroundColor: colors.background,
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    marginTop: -28,
    padding: 24,
    paddingTop: 32
  },
  success: { alignItems: "center", paddingTop: 8 },
  successIcon: {
    width: 76,
    height: 76,
    borderRadius: radius.pill,
    backgroundColor: colors.successSoft,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 14
  },
  successTitle: { fontSize: 20, fontWeight: "800", color: colors.text },
  successText: {
    color: colors.textMuted,
    textAlign: "center",
    marginTop: 8,
    lineHeight: 20
  },
  footer: { alignItems: "center", marginTop: 28 },
  link: { color: colors.primary, fontWeight: "700" }
})

export default ForgotPasswordScreen
