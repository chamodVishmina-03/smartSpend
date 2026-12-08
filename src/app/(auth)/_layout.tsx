import { Redirect, Stack } from "expo-router"
import { useAuth } from "@/context/AuthContext"

const AuthLayout = () => {
  const { user } = useAuth()
  // Already signed in -> skip the login screens
  if (user) return <Redirect href="/home" />
  return <Stack screenOptions={{ headerShown: false }} />
}

export default AuthLayout
