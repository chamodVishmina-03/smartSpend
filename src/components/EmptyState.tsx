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
    <MaterialIcons name={icon} size={64} color={colors.primary} />
    <Text style={styles.title}>{title}</Text>
    <Text style={styles.message}>{message}</Text>
  </View>
)

const styles = StyleSheet.create({
  wrapper: { alignItems: "center", padding: 32, marginTop: 40, gap: 8 },
  title: { fontSize: 20, fontWeight: "700", color: colors.text },
  message: { fontSize: 14, color: colors.textMuted, textAlign: "center" }
})

export default EmptyState
