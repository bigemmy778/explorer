import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { ArrowRight, Lock, Mail } from "lucide-react-native";
import { useAuth } from "@/lib/auth/auth-provider";
import { messageFrom } from "@/lib/auth/errors";
import { AuthError } from "@/lib/auth/types";
import { Alert } from "@/components/alert";
import { AuthScreen } from "@/components/auth-screen";
import { Button } from "@/components/button";
import { SocialAuthButtons } from "@/components/social-auth-buttons";
import { TextField } from "@/components/text-field";

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function SignIn() {
  const router = useRouter();
  const { signIn } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    if (!emailPattern.test(email.trim())) return setError("Please enter a valid email address.");
    if (!password) return setError("Please enter your password.");
    setError(null);
    setLoading(true);
    try {
      await signIn({ email, password }); // on success the route guard moves the user to home
    } catch (e) {
      if (e instanceof AuthError && e.code === "unverified") {
        router.push("/verify-email"); // email not confirmed yet: a new code was sent
      } else {
        setError(messageFrom(e));
      }
      setLoading(false);
    }
  };

  return (
    <AuthScreen
      title={"Welcome\nback"}
      subtitle="Sign in to see your saved places and trips."
      footer={
        <Pressable
          accessibilityRole="link"
          accessibilityLabel="Create an account"
          onPress={() => router.replace("/sign-up")}
          className="min-h-11 justify-center active:opacity-70"
        >
          <Text className="font-jakarta text-caption text-muted">
            New to Explorer? <Text className="font-jakarta-bold text-ink underline">Create an account</Text>
          </Text>
        </Pressable>
      }
    >
      {error ? <Alert kind="error" message={error} onDismiss={() => setError(null)} /> : null}

      <TextField
        icon={Mail}
        label="Email address"
        placeholder="you@example.com"
        keyboardType="email-address"
        autoCapitalize="none"
        autoComplete="email"
        textContentType="emailAddress"
        value={email}
        onChangeText={setEmail}
      />
      <TextField
        icon={Lock}
        label="Password"
        placeholder="Your password"
        secureTextEntry
        autoCapitalize="none"
        textContentType="password"
        value={password}
        onChangeText={setPassword}
      />

      <Button title="Sign in" trailingIcon={ArrowRight} loading={loading} onPress={submit} className="mt-3 h-[52px]" />

      <View className="flex-row items-center gap-3">
        <View className="h-px flex-1 bg-line" />
        <Text className="font-jakarta-medium text-xs text-muted">or</Text>
        <View className="h-px flex-1 bg-line" />
      </View>

      <SocialAuthButtons onError={setError} />
    </AuthScreen>
  );
}
