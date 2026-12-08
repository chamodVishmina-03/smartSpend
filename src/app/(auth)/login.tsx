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
import AuthHero from "@/components/AuthHero"
import Button from "@/components/Button"
import Input from "@/components/Input"
import { useAuth } from "@/context/AuthContext"
import { colors } from "@/constants/theme"
import { isValidEmail, MIN_PASSWORD_LENGTH } from "@/domain/rules/validation"

const LoginScreen = () => {
  const { login, isConfigured } = useAuth()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleLogin = async () => {
    if (!isValidEmail(email)) return setError("Enter a valid email address.")
    if (password.length < MIN_PASSWORD_LENGTH) {
      return setError(`Password must be at least ${MIN_PASSWORD_LENGTH} characters.`)
    }
    setError(null)
    setLoading(true)
    try {
      await login(email, password)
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
          icon="account-balance-wallet"
          title="SpendSmart"
          subtitle="Track every rupee, stay on budget."
        />

        <View style={styles.sheet}>
          <Text style={styles.heading}>Welcome back</Text>
          <Text style={styles.sub}>Sign in to continue</Text>

          {!isConfigured && (
            <Text style={styles.warning}>
              Firebase is not configured. Add your keys to a .env file (see README).
            </Text>
          )}

          <Input
            label="Email"
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            keyboardType="email-address"
            placeholder="you@example.com"
          />
          <Input
            label="Password"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            placeholder="••••••••"
          />
          <Link href="/forgot-password" style={styles.forgot}>
            Forgot password?
          </Link>

          {!!error && <Text style={styles.error}>{error}</Text>}

          <Button title="Sign in" onPress={handleLogin} loading={loading} />

          <View style={styles.footer}>
            <Text style={{ color: colors.textMuted }}>New here? </Text>
            <Link href="/register" style={styles.link}>
              Create an account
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
    paddingTop: 28
  },
  heading: { fontSize: 24, fontWeight: "800", color: colors.text },
  sub: { color: colors.textMuted, marginTop: 2, marginBottom: 22 },
  warning: {
    backgroundColor: "#FFF4E5",
    color: "#8A5200",
    padding: 12,
    borderRadius: 12,
    marginBottom: 16,
    fontSize: 13
  },
  error: {
    color: colors.danger,
    backgroundColor: colors.dangerSoft,
    padding: 10,
    borderRadius: 10,
    marginBottom: 14,
    textAlign: "center",
    fontSize: 13
  },
  forgot: {
    alignSelf: "flex-end",
    color: colors.primary,
    fontWeight: "700",
    marginTop: -4,
    marginBottom: 18
  },
  footer: { flexDirection: "row", justifyContent: "center", marginTop: 24 },
  link: { color: colors.primary, fontWeight: "700" }
})

export default LoginScreen
