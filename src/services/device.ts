import * as Location from "expo-location"
import * as ImagePicker from "expo-image-picker"
import { manipulateAsync, SaveFormat } from "expo-image-manipulator"

export interface PlaceResult {
  placeName: string
  latitude: number
  longitude: number
}

/** Native API #1 – Geolocation + reverse geocoding */
export const getCurrentPlace = async (): Promise<PlaceResult> => {
  const { status } = await Location.requestForegroundPermissionsAsync()
  if (status !== "granted") {
    throw new Error("Location permission was denied.")
  }
  const position = await Location.getCurrentPositionAsync({
    accuracy: Location.Accuracy.Balanced
  })
  const { latitude, longitude } = position.coords

  let placeName = `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`
  try {
    const [address] = await Location.reverseGeocodeAsync({ latitude, longitude })
    if (address) {
      const parts = [address.name ?? address.street, address.city, address.country]
      const label = parts.filter(Boolean).join(", ")
      if (label) placeName = label
    }
  } catch {
    // keep the coordinate fallback when reverse geocoding is unavailable
  }
  return { placeName, latitude, longitude }
}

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

/** Native API #2 – Photo library */
export const pickPhotoFromLibrary = async (): Promise<string | null> => {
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
