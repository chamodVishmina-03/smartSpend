import { ActivityIndicator, Pressable, StyleSheet, Text } from "react-native"
import { colors, radius } from "@/constants/theme"

interface Props {
  title: string
  onPress: () => void
  loading?: boolean
  disabled?: boolean
  variant?: "primary" | "outline" | "danger" | "soft"
}

const Button = ({
  title,
  onPress,
  loading = false,
  disabled = false,
  variant = "primary"
}: Props) => {
  const isDisabled = disabled || loading
  const textColor =
    variant === "outline"
      ? colors.primary
      : variant === "soft"
        ? colors.danger
        : "#fff"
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
        variant === "soft" && styles.soft,
        pressed && { transform: [{ scale: 0.98 }], opacity: 0.9 },
        isDisabled && { opacity: 0.5 }
      ]}
    >
      {loading ? (
        <ActivityIndicator color={textColor} />
      ) : (
        <Text style={[styles.text, { color: textColor }]}>{title}</Text>
      )}
    </Pressable>
  )
}

const styles = StyleSheet.create({
  base: {
    height: 54,
    borderRadius: radius.lg,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 20
  },
  primary: {
    backgroundColor: colors.primary,
    shadowColor: colors.primary,
    shadowOpacity: 0.3,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 5 },
    elevation: 4
  },
  danger: { backgroundColor: colors.danger },
  soft: { backgroundColor: colors.dangerSoft },
  outline: {
    backgroundColor: "transparent",
    borderWidth: 1.5,
    borderColor: colors.primary
  },
  text: { fontSize: 16, fontWeight: "700" }
})

export default Button
