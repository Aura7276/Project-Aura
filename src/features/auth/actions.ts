"use server";
import { redirect } from "next/navigation";
import { z } from "zod";
import { loginFailure } from "./login-failure";
import { requestClient } from "@/server/database/client";
import {
  actor,
  eligible,
  captureContext,
  consumeContext,
  configured,
} from "@/server/auth/session";
import {
  callbackOrigin,
  emailSchema,
  passwordSchema,
  identitySchema,
  isRecentMfa,
  registrationSchema,
  type RegistrationField,
} from "./validation";
const value = (f: FormData, k: string) => String(f.get(k) ?? "");
function stop(path: string, notice: string): never {
  redirect(path + "?notice=" + notice);
}
async function publicClient(path: string) {
  if (!configured()) stop(path, "provider");
  return requestClient();
}
// Emailed links and OAuth need a known site origin; without one, explain
// instead of failing with a server error.
function linkOrigin(path: string) {
  return callbackOrigin() ?? stop(path, "unavailable");
}

export type FieldErrors<K extends string> = Partial<Record<K, string>>;
type IdentityValues = {
  name: string;
  country: string;
  dateOfBirth: string;
  mobile: string;
};
export type RegisterState = {
  // Counts failed attempts; the form remounts on each so every field,
  // selects included, shows the values sent back.
  attempt?: number;
  errors?: FieldErrors<RegistrationField>;
  values?: IdentityValues & { email: string; role: string };
  notice?: "rate" | "failed" | "unavailable" | "weak";
};
function firstErrors<K extends string>(error: z.ZodError) {
  const fields = z.flattenError(error).fieldErrors as Record<
    string,
    string[] | undefined
  >;
  return Object.fromEntries(
    Object.entries(fields).map(([key, list]) => [key, list?.[0]]),
  ) as FieldErrors<K>;
}
// Values are echoed back so a failed attempt never empties the form.
// Passwords are deliberately not.
const identityValues = (f: FormData): IdentityValues => ({
  name: value(f, "name").slice(0, 120),
  country: value(f, "country").slice(0, 2),
  dateOfBirth: value(f, "dateOfBirth").slice(0, 10),
  mobile: value(f, "mobile").slice(0, 32),
});

export async function register(
  previous: RegisterState,
  f: FormData,
): Promise<RegisterState> {
  const attempt = (previous.attempt ?? 0) + 1;
  const values = {
    role: value(f, "role").slice(0, 16),
    email: value(f, "email").slice(0, 254),
    ...identityValues(f),
  };
  const parsed = registrationSchema.safeParse({
    ...values,
    password: value(f, "password"),
    confirm: value(f, "confirm"),
  });
  if (!parsed.success)
    return {
      attempt,
      values,
      errors: firstErrors<RegistrationField>(parsed.error),
    };
  if (!configured()) return { attempt, values, notice: "unavailable" };
  const origin = callbackOrigin();
  if (!origin) return { attempt, values, notice: "unavailable" };
  await captureContext(f.get("kind"), f.get("value"));
  const client = await requestClient();
  const data = parsed.data;
  const { error } = await client.auth.signUp({
    email: data.email,
    password: data.password,
    options: {
      emailRedirectTo: origin + "/auth/callback",
      data: {
        name: data.name,
        country: data.country,
        mobile: data.mobile,
        date_of_birth: data.dateOfBirth,
        intended_role: data.role,
      },
    },
  });
  // An existing address gets the same outcome, so sign-up never reveals
  // who already has an account.
  if (error && error.code !== "user_already_exists") {
    console.warn(
      JSON.stringify({
        category: "security",
        event: "sign_up_failed",
        code: error.code,
        status: error.status,
      }),
    );
    if (error.code === "weak_password")
      return {
        attempt,
        values,
        errors: {
          password:
            "Choose a less common password. This one appears in known data breaches or is too easy to guess.",
        },
      };
    return {
      attempt,
      values,
      notice: error.status === 429 ? "rate" : "failed",
    };
  }
  redirect("/verify-email?notice=sent");
}
export async function login(f: FormData) {
  await captureContext(f.get("kind"), f.get("value"));
  const client = await publicClient("/login");
  const email = emailSchema.safeParse(value(f, "email"));
  if (!email.success || !value(f, "password")) stop("/login", "input");
  const { error } = await client.auth.signInWithPassword({
    email: email.data,
    password: value(f, "password"),
  });
  if (error) {
    const reason = loginFailure(error);
    console.warn(
      JSON.stringify({ category: "security", event: "login_denied", reason }),
    );
    stop("/login", reason);
  }
  redirect("/account/continue");
}
export async function google(f: FormData) {
  await captureContext(f.get("kind"), f.get("value"));
  const client = await publicClient("/login");
  const { data, error } = await client.auth.signInWithOAuth({
    provider: "google",
    options: {
      redirectTo: linkOrigin("/login") + "/auth/callback",
      skipBrowserRedirect: true,
    },
  });
  if (error || !data.url) stop("/login", "oauth");
  redirect(data.url);
}
export async function resend(f: FormData) {
  const client = await publicClient("/verify-email");
  const email = emailSchema.safeParse(value(f, "email"));
  if (!email.success) stop("/verify-email", "input");
  const { error } = await client.auth.resend({
    type: "signup",
    email: email.data,
    options: {
      emailRedirectTo: linkOrigin("/verify-email") + "/auth/callback",
    },
  });
  if (error?.status === 429) stop("/verify-email", "rate");
  stop("/verify-email", "requested");
}
export async function recover(f: FormData) {
  const client = await publicClient("/forgot-password");
  const email = emailSchema.safeParse(value(f, "email"));
  if (!email.success) stop("/forgot-password", "input");
  const { error } = await client.auth.resetPasswordForEmail(email.data, {
    redirectTo: linkOrigin("/forgot-password") + "/reset-password",
  });
  if (error?.status === 429) stop("/forgot-password", "rate");
  stop("/forgot-password", "requested");
}
export async function verifyEmail(f: FormData) {
  const client = await publicClient("/verify-email");
  const { error } = await client.auth.verifyOtp({
    type: "signup",
    token_hash: value(f, "token"),
  });
  if (error) stop("/verify-email", "token");
  redirect("/account/continue");
}
export async function resetPassword(f: FormData) {
  const password = passwordSchema.safeParse(value(f, "password"));
  if (!password.success || password.data !== value(f, "confirm"))
    stop("/reset-password", "input");
  const client = await publicClient("/reset-password");
  const { error } = await client.auth.verifyOtp({
    type: "recovery",
    token_hash: value(f, "token"),
  });
  if (error) stop("/forgot-password", "token");
  const result = await client.auth.updateUser({ password: password.data });
  if (result.error) stop("/forgot-password", "failed");
  const signedOut = await client.auth.signOut({ scope: "global" });
  if (signedOut.error) stop("/security", "revoke");
  stop("/login", "changed");
}
export type IdentityState = {
  attempt?: number;
  errors?: FieldErrors<keyof IdentityValues>;
  values?: IdentityValues;
  notice?: "failed";
};
export async function completeIdentity(
  previous: IdentityState,
  f: FormData,
): Promise<IdentityState> {
  const attempt = (previous.attempt ?? 0) + 1;
  const { client } = await actor();
  const values = identityValues(f);
  const info = identitySchema.safeParse(values);
  if (!info.success)
    return {
      attempt,
      values,
      errors: firstErrors<keyof IdentityValues>(info.error),
    };
  const { name, country, mobile, dateOfBirth } = info.data;
  const { error } = await client.rpc("aura_complete_identity", {
    p_name: name,
    p_country: country,
    p_mobile: mobile,
    p_date_of_birth: dateOfBirth,
  });
  if (error) return { attempt, values, notice: "failed" };
  redirect("/account/continue");
}
export async function resume() {
  const { client, state } = await eligible();
  const ctx = await consumeContext();
  if (ctx?.kind === "campaign") redirect("/campaign/" + ctx.value);
  if (ctx?.kind === "invite") {
    const { data, error } = await client.rpc("aura_attribute_referral", {
      p_code: ctx.value,
    });
    if (error || !data) stop("/workspaces", "invite");
  }
  redirect(
    state.last_workspace
      ? "/workspaces/" + state.last_workspace
      : "/workspaces",
  );
}
export async function createWorkspace(f: FormData) {
  const { client, state } = await eligible();
  const kind = value(f, "kind");
  if ((kind === "brand" || kind === "agency") && !state.strong)
    redirect("/mfa");
  const args = z
    .object({
      p_kind: z.enum(["creator", "brand", "agency"]),
      p_request: z.uuid(),
      p_name: z.string().trim().min(1).max(100),
      p_business: z
        .enum(["company", "startup", "individual", "small_business"])
        .nullable(),
    })
    .safeParse({
      p_kind: kind,
      p_request: value(f, "request"),
      p_name: value(f, "name"),
      p_business: kind === "brand" ? value(f, "business") : null,
    });
  if (!args.success) stop("/workspaces", "input");
  const { data, error } = await client.rpc("aura_create_workspace", args.data);
  if (error || !data) stop("/workspaces", "failed");
  redirect("/workspaces/" + data);
}
export async function chooseWorkspace(f: FormData) {
  const { client } = await eligible();
  const id = value(f, "workspace");
  if (!z.uuid().safeParse(id).success) stop("/workspaces", "restricted");
  const { error } = await client.rpc("aura_select_workspace", {
    p_workspace: id,
    p_begin: f.get("begin") === "yes",
  });
  if (error) stop("/workspaces", "restricted");
  redirect("/workspaces/" + id);
}
export async function acceptInvitation(f: FormData) {
  const { client } = await eligible();
  const token = value(f, "token");
  if (!/^[A-Za-z0-9_-]{32,128}$/.test(token)) stop("/workspaces", "invite");
  const { data, error } = await client.rpc("aura_accept_invitation", {
    p_token: token,
  });
  if (error || !data) stop("/workspaces", "invite");
  redirect("/workspaces/" + data);
}
export async function logout(f: FormData) {
  const client = await publicClient("/login");
  const global = f.get("scope") === "global";
  if (global) await eligible();
  const { error } = await client.auth.signOut({
    scope: global ? "global" : "local",
  });
  if (error) stop("/login", "revoke");
  redirect("/login");
}
export async function challenge(f: FormData) {
  const { client } = await actor();
  const code = value(f, "code");
  if (!/^\d{6}$/.test(code)) stop("/mfa", "input");
  const { error } = await client.auth.mfa.challengeAndVerify({
    factorId: value(f, "factor"),
    code,
  });
  if (error) stop("/mfa", "challenge");
  redirect("/account/continue");
}
export async function enroll() {
  const { client, state } = await actor();
  if (!state.profile) redirect("/identity");
  const { data: list, error: failed } = await client.auth.mfa.listFactors();
  if (failed || !list) stop("/mfa", "failed");
  if (list.totp.length && !state.strong) stop("/mfa", "challenge");
  for (const old of list.all.filter(
    (f) => f.status === "unverified" && f.factor_type === "totp",
  ))
    await client.auth.mfa.unenroll({ factorId: old.id });
  const { data, error } = await client.auth.mfa.enroll({
    factorType: "totp",
    friendlyName: "AURA " + new Date().toISOString(),
  });
  if (error || !data) stop("/mfa", "failed");
  return { id: data.id, secret: data.totp.secret };
}
export async function removeFactor(f: FormData) {
  const { client, state } = await eligible();
  const claims = await client.auth.getClaims();
  if (!state.strong || !isRecentMfa(claims.data?.claims.amr))
    stop("/mfa", "recent");
  const { data } = await client.auth.mfa.listFactors();
  if (!data || !data.totp.some((x) => x.id === value(f, "factor")))
    stop("/mfa", "failed");
  const { data: mandatory, error } = await client.rpc("aura_privileged_mfa");
  if (error || (mandatory && data.totp.length < 2)) stop("/mfa", "required");
  if ((await client.auth.mfa.unenroll({ factorId: value(f, "factor") })).error)
    stop("/mfa", "failed");
  redirect("/security");
}
export async function changePassword(f: FormData) {
  const { client } = await eligible();
  const pass = passwordSchema.safeParse(value(f, "password"));
  if (
    !pass.success ||
    pass.data !== value(f, "confirm") ||
    !value(f, "current")
  )
    stop("/security", "input");
  const { error } = await client.auth.updateUser({
    password: pass.data,
    current_password: value(f, "current"),
  });
  if (error) stop("/security", "failed");
  if ((await client.auth.signOut({ scope: "global" })).error)
    stop("/security", "revoke");
  stop("/login", "changed");
}
export async function phone(f: FormData) {
  const { client, user } = await eligible();
  if (process.env.AURA_SMS_ENABLED !== "true") stop("/security", "sms");
  const number = value(f, "phone");
  if (!/^\+[1-9]\d{6,14}$/.test(number)) stop("/security", "input");
  const code = value(f, "code");
  const claims = await client.auth.getClaims();
  const recent =
    Array.isArray(claims.data?.claims.amr) &&
    claims.data.claims.amr.some(
      (a) =>
        typeof a === "object" &&
        a.timestamp >= Date.now() / 1000 - 300 &&
        a.timestamp <= Date.now() / 1000 &&
        ["password", "oauth", "totp"].includes(a.method),
    );
  if (!code && !recent) stop("/security", "reauth");
  const { error } = code
    ? await client.auth.verifyOtp({
        type: "phone_change",
        phone: number,
        token: code,
      })
    : await client.auth.updateUser({
        phone: number,
        current_password: value(f, "current"),
      });
  if (error || !user) stop("/security", "failed");
  stop("/security", code ? "updated" : "requested");
}
