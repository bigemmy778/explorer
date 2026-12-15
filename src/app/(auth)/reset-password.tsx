import { useEffect, useState } from "react";
import { Pressable, Text } from "react-native";
import { Redirect, useRouter } from "expo-router";
import { ArrowRight, Lock } from "lucide-react-native";
import { useAuth } from "@/lib/auth/auth-provider";
import { messageFrom } from "@/lib/auth/errors";
import { Alert } from "@/components/alert";
import { AuthScreen } from "@/components/auth-screen";
import { Button } from "@/components/button";
import { CodeInput } from "@/components/code-input";
import { TextField } from "@/components/text-field";

const RESEND_SECONDS = 30;

// Step 2 of resetting a password: enter the emailed code and a new password.
// On success Clerk also signs the user in, and the route guard moves them to home.
export default function ResetPassword() {
  const router = useRouter();
  const { resetEmail, resetPassword, resendResetCode } = useAuth();

  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [cooldown, setCooldown] = useState(RESEND_SECONDS);

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  // Opened without asking for a code first (e.g. after a reload): start over.
  if (!resetEmail) return <Redirect href="/forgot-password" />;

  const submit = async () => {
    if (loading) return;
    if (code.length !== 6) return setError("Enter the 6-digit code from your email.");
    if (password.length < 8) return setError("Your new password needs at least 8 characters.");
    setError(null);
    setLoading(true);
    try {
      await resetPassword(code, password); // on success the route guard moves the user to home
    } catch (e) {
      setError(messageFrom(e));
      setLoading(false);
    }
  };

  const resend = async () => {
    setError(null);
    try {
      await resendResetCode();
      setCooldown(RESEND_SECONDS);
    } catch (e) {
      setError(messageFrom(e));
    }
  };

  return (
    <AuthScreen
      title={"Reset your\npassword"}
      subtitle={`We sent a 6-digit code to ${resetEmail}. Enter it and choose a new password.`}
      footer={
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Use a different email"
          onPress={() => router.back()}
          className="min-h-11 justify-center active:opacity-70"
        >
          <Text className="font-jakarta text-caption text-muted">
            Wrong email? <Text className="font-jakarta-bold text-ink underline">Go back</Text>
          </Text>
        </Pressable>
      }
    >
      {error ? <Alert kind="error" message={error} onDismiss={() => setError(null)} /> : null}

      <CodeInput value={code} onChange={setCode} editable={!loading} />

      <TextField
        icon={Lock}
        label="New password"
        placeholder="At least 8 characters"
        secureTextEntry
        autoCapitalize="none"
        textContentType="newPassword"
        value={password}
        onChangeText={setPassword}
      />

      <Button title="Reset password" trailingIcon={ArrowRight} loading={loading} onPress={submit} className="mt-3 h-[52px]" />

      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Resend code"
        disabled={cooldown > 0}
        onPress={resend}
        className="min-h-11 items-center justify-center active:opacity-70"
      >
        <Text className={`font-jakarta-semibold text-caption ${cooldown > 0 ? "text-muted" : "text-ink underline"}`}>
          {cooldown > 0 ? `Resend code in ${cooldown}s` : "Resend code"}
        </Text>
      </Pressable>
    </AuthScreen>
  );
}
