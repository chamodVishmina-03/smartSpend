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

/** UI-only mapping: each category has its own colour */
export const CATEGORY_COLORS: Record<string, string> = {
  Food: "#F59E0B",
  Transport: "#3B82F6",
  Bills: "#8B5CF6",
  Shopping: "#EC4899",
  Fun: "#F97316",
  Health: "#EF4444",
  Education: "#14B8A6",
  Other: "#64748B",
  Salary: "#10B981",
  Business: "#0EA5E9",
  Gift: "#D946EF"
}

export const categoryColor = (category: string) =>
  CATEGORY_COLORS[category] ?? "#64748B"

/** Light background tint of a category colour (12% opacity) */
export const categoryTint = (category: string) => `${categoryColor(category)}1F`
