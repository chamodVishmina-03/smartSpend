import { getApp, getApps, initializeApp } from "firebase/app"
import { getReactNativePersistence, initializeAuth, getAuth } from "firebase/auth"
import { getFirestore, initializeFirestore } from "firebase/firestore"
import AsyncStorage from "@react-native-async-storage/async-storage"
import { Platform } from "react-native"

const firebaseConfig = {
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID
}

export const isFirebaseConfigured = Boolean(
  firebaseConfig.apiKey && firebaseConfig.projectId && firebaseConfig.appId
)


const alreadyInitialised = getApps().length > 0
const app = alreadyInitialised ? getApp() : initializeApp(firebaseConfig)


// On native, persist the auth session in AsyncStorage so users stay signed in.
export const auth = alreadyInitialised
  ? getAuth(app)
  : Platform.OS === "web"
    ? getAuth(app)
    : initializeAuth(app, {
        persistence: getReactNativePersistence(AsyncStorage)
      })




// Long polling is far more reliable than the default streaming connection on
// React Native (avoids long "loading" delays and writes that hang).
export const db = alreadyInitialised
  ? getFirestore(app)
  : initializeFirestore(app, { experimentalForceLongPolling: true })
