/** Classify provider failures without exposing credentials, addresses or raw messages. */
export function loginFailure(error: { code?: string; status?: number }) {
  if (error.status === 429 || error.code === "over_request_rate_limit")
    return "rate";
  if (error.code === "email_not_confirmed") return "unverified";
  if (error.code === "invalid_credentials") return "credentials";
  return "auth_unavailable";
}
