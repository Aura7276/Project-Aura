import { z } from "zod";
// Today's calendar date in UTC as YYYY-MM-DD.
export function todayUtc(now = new Date()) {
  return now.toISOString().slice(0, 10);
}
// A real YYYY-MM-DD date, not in the future and at most 120 years ago.
// There is no minimum age (owner decision, 6 December 2026).
export function validDateOfBirth(value: string, today = todayUtc()) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  )
    return false;
  const [y, m, d] = today.split("-").map(Number);
  const oldest = `${String(y - 120).padStart(4, "0")}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
  return value <= today && value >= oldest;
}
export const identitySchema = z.object({
  name: z.string().trim().min(1).max(120),
  country: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^[A-Z]{2}$/),
  dateOfBirth: z.string().refine((value) => validDateOfBirth(value)),
  mobile: z.string().regex(/^(?:\+[1-9]\d{6,14})?$/),
});
export const passwordSchema = z.string().min(12).max(128);
export const emailSchema = z.email().max(254);
export function callbackOrigin() {
  const value =
    process.env.AURA_SITE_URL ??
    (process.env.NODE_ENV === "development" ? "http://127.0.0.1:3101" : "");
  const url = new URL(value);
  if (
    url.origin !== value ||
    !(
      url.protocol === "https:" ||
      (["localhost", "127.0.0.1"].includes(url.hostname) &&
        url.protocol === "http:")
    )
  )
    throw Error("Invalid site origin");
  return url.origin;
}
export function safeContext(kind: unknown, value: unknown) {
  return (kind === "campaign" || kind === "invite") &&
    typeof value === "string" &&
    /^[a-zA-Z0-9_-]{1,100}$/.test(value)
    ? { kind, value }
    : null;
}
export function isRecentMfa(amr: unknown, now = Date.now()) {
  return (
    Array.isArray(amr) &&
    amr.some(
      (a) =>
        a?.method === "totp" &&
        typeof a.timestamp === "number" &&
        now / 1000 >= a.timestamp &&
        now / 1000 - a.timestamp <= 300,
    )
  );
}
