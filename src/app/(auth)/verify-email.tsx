import { useEffect, useState } from "react";
import { Pressable, Text } from "react-native";
import { Redirect, useRouter } from "expo-router";
import { ArrowRight } from "lucide-react-native";
import { useAuth } from "@/lib/auth/auth-provider";
import { messageFrom } from "@/lib/auth/errors";
import { Alert } from "@/components/alert";
import { AuthScreen } from "@/components/auth-screen";
import { Button } from "@/components/button";
import { CodeInput } from "@/components/code-input";

const RESEND_SECONDS = 30;

export default function VerifyEmail() {
  const router = useRouter();
  const { pendingEmail, verifyEmail, resendCode, devHint } = useAuth();

  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [cooldown, setCooldown] = useState(RESEND_SECONDS);

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  // Opened without signing up first (e.g. after a reload): nothing to verify.
  if (!pendingEmail) return <Redirect href="/sign-up" />;

  const submit = async (value: string) => {
    if (loading) return;
    if (value.length !== 6) return setError("Enter the 6-digit code from your email.");
    setError(null);
    setLoading(true);
    try {
      await verifyEmail(value); // on success the route guard moves the user to home
    } catch (e) {
      setError(messageFrom(e));
      setCode("");
      setLoading(false);
    }
  };

  const resend = async () => {
    setError(null);
    try {
      await resendCode();
      setCooldown(RESEND_SECONDS);
    } catch (e) {
      setError(messageFrom(e));
    }
  };

  return (
    <AuthScreen
      title={"Check\nyour email"}
      subtitle={`We sent a 6-digit code to ${pendingEmail}. Enter it below to confirm your account.`}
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

      <CodeInput value={code} onChange={setCode} onComplete={submit} editable={!loading} />

      {devHint ? <Text className="font-jakarta text-xs text-muted">{devHint}</Text> : null}

      <Button title="Verify email" trailingIcon={ArrowRight} loading={loading} onPress={() => submit(code)} className="mt-3 h-[52px]" />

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
