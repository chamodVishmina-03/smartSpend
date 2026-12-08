import { ActivityIndicator, Pressable, StyleSheet, Text } from "react-native"
import { colors, radius } from "@/constants/theme"

interface Props {
  title: string
  onPress: () => void
  loading?: boolean
  disabled?: boolean
  variant?: "primary" | "outline" | "danger"
}

const Button = ({
  title,
  onPress,
  loading = false,
  disabled = false,
  variant = "primary"
}: Props) => {
  const isDisabled = disabled || loading
  return (
    <Pressable
      onPress={onPress}
      disabled={isDisabled}
      accessibilityRole="button"
      style={({ pressed }) => [
        styles.base,
        variant === "primary" && styles.primary,
        variant === "outline" && styles.outline,
        variant === "danger" && styles.danger,
        (pressed || isDisabled) && { opacity: isDisabled ? 0.5 : 0.8 }
      ]}
    >
      {loading ? (
        <ActivityIndicator color={variant === "outline" ? colors.primary : "#fff"} />
      ) : (
        <Text
          style={[styles.text, variant === "outline" && { color: colors.primary }]}
        >
          {title}
        </Text>
      )}
    </Pressable>
  )
}

const styles = StyleSheet.create({
  base: {
    height: 52,
    borderRadius: radius.md,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 20
  },
  primary: { backgroundColor: colors.primary },
  danger: { backgroundColor: colors.danger },
  outline: {
    backgroundColor: "transparent",
    borderWidth: 1.5,
    borderColor: colors.primary
  },
  text: { color: "#fff", fontSize: 16, fontWeight: "700" }
})

export default Button
