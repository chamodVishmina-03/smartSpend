import { Tabs } from "expo-router"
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
        title: "Journal",
        tabBarIcon: ({ color, size }) => (
          <MaterialIcons name="menu-book" color={color} size={size} />
        )
      }}
    />
    <Tabs.Screen
      name="favorites"
      options={{
        title: "Favorites",
        tabBarIcon: ({ color, size }) => (
          <MaterialIcons name="favorite" color={color} size={size} />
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
