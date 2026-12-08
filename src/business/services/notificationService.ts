import * as Notifications from "expo-notifications"
import { BudgetAlert } from "@/business/rules/budget"
import { formatMoney } from "@/utils/format"

// Show alerts even while the app is open
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false
  })
})

/** Native API – local notification (fires immediately) */
const sendLocalNotification = async (title: string, body: string) => {
  try {
    // Android needs a channel (no-op on iOS); unsupported platforms throw and are ignored
    await Notifications.setNotificationChannelAsync("budget", {
      name: "Budget alerts",
      // eslint-disable-next-line import/namespace
      importance: Notifications.AndroidImportance.HIGH
    })
    let { status } = await Notifications.getPermissionsAsync()
    if (status !== "granted") {
      status = (await Notifications.requestPermissionsAsync()).status
    }
    if (status !== "granted") return
    await Notifications.scheduleNotificationAsync({
      content: { title, body },
      trigger: null
    })
  } catch {
    // notifications are a bonus feature - never break the main flow
  }
}

/** Builds the message for a budget alert and sends it */
export const notifyBudgetAlert = (alert: BudgetAlert, spent: number, budget: number) => {
  if (alert.level === "exceeded") {
    return sendLocalNotification(
      "Budget exceeded",
      `You've spent ${formatMoney(spent)} of your ${formatMoney(budget)} budget.`
    )
  }
  return sendLocalNotification(
    "Budget warning",
    `You've used ${alert.percent}% of your monthly budget.`
  )
}
