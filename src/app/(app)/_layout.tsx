import { Redirect, Stack } from "expo-router"
import { useAuth } from "@/context/AuthContext"
import { colors } from "@/constants/theme"

const AppLayout = () => {
  const { user } = useAuth()
  // Signed-out users can never reach the app screens
  if (!user) return <Redirect href="/login" />

  return (
    <Stack
      screenOptions={{
        headerTintColor: colors.primary,
        headerTitleStyle: { color: colors.text },
        contentStyle: { backgroundColor: colors.background }
      }}
    >
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen
        name="transaction/form"
        options={{ title: "Transaction", presentation: "modal" }}
      />
      <Stack.Screen
        name="camera"
        options={{ headerShown: false, presentation: "fullScreenModal" }}
      />
    </Stack>
  )
}

export default AppLayout
