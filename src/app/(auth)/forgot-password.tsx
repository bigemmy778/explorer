import { useState } from "react";
import { Pressable, Text } from "react-native";
import { useRouter } from "expo-router";
import { ArrowRight, Mail } from "lucide-react-native";
import { useAuth } from "@/lib/auth/auth-provider";
import { messageFrom } from "@/lib/auth/errors";
import { Alert } from "@/components/alert";
import { AuthScreen } from "@/components/auth-screen";
import { Button } from "@/components/button";
import { TextField } from "@/components/text-field";

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Step 1 of resetting a password: ask for the email, Clerk emails a 6-digit code.
export default function ForgotPassword() {
  const router = useRouter();
  const { requestPasswordReset } = useAuth();
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    if (!emailPattern.test(email.trim())) return setError("Please enter a valid email address.");
    setError(null);
    setLoading(true);
    try {
      await requestPasswordReset(email);
      router.push("/reset-password");
    } catch (e) {
      setError(messageFrom(e));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthScreen
      title={"Forgot\npassword?"}
      subtitle="Enter the email you signed up with and we'll send you a 6-digit code to reset your password."
      footer={
        <Pressable
          accessibilityRole="link"
          accessibilityLabel="Back to sign in"
          onPress={() => router.back()}
          className="min-h-11 justify-center active:opacity-70"
        >
          <Text className="font-jakarta text-caption text-muted">
            Remembered it? <Text className="font-jakarta-bold text-ink underline">Back to sign in</Text>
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

      <Button title="Send reset code" trailingIcon={ArrowRight} loading={loading} onPress={submit} className="mt-3 h-[52px]" />
    </AuthScreen>
  );
}
