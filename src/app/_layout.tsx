import { ActivityIndicator, View } from "react-native"
import { Stack } from "expo-router"
import { StatusBar } from "expo-status-bar"
import { AuthProvider, useAuth } from "@/context/AuthContext"
import { EntriesProvider } from "@/context/EntriesContext"
import { colors } from "@/constants/theme"

const RootNavigator = () => {
  const { user, initializing } = useAuth()

  if (initializing) {
    return (
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    )
  }

  // Stack.Protected removes routes from the navigator when the guard is false,
  // so signed-out users can never reach the journal screens.
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Protected guard={!!user}>
        <Stack.Screen name="(app)" />
      </Stack.Protected>
      <Stack.Protected guard={!user}>
        <Stack.Screen name="(auth)" />
      </Stack.Protected>
    </Stack>
  )
}

const RootLayout = () => (
  <AuthProvider>
    <EntriesProvider>
      <StatusBar style="auto" />
      <RootNavigator />
    </EntriesProvider>
  </AuthProvider>
)

export default RootLayout
