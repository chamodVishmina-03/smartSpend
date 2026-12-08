import { useEffect, useState } from "react"
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View
} from "react-native"
import { Image } from "expo-image"
import { router, Stack, useLocalSearchParams } from "expo-router"
import MaterialIcons from "@react-native-vector-icons/material-icons"
import Button from "@/components/Button"
import Input from "@/components/Input"
import { useEntries } from "@/context/EntriesContext"
import { getCurrentPlace, pickPhotoFromLibrary } from "@/services/device"
import { colors, radius } from "@/constants/theme"
import { Category, CATEGORIES } from "@/types/entry"

/** One screen for both CREATE (no id) and UPDATE (?id=...) */
const EntryFormScreen = () => {
  const { id } = useLocalSearchParams<{ id?: string }>()
  const { entries, addEntry, editEntry, draftPhoto, setDraftPhoto } = useEntries()
  const existing = id ? entries.find((e) => e.id === id) : undefined

  const [title, setTitle] = useState(existing?.title ?? "")
  const [notes, setNotes] = useState(existing?.notes ?? "")
  const [category, setCategory] = useState<Category>(existing?.category ?? "Adventure")
  const [placeName, setPlaceName] = useState(existing?.placeName ?? "")
  const [coords, setCoords] = useState({
    latitude: existing?.latitude ?? null,
    longitude: existing?.longitude ?? null
  })
  const [photo, setPhoto] = useState<string | null>(existing?.photo ?? null)
  const [locating, setLocating] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // A photo captured on the camera screen takes priority over the saved one
  const currentPhoto = draftPhoto ?? photo

  // Don't leak an unused camera photo into the next form
  useEffect(() => () => setDraftPhoto(null), [setDraftPhoto])

  const useMyLocation = async () => {
    setLocating(true)
    try {
      const place = await getCurrentPlace()
      setPlaceName(place.placeName)
      setCoords({ latitude: place.latitude, longitude: place.longitude })
    } catch (e: any) {
      Alert.alert("Location", e.message ?? "Could not get your location.")
    } finally {
      setLocating(false)
    }
  }

  const choosePhoto = async () => {
    try {
      const uri = await pickPhotoFromLibrary()
      if (uri) {
        setDraftPhoto(null)
        setPhoto(uri)
      }
    } catch (e: any) {
      Alert.alert("Photos", e.message ?? "Could not open the photo library.")
    }
  }

  const handleSave = async () => {
    if (!title.trim()) return setError("Please give your entry a title.")
    setError(null)
    setSaving(true)
    const data = {
      title: title.trim(),
      notes: notes.trim(),
      category,
      placeName: placeName.trim(),
      latitude: coords.latitude,
      longitude: coords.longitude,
      photo: currentPhoto,
      favorite: existing?.favorite ?? false
    }
    try {
      if (existing) await editEntry(existing.id, data)
      else await addEntry(data)
      router.back()
    } catch {
      setError("Could not save the entry. Check your connection and try again.")
      setSaving(false)
    }
  }

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <Stack.Screen options={{ title: existing ? "Edit entry" : "New entry" }} />
      <ScrollView
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
      >
        {/* Photo */}
        <View style={styles.photoBox}>
          {currentPhoto ? (
            <Image source={{ uri: currentPhoto }} style={styles.photo} contentFit="cover" />
          ) : (
            <View style={[styles.photo, styles.noPhoto]}>
              <MaterialIcons name="add-a-photo" size={40} color={colors.textMuted} />
              <Text style={{ color: colors.textMuted, marginTop: 6 }}>No photo yet</Text>
            </View>
          )}
        </View>
        <View style={styles.photoActions}>
          <Pressable
            style={styles.photoBtn}
            onPress={() => router.push("/camera")}
          >
            <MaterialIcons name="photo-camera" size={20} color={colors.primary} />
            <Text style={styles.photoBtnText}>Camera</Text>
          </Pressable>
          <Pressable style={styles.photoBtn} onPress={choosePhoto}>
            <MaterialIcons name="photo-library" size={20} color={colors.primary} />
            <Text style={styles.photoBtnText}>Gallery</Text>
          </Pressable>
          {!!currentPhoto && (
            <Pressable
              style={styles.photoBtn}
              onPress={() => {
                setDraftPhoto(null)
                setPhoto(null)
              }}
            >
              <MaterialIcons name="delete-outline" size={20} color={colors.danger} />
              <Text style={[styles.photoBtnText, { color: colors.danger }]}>Remove</Text>
            </Pressable>
          )}
        </View>

        <Input
          label="Title *"
          value={title}
          onChangeText={setTitle}
          placeholder="e.g. Sunrise at Sigiriya"
          maxLength={80}
        />

        <Text style={styles.label}>Category</Text>
        <View style={styles.chips}>
          {CATEGORIES.map((c) => (
            <Pressable
              key={c}
              onPress={() => setCategory(c)}
              style={[styles.chip, category === c && styles.chipActive]}
            >
              <Text style={[styles.chipText, category === c && { color: "#fff" }]}>
                {c}
              </Text>
            </Pressable>
          ))}
        </View>

        <Input
          label="Place"
          value={placeName}
          onChangeText={setPlaceName}
          placeholder="Where were you?"
        />
        <Pressable style={styles.locationBtn} onPress={useMyLocation} disabled={locating}>
          {locating ? (
            <ActivityIndicator color={colors.primary} />
          ) : (
            <>
              <MaterialIcons name="my-location" size={18} color={colors.primary} />
              <Text style={styles.photoBtnText}>Use my current location</Text>
            </>
          )}
        </Pressable>

        <Input
          label="Notes"
          value={notes}
          onChangeText={setNotes}
          placeholder="Write about your experience..."
          multiline
        />

        {!!error && <Text style={styles.error}>{error}</Text>}
        <Button
          title={existing ? "Save changes" : "Add to journal"}
          onPress={handleSave}
          loading={saving}
        />
      </ScrollView>
    </KeyboardAvoidingView>
  )
}

const styles = StyleSheet.create({
  container: { padding: 16, paddingBottom: 48 },
  photoBox: { borderRadius: radius.lg, overflow: "hidden" },
  photo: { width: "100%", height: 200 },
  noPhoto: {
    backgroundColor: colors.primarySoft,
    alignItems: "center",
    justifyContent: "center"
  },
  photoActions: { flexDirection: "row", gap: 10, marginVertical: 14 },
  photoBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border
  },
  photoBtnText: { color: colors.primary, fontWeight: "600" },
  label: { fontSize: 13, fontWeight: "600", color: colors.text, marginBottom: 6 },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 16 },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border
  },
  chipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  chipText: { color: colors.text, fontWeight: "600", fontSize: 13 },
  locationBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    alignSelf: "flex-start",
    marginTop: -6,
    marginBottom: 16,
    minHeight: 32
  },
  error: { color: colors.danger, marginBottom: 12, textAlign: "center" }
})

export default EntryFormScreen
