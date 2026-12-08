import { StyleSheet, Text, View } from "react-native"
import MaterialIcons from "@react-native-vector-icons/material-icons"
import { ComponentProps } from "react"
import { colors } from "@/constants/theme"

interface Props {
  icon: ComponentProps<typeof MaterialIcons>["name"]
  title: string
  message: string
}

const EmptyState = ({ icon, title, message }: Props) => (
  <View style={styles.wrapper}>
    <View style={styles.circle}>
      <MaterialIcons name={icon} size={44} color={colors.primary} />
    </View>
    <Text style={styles.title}>{title}</Text>
    <Text style={styles.message}>{message}</Text>
  </View>
)

const styles = StyleSheet.create({
  wrapper: { alignItems: "center", padding: 32, marginTop: 24, gap: 8 },
  circle: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: colors.primarySoft,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8
  },
  title: { fontSize: 18, fontWeight: "700", color: colors.text },
  message: { fontSize: 14, color: colors.textMuted, textAlign: "center" }
})

export default EmptyState
