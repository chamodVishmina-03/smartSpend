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
      style={{ flex: 1, backgroundColor: colors.background }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.logo}>
          <MaterialIcons name="account-balance-wallet" size={56} color="#fff" />
        </View>
        <Text style={styles.title}>SpendSmart</Text>
        <Text style={styles.subtitle}>Track every rupee, stay on budget.</Text>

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
        {!!error && <Text style={styles.error}>{error}</Text>}

        <Button title="Sign in" onPress={handleLogin} loading={loading} />

        <View style={styles.footer}>
          <Text style={{ color: colors.textMuted }}>New here? </Text>
          <Link href="/register" style={styles.link}>
            Create an account
          </Link>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  )
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, justifyContent: "center", padding: 24 },
  logo: {
    alignSelf: "center",
    width: 96,
    height: 96,
    borderRadius: 28,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16
  },
  title: {
    fontSize: 32,
    fontWeight: "800",
    color: colors.text,
    textAlign: "center"
  },
  subtitle: {
    color: colors.textMuted,
    textAlign: "center",
    marginBottom: 32,
    marginTop: 4
  },
  warning: {
    backgroundColor: "#FFF4E5",
    color: "#8A5200",
    padding: 12,
    borderRadius: 10,
    marginBottom: 16,
    fontSize: 13
  },
  error: { color: colors.danger, marginBottom: 12, textAlign: "center" },
  footer: { flexDirection: "row", justifyContent: "center", marginTop: 24 },
  link: { color: colors.primary, fontWeight: "700" }
})

export default LoginScreen
