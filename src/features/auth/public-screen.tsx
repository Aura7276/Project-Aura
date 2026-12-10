import { Submit } from "./submit";
import Link from "next/link";
import * as a from "./actions";
import { Field } from "./fields";
import { TokenForm } from "./token";
import { configured } from "@/server/auth/session";
import { isRole, safeContext, todayUtc } from "./validation";
import { RegisterForm } from "./register-form";
import { enabledProviders } from "@/server/auth/providers";
export type Query = Promise<Record<string, string | string[] | undefined>>;
export async function PublicScreen({
  mode,
  query,
}: {
  mode:
    | "login"
    | "register"
    | "verify-email"
    | "forgot-password"
    | "reset-password";
  query: Query;
}) {
  const q = await query;
  const ctx = safeContext(q.kind, q.value);
  const hidden = ctx && (
    <>
      <input type="hidden" name="kind" value={ctx.kind} />
      <input type="hidden" name="value" value={ctx.value} />
    </>
  );
  const signup = mode === "register";
  const providers =
    signup || mode === "login" ? await enabledProviders() : { google: false };
  return (
    <>
      {/* Sign-up titles each of its steps itself. */}
      {!signup && (
        <h1>
          {
            {
              login: "Welcome back",
              "verify-email": "Verify your email",
              "forgot-password": "Recover your account",
              "reset-password": "Set a new password",
            }[mode]
          }
        </h1>
      )}
      {!configured() && (
        <p role="status">
          Sign-in is currently unavailable. Please try again later.
        </p>
      )}
      {q.notice && q.notice !== "provider" && (
        <p role="status">
          {q.notice === "sent"
            ? "Check your inbox. We’ve sent a link to confirm your email address; open it to finish creating your account. It can take a minute to arrive."
            : q.notice === "unavailable"
              ? "Account emails aren’t available on this site yet. Please try again later."
              : q.notice === "requested"
                ? "If your address is eligible, check your inbox."
                : q.notice === "changed"
                  ? "Password updated. Sign in again."
                  : q.notice === "rate"
                    ? "Too many attempts. Please try again later."
                    : q.notice === "session"
                      ? "Sign in to continue."
                      : q.notice === "credentials"
                        ? "The email and password were not accepted. If you haven’t registered yet, create an account first. Otherwise, reset your password."
                        : q.notice === "unverified"
                          ? "Verify your email before signing in. Open the verification email or request a new one below."
                          : q.notice === "auth_unavailable"
                            ? "The sign-in service could not complete your request. Please try again shortly."
                            : q.notice === "restricted"
                              ? "Your account could not open this workspace. Please contact support."
                              : q.notice === "input"
                                ? "Check all required fields. Passwords must match and contain 12–128 characters."
                                : "We couldn’t complete that request. Please try again."}
        </p>
      )}
      {q.notice === "unverified" && (
        <p>
          <Link href="/verify-email">Resend verification email</Link>
        </p>
      )}
      {signup ? (
        <RegisterForm
          today={todayUtc()}
          context={ctx}
          initialRole={
            isRole(q.role)
              ? q.role
              : ctx?.kind === "campaign"
                ? "creator"
                : null
          }
          showGoogle={providers.google}
          google={a.google}
        />
      ) : mode === "login" ? (
        <>
          {providers.google && (
            <>
              <form className="oauth-form" action={a.google}>
                {hidden}
                <Submit>Continue with Google</Submit>
              </form>
              <div className="email-divider">
                <span>or use email</span>
              </div>
            </>
          )}
          <form action={a.login}>
            {hidden}
            <Field name="email" type="email" label="Email address" />
            <Field name="password" type="password" label="Password" />
            <Submit>Log in</Submit>
          </form>
          <Link
            href={
              "/register" +
              (ctx
                ? "?" +
                  new URLSearchParams({ kind: ctx.kind, value: ctx.value })
                : "")
            }
          >
            Create an account
          </Link>{" "}
          · <Link href="/forgot-password">Forgot password?</Link>
        </>
      ) : mode === "reset-password" ? (
        <>
          <TokenForm reset />
          <Link href="/forgot-password">Request another link</Link>
        </>
      ) : (
        <>
          {mode === "verify-email" && <TokenForm />}
          <form action={mode === "verify-email" ? a.resend : a.recover}>
            <Field name="email" type="email" label="Email address" />
            <Submit>
              {mode === "verify-email"
                ? "Resend verification email"
                : "Request recovery email"}
            </Submit>
          </form>
          <Link href="/login">Back to login</Link>
        </>
      )}
    </>
  );
}
