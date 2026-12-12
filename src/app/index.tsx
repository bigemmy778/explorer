import { Redirect } from "expo-router";
import { useAuth } from "@/lib/auth/auth-provider";

// Entry point: signed-in users go home, guests see onboarding.
export default function Index() {
  const { session } = useAuth();
  return <Redirect href={session ? "/home" : "/onboarding"} />;
}
