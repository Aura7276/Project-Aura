import { z } from "zod";
import { countryCodes } from "@/config/countries";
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
const dateOfBirthSchema = z
  .string("Enter your date of birth.")
  .min(1, "Enter your date of birth.")
  .refine(
    (value) => validDateOfBirth(value),
    "Enter a real date of birth that isn’t in the future.",
  );
export const identitySchema = z.object({
  name: z
    .string("Enter your name.")
    .trim()
    .min(1, "Enter your name.")
    .max(120, "Use 120 characters or fewer."),
  country: z
    .string("Choose your country.")
    .trim()
    .toUpperCase()
    .refine((code) => countryCodes.has(code), "Choose your country."),
  dateOfBirth: dateOfBirthSchema,
  // Spaces, dashes and brackets are accepted and removed: "+91 98765-43210".
  mobile: z
    .string()
    .default("")
    .transform((value) => value.replace(/[\s().-]/g, ""))
    .pipe(
      z
        .string()
        .regex(
          /^(?:\+[1-9]\d{6,14})?$/,
          "Include the country code, for example +91 98765 43210.",
        ),
    ),
});
export const passwordMin = 12;
export const passwordMax = 128;
export const passwordSchema = z
  .string("Create a password.")
  .min(1, "Create a password.")
  .min(passwordMin, `Use at least ${passwordMin} characters.`)
  .max(passwordMax, `Use ${passwordMax} characters or fewer.`);
export const emailSchema = z
  .string("Enter your email address.")
  .trim()
  .min(1, "Enter your email address.")
  .max(254, "Use 254 characters or fewer.")
  .pipe(z.email("Enter a valid email address, like name@example.com."));
// What the person mainly wants from AURA; tailors sign-up copy and is kept
// as `intended_role` so onboarding can start in the right place.
export const roles = ["creator", "brand"] as const;
export type Role = (typeof roles)[number];
export const isRole = (value: unknown): value is Role =>
  roles.includes(value as Role);
export const registrationSchema = identitySchema
  .extend({
    role: z.enum(roles, "Choose one of the two options."),
    email: emailSchema,
    password: passwordSchema,
    confirm: z
      .string()
      .default("")
      .pipe(z.string().min(1, "Re-enter your password.")),
  })
  .refine((values) => values.password === values.confirm, {
    path: ["confirm"],
    message: "Passwords don’t match.",
  });
// Per-step checks for the three-step sign-up, using the same rules and
// messages as registrationSchema so the browser and server agree.
export const accountSchema = z
  .object({
    email: emailSchema,
    password: passwordSchema,
    confirm: z
      .string()
      .default("")
      .pipe(z.string().min(1, "Re-enter your password.")),
  })
  .refine((values) => values.password === values.confirm, {
    path: ["confirm"],
    message: "Passwords don’t match.",
  });
export const roleSchema = z.object({
  role: z.enum(roles, "Choose one of the two options."),
});
export type RegistrationField =
  | "role"
  | "email"
  | "name"
  | "country"
  | "dateOfBirth"
  | "mobile"
  | "password"
  | "confirm";

// The origin used in emailed links and OAuth redirects. AURA_SITE_URL wins
// (a trailing slash is tolerated); on Vercel the production domain is the
// fallback; development uses the local preview. Null means "not configured":
// callers show a notice instead of crashing.
export function callbackOrigin(env: NodeJS.ProcessEnv = process.env) {
  const configuredUrl = env.AURA_SITE_URL?.trim().replace(/\/+$/, "");
  const value =
    configuredUrl ||
    (env.VERCEL_PROJECT_PRODUCTION_URL
      ? "https://" + env.VERCEL_PROJECT_PRODUCTION_URL
      : env.NODE_ENV === "development"
        ? "http://127.0.0.1:3101"
        : "");
  if (!value || !URL.canParse(value)) return null;
  const url = new URL(value);
  const allowed =
    url.protocol === "https:" ||
    (["localhost", "127.0.0.1"].includes(url.hostname) &&
      url.protocol === "http:");
  return url.origin === value && allowed ? url.origin : null;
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
