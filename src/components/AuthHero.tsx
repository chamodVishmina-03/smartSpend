import { ComponentProps } from "react"
import { StyleSheet, Text, View } from "react-native"
import { StatusBar } from "expo-status-bar"
import { useSafeAreaInsets } from "react-native-safe-area-context"
import MaterialIcons from "@react-native-vector-icons/material-icons"
import { colors } from "@/constants/theme"

interface Props {
  icon: ComponentProps<typeof MaterialIcons>["name"]
  title: string
  subtitle: string
}

/** Coloured header shared by the login and register screens */
const AuthHero = ({ icon, title, subtitle }: Props) => {
  const insets = useSafeAreaInsets()
  return (
    <View style={[styles.hero, { paddingTop: insets.top + 36 }]}>
      <StatusBar style="light" />
      <View style={styles.circleA} />
      <View style={styles.circleB} />
      <View style={styles.logo}>
        <MaterialIcons name={icon} size={38} color={colors.primary} />
      </View>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.subtitle}>{subtitle}</Text>
    </View>
  )
}

const styles = StyleSheet.create({
  hero: {
    backgroundColor: colors.primary,
    alignItems: "center",
    paddingBottom: 56,
    paddingHorizontal: 24,
    overflow: "hidden"
  },
  circleA: {
    position: "absolute",
    top: -60,
    right: -50,
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: "rgba(255,255,255,0.09)"
  },
  circleB: {
    position: "absolute",
    bottom: -70,
    left: -40,
    width: 150,
    height: 150,
    borderRadius: 75,
    backgroundColor: "rgba(255,255,255,0.07)"
  },
  logo: {
    width: 76,
    height: 76,
    borderRadius: 24,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 14
  },
  title: { fontSize: 30, fontWeight: "800", color: "#fff" },
  subtitle: { color: "#CDEBED", marginTop: 4, fontSize: 14, textAlign: "center" }
})

export default AuthHero
