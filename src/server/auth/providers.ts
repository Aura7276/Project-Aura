import "server-only";
import { providerConfig } from "@/config/environment";

/** Show only providers confirmed enabled by the configured Auth service. */
export async function enabledProviders() {
  try {
    const { url, key } = providerConfig();
    const response = await fetch(new URL("/auth/v1/settings", url), {
      headers: { apikey: key },
      next: { revalidate: 60 },
      signal: AbortSignal.timeout(5000),
    });
    if (!response.ok) return { google: false };
    const settings = await response.json();
    return { google: settings.external?.google === true };
  } catch {
    return { google: false };
  }
}
