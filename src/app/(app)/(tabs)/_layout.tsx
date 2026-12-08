import { Tabs, router } from "expo-router"
import MaterialIcons from "@react-native-vector-icons/material-icons"
import { colors } from "@/constants/theme"

const TabsLayout = () => (
  <Tabs
    screenOptions={{
      tabBarActiveTintColor: colors.primary,
      tabBarInactiveTintColor: colors.textMuted,
      headerTitleStyle: { color: colors.text, fontWeight: "700" },
      sceneStyle: { backgroundColor: colors.background }
    }}
  >
    <Tabs.Screen
      name="index"
      options={{
        title: "Home",
        headerShown: false,
        tabBarIcon: ({ color, size }) => (
          <MaterialIcons name="home" color={color} size={size} />
        )
      }}
    />
    <Tabs.Screen
      name="add"
      options={{
        title: "Add",
        tabBarIcon: ({ color, size }) => (
          <MaterialIcons name="add-circle" color={color} size={size + 6} />
        )
      }}
      listeners={{
        tabPress: (e) => {
          e.preventDefault()
          router.push({ pathname: "/transaction/form", params: {} })
        }
      }}
    />
    <Tabs.Screen
      name="stats"
      options={{
        title: "Stats",
        tabBarIcon: ({ color, size }) => (
          <MaterialIcons name="bar-chart" color={color} size={size} />
        )
      }}
    />
    <Tabs.Screen
      name="profile"
      options={{
        title: "Profile",
        tabBarIcon: ({ color, size }) => (
          <MaterialIcons name="person" color={color} size={size} />
        )
      }}
    />
  </Tabs>
)

export default TabsLayout
