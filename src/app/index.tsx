import { Redirect } from "expo-router"
import { useAuth } from "@/context/AuthContext"


const Index = () => {
  const { user } = useAuth()
  return <Redirect href={user ? "/home" : "/login"} />
}

export default Index
