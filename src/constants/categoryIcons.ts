import { ComponentProps } from "react"
import MaterialIcons from "@react-native-vector-icons/material-icons"

type IconName = ComponentProps<typeof MaterialIcons>["name"]

/** UI-only mapping: which icon represents each category */
export const CATEGORY_ICONS: Record<string, IconName> = {
  Food: "restaurant",
  Transport: "directions-bus",
  Bills: "bolt",
  Shopping: "shopping-bag",
  Fun: "sports-esports",
  Health: "local-hospital",
  Education: "school",
  Other: "more-horiz",
  Salary: "payments",
  Business: "store",
  Gift: "card-giftcard"
}
