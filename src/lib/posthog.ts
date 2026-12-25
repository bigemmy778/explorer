import PostHog from "posthog-react-native";
import Constants from "expo-constants";

// Read the project token optionally from app.config.js extras and never construct PostHog
// with a placeholder token when POSTHOG_PROJECT_TOKEN is unset.
const rawProjectToken = Constants.expoConfig?.extra?.posthogProjectToken as string | undefined;
const token = rawProjectToken?.trim() || undefined;
const rawHost = Constants.expoConfig?.extra?.posthogHost as string | undefined;
const host = rawHost?.trim() || "https://eu.i.posthog.com";

if (!token && __DEV__) {
  console.error(
    "POSTHOG_PROJECT_TOKEN variable required by PostHog is missing or un-configured, this causes events to be silently missed. This error stops appearing once POSTHOG_PROJECT_TOKEN is configured",
  );
}

/** PostHog client for the app. `null` when POSTHOG_PROJECT_TOKEN is unset. */
export const posthog: PostHog | null = token
  ? new PostHog(token, {
      host,
      captureAppLifecycleEvents: true,
      // Structured logs: only lines sent through `posthog.logger` are exported, never console output.
      logs: {
        serviceName: Constants.expoConfig?.slug ?? "explorer",
        serviceVersion: Constants.expoConfig?.version,
        environment: __DEV__ ? "development" : "production",
      },
      // Global error tracking: uncaught JS exceptions and unhandled promise rejections.
      errorTracking: {
        autocapture: {
          uncaughtExceptions: true,
          unhandledRejections: true,
        },
      },
    })
  : null;

if (posthog && __DEV__) {
  posthog.debug(true);
}
