// A tiny read-only Sanity client. It uses plain fetch, so there is no extra package to install.
//
// The dataset is public, so reading needs no token. NEVER put a Sanity write token in the app:
// anything with EXPO_PUBLIC_ in its name is readable by everyone who installs it.

const PROJECT_ID = process.env.EXPO_PUBLIC_SANITY_PROJECT_ID ?? "phvzgjg6";
const DATASET = process.env.EXPO_PUBLIC_SANITY_DATASET ?? "production";
const API_VERSION = "2025-02-19";

const TIMEOUT_MS = 10_000;

export type SanityParams = Record<string, string | number | boolean | string[] | null>;

// `useCdn: false` talks to the live API instead of the cached CDN. Semantic search (text::semanticSimilarity)
// has to run there, and it is still a public read: no token is sent.
export async function sanityFetch<T>(
  query: string,
  params: SanityParams = {},
  { useCdn = true }: { useCdn?: boolean } = {},
): Promise<T> {
  const host = useCdn ? "apicdn" : "api";
  const url = new URL(`https://${PROJECT_ID}.${host}.sanity.io/v${API_VERSION}/data/query/${DATASET}`);
  url.searchParams.set("query", query);
  url.searchParams.set("perspective", "published");
  // Sanity expects parameters as $name=<JSON value>.
  for (const [key, value] of Object.entries(params)) url.searchParams.set(`$${key}`, JSON.stringify(value));

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(url.toString(), { signal: controller.signal });
    if (!res.ok) throw new Error(`Sanity responded ${res.status}`);
    const body = (await res.json()) as { result: T };
    return body.result;
  } finally {
    clearTimeout(timer);
  }
}
