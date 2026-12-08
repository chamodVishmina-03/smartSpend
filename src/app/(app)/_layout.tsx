import { Stack } from "expo-router"
import { colors } from "@/constants/theme"

const AppLayout = () => (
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

export default AppLayout
