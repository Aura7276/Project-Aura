"use client";
import { useActionState, useEffect, useRef } from "react";
import Link from "next/link";
import {
  completeIdentity,
  register,
  type IdentityState,
  type RegisterState,
} from "./actions";
import { Field, IdentityFields, PasswordFields } from "./fields";
import { Submit } from "./submit";

const labels: Record<string, string> = {
  email: "Email address",
  password: "Password",
  confirm: "Confirm password",
  name: "Full name",
  country: "Country",
  dateOfBirth: "Date of birth",
  mobile: "Mobile number",
};
// Order of fields on screen, so the summary reads top to bottom.
const order = Object.keys(labels);

const notices: Record<string, string> = {
  rate: "Too many attempts from this connection. Wait a few minutes, then try again.",
  failed:
    "That didn’t go through. Your details are still here, so please try again.",
  unavailable:
    "Account creation isn’t available on this site yet. Please try again later.",
};

// Lists every problem after a failed submit and takes focus, so keyboard and
// screen-reader users land on it. Each item links to its field.
function ErrorSummary({
  errors,
  idPrefix,
  notice,
}: {
  errors: Record<string, string | undefined>;
  idPrefix: string;
  notice?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const problems = order.filter((key) => errors[key]);
  const message = notice && notices[notice];
  const shown = problems.length > 0 || Boolean(message);
  useEffect(() => {
    if (shown) ref.current?.focus();
  }, [errors, message, shown]);
  if (!shown) return null;
  return (
    <div ref={ref} tabIndex={-1} role="alert" className="error-summary">
      {message ? (
        <p>{message}</p>
      ) : (
        <>
          <h2>
            {problems.length === 1
              ? "Fix 1 thing to continue"
              : `Fix ${problems.length} things to continue`}
          </h2>
          <ul>
            {problems.map((key) => (
              <li key={key}>
                <a href={"#" + idPrefix + "-" + key}>
                  {labels[key]}: {errors[key]}
                </a>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}

export function RegisterForm({
  today,
  context,
  showGoogle,
  google,
}: {
  today: string;
  context: { kind: string; value: string } | null;
  showGoogle: boolean;
  google: (f: FormData) => Promise<void>;
}) {
  const [state, action] = useActionState<RegisterState, FormData>(register, {});
  const errors = state.errors ?? {};
  const values = state.values;
  const hidden = context && (
    <>
      <input type="hidden" name="kind" value={context.kind} />
      <input type="hidden" name="value" value={context.value} />
    </>
  );
  const login = "/login" + (context ? "?" + new URLSearchParams(context) : "");
  return (
    <>
      <ErrorSummary errors={errors} notice={state.notice} idPrefix="register" />
      {showGoogle && (
        <>
          <form className="oauth-form" action={google}>
            {hidden}
            <Submit pendingLabel="Opening Google…">Continue with Google</Submit>
          </form>
          <div className="email-divider">
            <span>or sign up with email</span>
          </div>
        </>
      )}
      <form
        key={state.attempt ?? 0}
        action={action}
        noValidate
        className="register-form"
      >
        {hidden}
        <fieldset>
          <legend>Your account</legend>
          <Field
            id="register-email"
            name="email"
            type="email"
            inputMode="email"
            label="Email address"
            hint="We’ll send a link here to confirm it’s you."
            initial={values?.email}
            error={errors.email}
          />
          <PasswordFields idPrefix="register" errors={errors} />
        </fieldset>
        <fieldset>
          <legend>About you</legend>
          <IdentityFields
            idPrefix="register"
            today={today}
            values={values}
            errors={errors}
          />
        </fieldset>
        <Submit pendingLabel="Creating your account…">Create account</Submit>
      </form>
      <p className="account-switch">
        Already have an account? <Link href={login}>Log in</Link>
      </p>
    </>
  );
}

export function IdentityForm({
  today,
  initial,
}: {
  today: string;
  initial: {
    name: string;
    country: string;
    dateOfBirth: string;
    mobile: string;
  };
}) {
  const [state, action] = useActionState<IdentityState, FormData>(
    completeIdentity,
    {},
  );
  const errors = state.errors ?? {};
  return (
    <>
      <ErrorSummary errors={errors} notice={state.notice} idPrefix="identity" />
      <form
        key={state.attempt ?? 0}
        action={action}
        noValidate
        className="register-form"
      >
        <IdentityFields
          today={today}
          values={state.values ?? initial}
          errors={errors}
        />
        <Submit pendingLabel="Saving…">Continue</Submit>
      </form>
    </>
  );
}
