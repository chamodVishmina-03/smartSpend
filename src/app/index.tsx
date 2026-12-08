import { Redirect } from "expo-router"
import { useAuth } from "@/context/AuthContext"

/** Entry route "/": send the user to the right place */
const Index = () => {
  const { user } = useAuth()
  return <Redirect href={user ? "/home" : "/login"} />
}

export default Index
