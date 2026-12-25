// Extends app.json: PostHog settings are read from the environment at build time
// and exposed to the app through expo-constants extras.
module.exports = ({ config }) => ({
  ...config,
  extra: {
    ...config.extra,
    posthogProjectToken: process.env.POSTHOG_PROJECT_TOKEN,
    posthogHost: process.env.POSTHOG_HOST || "https://eu.i.posthog.com",
  },
});
