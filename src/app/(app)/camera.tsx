import { useRef, useState } from "react"
import { ActivityIndicator, Alert, StyleSheet, Text, View } from "react-native"
import { CameraType, CameraView, useCameraPermissions } from "expo-camera"
import { router } from "expo-router"
import ActionButton from "@/components/ActionButton"
import Button from "@/components/Button"
import { useTransactions } from "@/context/TransactionsContext"
import { compressToDataUri } from "@/services/device"

const CameraScreen = () => {
  const [permission, requestPermission] = useCameraPermissions()
  const [facing, setFacing] = useState<CameraType>("back")
  const [busy, setBusy] = useState(false)
  const cameraRef = useRef<CameraView>(null)
  const { setDraftReceipt } = useTransactions()

  if (!permission) return <View style={styles.container} />

  if (!permission.granted) {
    return (
      <View style={[styles.container, styles.center]}>
        <Text style={styles.permText}>
          SpendSmart needs camera access to capture your receipts.
        </Text>
        <View style={{ gap: 12, alignSelf: "stretch" }}>
          <Button title="Grant permission" onPress={requestPermission} />
          <Button title="Cancel" variant="outline" onPress={() => router.back()} />
        </View>
      </View>
    )
  }

  const takePicture = async () => {
    if (!cameraRef.current || busy) return
    setBusy(true)
    try {
      const photo = await cameraRef.current.takePictureAsync()
      setDraftReceipt(await compressToDataUri(photo.uri))
      router.back()
    } catch {
      setBusy(false)
      Alert.alert("Camera", "Could not capture the photo. Please try again.")
    }
  }

  return (
    <View style={styles.container}>
      <CameraView ref={cameraRef} style={styles.camera} facing={facing} />
      <View style={styles.actions}>
        <ActionButton onPress={() => router.back()} icon="close" />
        {busy ? (
          <ActivityIndicator size="large" color="#fff" />
        ) : (
          <ActionButton onPress={takePicture} icon="camera" size={72} />
        )}
        <ActionButton
          onPress={() => setFacing((f) => (f === "back" ? "front" : "back"))}
          icon="flip-camera-android"
        />
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#000" },
  center: { alignItems: "center", justifyContent: "center", padding: 24, gap: 20 },
  permText: { color: "#fff", textAlign: "center", fontSize: 16 },
  camera: { flex: 1 },
  actions: {
    position: "absolute",
    bottom: 56,
    left: 0,
    right: 0,
    flexDirection: "row",
    justifyContent: "space-evenly",
    alignItems: "center"
  }
})

export default CameraScreen
