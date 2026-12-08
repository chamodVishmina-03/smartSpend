import * as Notifications from "expo-notifications"
import { Platform } from "react-native"

// Show alerts even while the app is open
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false
  })
})

/** Native API – local notification when spending nears or passes the budget */
export const sendBudgetAlert = async (title: string, body: string) => {
  try {
    if (Platform.OS === "web") return
    if (Platform.OS === "android") {
      await Notifications.setNotificationChannelAsync("budget", {
        name: "Budget alerts",
        // eslint-disable-next-line import/namespace
        importance: Notifications.AndroidImportance.HIGH
      })
    }
    let { status } = await Notifications.getPermissionsAsync()
    if (status !== "granted") {
      status = (await Notifications.requestPermissionsAsync()).status
    }
    if (status !== "granted") return
    await Notifications.scheduleNotificationAsync({
      content: { title, body },
      trigger: null // fire immediately
    })
  } catch {
    // notifications are a bonus feature - never break the main flow
  }
}
