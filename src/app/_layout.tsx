import { ActivityIndicator, View } from "react-native"
import { Stack } from "expo-router"
import { StatusBar } from "expo-status-bar"
import { AuthProvider, useAuth } from "@/context/AuthContext"
import { TransactionsProvider } from "@/context/TransactionsContext"
import { colors } from "@/constants/theme"

const RootNavigator = () => {
  const { initializing } = useAuth()

  // Wait until Firebase has restored (or not) the saved session
  if (initializing) {
    return (
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    )
  }

  // Access control lives in the (auth) and (app) group layouts (see <Redirect />)
  return <Stack screenOptions={{ headerShown: false }} />
}

const RootLayout = () => (
  <AuthProvider>
    <TransactionsProvider>
      <StatusBar style="auto" />
      <RootNavigator />
    </TransactionsProvider>
  </AuthProvider>
)

export default RootLayout
