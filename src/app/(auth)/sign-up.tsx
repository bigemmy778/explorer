import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { ArrowRight, Lock, Mail, User } from "lucide-react-native";
import { useAuth } from "@/lib/auth/auth-provider";
import { messageFrom } from "@/lib/auth/errors";
import { Alert } from "@/components/alert";
import { AuthScreen } from "@/components/auth-screen";
import { Button } from "@/components/button";
import { SocialAuthButtons } from "@/components/social-auth-buttons";
import { TextField } from "@/components/text-field";

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function SignUp() {
  const router = useRouter();
  const { signUp } = useAuth();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    if (!name.trim()) return setError("Please enter your name.");
    if (!emailPattern.test(email.trim())) return setError("Please enter a valid email address.");
    if (password.length < 8) return setError("Your password needs at least 8 characters.");
    setError(null);
    setLoading(true);
    try {
      await signUp({ name, email, password }); // creates the account and emails the 6-digit code
      router.push("/verify-email");
    } catch (e) {
      setError(messageFrom(e));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthScreen
      title={"Create\nyour account"}
      subtitle="Join Explorer to save your places, get personalized recommendations and access them across all your devices."
      footer={
        <Pressable
          accessibilityRole="link"
          accessibilityLabel="Sign in instead"
          onPress={() => router.replace("/sign-in")}
          className="min-h-11 justify-center active:opacity-70"
        >
          <Text className="font-jakarta text-caption text-muted">
            Already have an account? <Text className="font-jakarta-bold text-ink underline">Sign in</Text>
          </Text>
        </Pressable>
      }
    >
      {error ? <Alert kind="error" message={error} onDismiss={() => setError(null)} /> : null}

      <TextField
        icon={User}
        label="Full name"
        placeholder="e.g. Alex Morgan"
        autoComplete="name"
        textContentType="name"
        value={name}
        onChangeText={setName}
      />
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
        placeholder="At least 8 characters"
        secureTextEntry
        autoCapitalize="none"
        textContentType="newPassword"
        value={password}
        onChangeText={setPassword}
      />

      <Button title="Create account" trailingIcon={ArrowRight} loading={loading} onPress={submit} className="mt-3 h-[52px]" />

      <View className="flex-row items-center gap-3">
        <View className="h-px flex-1 bg-line" />
        <Text className="font-jakarta-medium text-xs text-muted">or</Text>
        <View className="h-px flex-1 bg-line" />
      </View>

      <SocialAuthButtons onError={setError} />
    </AuthScreen>
  );
}
