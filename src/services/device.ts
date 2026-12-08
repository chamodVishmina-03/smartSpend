import * as ImagePicker from "expo-image-picker"
import { manipulateAsync, SaveFormat } from "expo-image-manipulator"

/**
 * Shrinks a photo and returns it as a data URI so it is small enough
 * to be stored directly in a Firestore document (1 MB limit).
 */
export const compressToDataUri = async (uri: string): Promise<string> => {
  const result = await manipulateAsync(uri, [{ resize: { width: 800 } }], {
    compress: 0.5,
    format: SaveFormat.JPEG,
    base64: true
  })
  if (!result.base64) throw new Error("Could not process the image.")
  return `data:image/jpeg;base64,${result.base64}`
}

/** Native API – photo library (for receipts) */
export const pickReceiptFromLibrary = async (): Promise<string | null> => {
  const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync()
  if (status !== "granted") {
    throw new Error("Photo library permission was denied.")
  }
  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ["images"],
    quality: 0.8
  })
  if (result.canceled || !result.assets[0]) return null
  return compressToDataUri(result.assets[0].uri)
}
