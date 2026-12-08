import { useState } from "react"
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  View
} from "react-native"
import MaterialIcons from "@react-native-vector-icons/material-icons"
import { colors, radius } from "@/constants/theme"

interface Props extends TextInputProps {
  label: string
  error?: string | null
}

const Input = ({
  label,
  error,
  style,
  multiline,
  secureTextEntry,
  onFocus,
  onBlur,
  ...rest
}: Props) => {
  // Password fields get a show / hide (eye) toggle
  const [hidden, setHidden] = useState(true)
  const [focused, setFocused] = useState(false)

  return (
    <View style={styles.wrapper}>
      <Text style={styles.label}>{label}</Text>
      <View>
        <TextInput
          placeholderTextColor={colors.textMuted}
          multiline={multiline}
          secureTextEntry={secureTextEntry && hidden}
          onFocus={(e) => {
            setFocused(true)
            onFocus?.(e)
          }}
          onBlur={(e) => {
            setFocused(false)
            onBlur?.(e)
          }}
          style={[
            styles.input,
            multiline && styles.multiline,
            secureTextEntry && { paddingRight: 48 },
            focused && styles.focused,
            !!error && { borderColor: colors.danger },
            style
          ]}
          {...rest}
        />
        {secureTextEntry && (
          <Pressable
            style={styles.eye}
            hitSlop={10}
            onPress={() => setHidden((h) => !h)}
            accessibilityRole="button"
            accessibilityLabel={hidden ? "Show password" : "Hide password"}
          >
            <MaterialIcons
              name={hidden ? "visibility-off" : "visibility"}
              size={22}
              color={colors.textMuted}
            />
          </Pressable>
        )}
      </View>
      {!!error && <Text style={styles.error}>{error}</Text>}
    </View>
  )
}

const styles = StyleSheet.create({
  wrapper: { marginBottom: 16 },
  label: { fontSize: 13, fontWeight: "600", color: colors.text, marginBottom: 6 },
  input: {
    backgroundColor: colors.surface,
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: 16,
    height: 52,
    fontSize: 16,
    color: colors.text
  },
  focused: { borderColor: colors.primary },
  multiline: { height: 120, paddingTop: 12, textAlignVertical: "top" },
  eye: {
    position: "absolute",
    right: 14,
    top: 0,
    bottom: 0,
    justifyContent: "center"
  },
  error: { color: colors.danger, fontSize: 12, marginTop: 4 }
})

export default Input
