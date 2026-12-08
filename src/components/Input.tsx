import { StyleSheet, Text, TextInput, TextInputProps, View } from "react-native"
import { colors, radius } from "@/constants/theme"

interface Props extends TextInputProps {
  label: string
  error?: string | null
}

const Input = ({ label, error, style, multiline, ...rest }: Props) => (
  <View style={styles.wrapper}>
    <Text style={styles.label}>{label}</Text>
    <TextInput
      placeholderTextColor={colors.textMuted}
      multiline={multiline}
      style={[
        styles.input,
        multiline && styles.multiline,
        !!error && { borderColor: colors.danger },
        style
      ]}
      {...rest}
    />
    {!!error && <Text style={styles.error}>{error}</Text>}
  </View>
)

const styles = StyleSheet.create({
  wrapper: { marginBottom: 16 },
  label: { fontSize: 13, fontWeight: "600", color: colors.text, marginBottom: 6 },
  input: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: 14,
    height: 50,
    fontSize: 16,
    color: colors.text
  },
  multiline: { height: 120, paddingTop: 12, textAlignVertical: "top" },
  error: { color: colors.danger, fontSize: 12, marginTop: 4 }
})

export default Input
