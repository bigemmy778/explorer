import { useState } from "react";
import { Pressable, Text } from "react-native";
import { useRouter } from "expo-router";
import { Lock, Mail } from "lucide-react-native";
import { AuthScreen } from "../components/auth-screen";
import { Alert } from "@/components/alert";
import { Button } from "@/components/button";
import { TextField } from "@/components/text-field";

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function SignIn() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);

  const submit = () => {
    if (!emailPattern.test(email.trim())) return setError("Please enter a valid email address.");
    if (!password) return setError("Please enter your password.");
    setError(null);
    // TODO: sign in with the auth provider here. For now this just continues to the app.
    router.replace("/home");
  };

  return (
    <AuthScreen
      title="Welcome back"
      subtitle="Sign in to see your saved places and trips."
      footer={
        <Pressable
          accessibilityRole="link"
          accessibilityLabel="Create an account"
          onPress={() => router.replace("/sign-up")}
          className="min-h-11 justify-center active:opacity-70"
        >
          <Text className="font-jakarta text-body text-muted">
            New to Explorer? <Text className="font-jakarta-bold text-ink">Create an account</Text>
          </Text>
        </Pressable>
      }
    >
      {error ? <Alert kind="error" message={error} onDismiss={() => setError(null)} /> : null}
      <TextField
        icon={Mail}
        placeholder="Email"
        accessibilityLabel="Email"
        keyboardType="email-address"
        autoCapitalize="none"
        autoComplete="email"
        textContentType="emailAddress"
        value={email}
        onChangeText={setEmail}
      />
      <TextField
        icon={Lock}
        placeholder="Password"
        accessibilityLabel="Password"
        secureTextEntry
        autoCapitalize="none"
        textContentType="password"
        value={password}
        onChangeText={setPassword}
      />
      <Button title="Sign in" onPress={submit} className="mt-2" />
    </AuthScreen>
  );
}
