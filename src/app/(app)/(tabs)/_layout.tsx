import { StyleSheet, View } from "react-native"
import { Tabs, router } from "expo-router"
import MaterialIcons from "@react-native-vector-icons/material-icons"
import { colors } from "@/constants/theme"

const TabsLayout = () => (
  <Tabs
    screenOptions={{
      tabBarActiveTintColor: colors.primary,
      tabBarInactiveTintColor: colors.textMuted,
      tabBarLabelStyle: { fontSize: 11, fontWeight: "600" },
      tabBarStyle: styles.tabBar,
      headerStyle: { backgroundColor: colors.background },
      headerShadowVisible: false,
      headerTitleStyle: { color: colors.text, fontWeight: "800" },
      sceneStyle: { backgroundColor: colors.background }
    }}
  >
    <Tabs.Screen
      name="home"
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
        title: "",
        tabBarLabel: "",
        tabBarIcon: () => (
          <View style={styles.addButton}>
            <MaterialIcons name="add" color="#fff" size={28} />
          </View>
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

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: colors.surface,
    borderTopWidth: 0,
    elevation: 12,
    shadowColor: "#0B2A33",
    shadowOpacity: 0.08,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: -4 }
  },
  addButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: colors.primary,
    shadowOpacity: 0.4,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 6
  }
})

export default TabsLayout
