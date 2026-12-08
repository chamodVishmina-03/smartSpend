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

const RegisterScreen = () => {
  const { register } = useAuth()
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [confirm, setConfirm] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleRegister = async () => {
    setError(null)
    setLoading(true)
    try {
      await register(name, email, password, confirm)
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
          icon="person-add"
          title="Create account"
          subtitle="Take control of your money."
        />

        <View style={styles.sheet}>
          <Input label="Name" value={name} onChangeText={setName} placeholder="Your name" />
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
            placeholder="At least 6 characters"
          />
          <Input
            label="Confirm password"
            value={confirm}
            onChangeText={setConfirm}
            secureTextEntry
            placeholder="Repeat password"
          />
          {!!error && <Text style={styles.error}>{error}</Text>}

          <Button title="Sign up" onPress={handleRegister} loading={loading} />

          <View style={styles.footer}>
            <Text style={{ color: colors.textMuted }}>Already have an account? </Text>
            <Link href="/login" style={styles.link}>
              Sign in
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
  error: {
    color: colors.danger,
    backgroundColor: colors.dangerSoft,
    padding: 10,
    borderRadius: 10,
    marginBottom: 14,
    textAlign: "center",
    fontSize: 13
  },
  footer: { flexDirection: "row", justifyContent: "center", marginTop: 24 },
  link: { color: colors.primary, fontWeight: "700" }
})

export default RegisterScreen
