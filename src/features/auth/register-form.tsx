"use client";
import {
  startTransition,
  useActionState,
  useEffect,
  useRef,
  useState,
} from "react";
import Link from "next/link";
import { ArrowLeft, Check, Clapperboard, Store } from "lucide-react";
import { z } from "zod";
import {
  completeIdentity,
  register,
  type FieldErrors,
  type IdentityState,
  type RegisterState,
} from "./actions";
import { Field, IdentityFields } from "./fields";
import {
  accountSchema,
  identitySchema,
  passwordMin,
  roleSchema,
  type RegistrationField,
  type Role,
} from "./validation";
import { Submit } from "./submit";

const labels: Record<string, string> = {
  role: "Your role",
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

type Step = 0 | 1 | 2;
const stepFields: RegistrationField[][] = [
  ["role"],
  ["email", "password", "confirm"],
  ["name", "country", "dateOfBirth", "mobile"],
];
const stepNames = ["Your role", "Account", "About you"];
const roleCopy: Record<
  Role,
  {
    card: string;
    text: string;
    icon: typeof Store;
    accountTitle: string;
    accountLede: string;
    cta: string;
    noun: string;
  }
> = {
  creator: {
    card: "I create content",
    text: "Grow your audience and land brand partnerships.",
    icon: Clapperboard,
    accountTitle: "Set up your creator account",
    accountLede: "Start with the email you’ll sign in with.",
    cta: "Continue as a creator",
    noun: "Creator",
  },
  brand: {
    card: "I represent a brand",
    text: "Find creators and run campaigns with them.",
    icon: Store,
    accountTitle: "Set up your brand account",
    accountLede: "Use your work email so your team can find you later.",
    cta: "Continue as a brand",
    noun: "Brand",
  },
};

// Plain-language strength guide; the server enforces the real rules.
function passwordStrength(password: string) {
  if (!password) return null;
  if (password.length < passwordMin) {
    const left = passwordMin - password.length;
    return {
      level: 0,
      label: `${left} more character${left === 1 ? "" : "s"}`,
    };
  }
  const variety = [/[a-z]/, /[A-Z]/, /\d/, /[^A-Za-z0-9\s]/].filter((r) =>
    r.test(password),
  ).length;
  const words = password.trim().split(/\s+/).length;
  return password.length >= 16 && (variety >= 3 || words >= 3)
    ? { level: 2, label: "Strong password" }
    : { level: 1, label: "Good. Longer is stronger." };
}

function issuesByField(error: z.ZodError) {
  const fields = z.flattenError(error).fieldErrors as Record<
    string,
    string[] | undefined
  >;
  return Object.fromEntries(
    Object.entries(fields).map(([key, list]) => [key, list?.[0]]),
  ) as FieldErrors<RegistrationField>;
}
const stepSchemas = [roleSchema, accountSchema, identitySchema] as const;
function firstStepWith(errors: FieldErrors<RegistrationField> | undefined) {
  const index = stepFields.findIndex((fields) =>
    fields.some((field) => errors?.[field]),
  );
  return index < 0 ? undefined : (index as Step);
}

export function RegisterForm({
  today,
  context,
  initialRole,
  showGoogle,
  google,
}: {
  today: string;
  context: { kind: string; value: string } | null;
  initialRole: Role | null;
  showGoogle: boolean;
  google: (f: FormData) => Promise<void>;
}) {
  const [state, action, pending] = useActionState<RegisterState, FormData>(
    register,
    {},
  );
  // The step the person navigated to, tied to the server response it was
  // chosen after. A newer response moves to the first step with a problem.
  const [view, setView] = useState<{
    attempt: number;
    step: Step;
    errors: FieldErrors<RegistrationField>;
  }>({ attempt: 0, step: initialRole ? 1 : 0, errors: {} });
  const [role, setRole] = useState<Role | null>(initialRole);
  const [strength, setStrength] = useState<ReturnType<
    typeof passwordStrength
  > | null>(null);
  const [email, setEmail] = useState("");
  const formRef = useRef<HTMLFormElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false);

  const fresh = view.attempt !== (state.attempt ?? 0);
  const step: Step = fresh
    ? (firstStepWith(state.errors) ?? view.step)
    : view.step;
  const errors = fresh ? (state.errors ?? {}) : view.errors;
  const notice = fresh ? state.notice : undefined;
  const stepErrors = Object.fromEntries(
    stepFields[step].map((field) => [field, errors[field]]),
  );

  useEffect(() => {
    // Move focus to the new step's heading, but not on first load.
    if (moved.current) headingRef.current?.focus();
    moved.current = true;
  }, [step]);

  const go = (next: Step, nextErrors: FieldErrors<RegistrationField> = {}) =>
    setView({ attempt: state.attempt ?? 0, step: next, errors: nextErrors });

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    const data = new FormData(event.currentTarget);
    const values = Object.fromEntries(data);
    const checked = stepSchemas[step].safeParse(values);
    if (!checked.success) return go(step, issuesByField(checked.error));
    if (step < 2) return go((step + 1) as Step);
    startTransition(() => action(data));
  }

  const copy = role ? roleCopy[role] : null;
  const hidden = context && (
    <>
      <input type="hidden" name="kind" value={context.kind} />
      <input type="hidden" name="value" value={context.value} />
    </>
  );
  const login = "/login" + (context ? "?" + new URLSearchParams(context) : "");
  const title = [
    "How will you use AURA?",
    copy?.accountTitle ?? "Create your account",
    "A little about you",
  ][step];
  const lede = [
    "Choose one to start. You can add the other side later.",
    copy?.accountLede ?? "Start with the email you’ll sign in with.",
    "Used to set up your profile. Your date of birth stays private.",
  ][step];

  return (
    <div className="register-flow" data-step={step}>
      <div className="register-top">
        {step > 0 ? (
          <button
            type="button"
            className="register-back"
            onClick={() => go((step - 1) as Step)}
          >
            <ArrowLeft aria-hidden size={16} />
            Back
          </button>
        ) : (
          <span />
        )}
        <ol className="register-progress" aria-label="Sign-up progress">
          {stepNames.map((name, index) => (
            <li
              key={name}
              data-state={
                index < step ? "done" : index === step ? "current" : "next"
              }
              aria-current={index === step ? "step" : undefined}
            >
              <span className="sr-only">
                {name}
                {index < step ? " (done)" : ""}
              </span>
            </li>
          ))}
        </ol>
      </div>
      <p className="register-count">
        Step {step + 1} of 3 · {stepNames[step]}
      </p>
      <h1 ref={headingRef} tabIndex={-1}>
        {title}
      </h1>
      <p className="identity-lede">{lede}</p>
      <ErrorSummary errors={stepErrors} notice={notice} idPrefix="register" />

      {step === 1 && showGoogle && (
        <>
          <form className="oauth-form" action={google}>
            {hidden}
            <Submit pendingLabel="Opening Google…">Continue with Google</Submit>
          </form>
          <div className="email-divider">
            <span>or use email</span>
          </div>
        </>
      )}

      <form
        ref={formRef}
        onSubmit={onSubmit}
        noValidate
        className="register-form"
      >
        {hidden}
        <div className="register-step" hidden={step !== 0}>
          <fieldset
            className="role-options"
            aria-describedby={errors.role ? "register-role-error" : undefined}
          >
            <legend className="sr-only">How will you use AURA?</legend>
            {(Object.keys(roleCopy) as Role[]).map((key) => {
              const option = roleCopy[key];
              const Icon = option.icon;
              return (
                <label
                  key={key}
                  className="role-card"
                  htmlFor={
                    key === "creator" ? "register-role" : "register-role-" + key
                  }
                >
                  <input
                    id={
                      key === "creator"
                        ? "register-role"
                        : "register-role-" + key
                    }
                    type="radio"
                    name="role"
                    value={key}
                    checked={role === key}
                    onChange={() => {
                      setRole(key);
                      if (errors.role) go(0);
                    }}
                  />
                  <span className="role-icon" aria-hidden>
                    <Icon size={22} />
                  </span>
                  <span className="role-body">
                    <span className="role-title">{option.card}</span>
                    <span className="role-text">{option.text}</span>
                  </span>
                  <span className="role-check" aria-hidden>
                    <Check size={14} strokeWidth={3} />
                  </span>
                </label>
              );
            })}
          </fieldset>
          {errors.role && (
            <p id="register-role-error" className="field-error">
              {errors.role}
            </p>
          )}
        </div>

        <div className="register-step" hidden={step !== 1}>
          <Field
            id="register-email"
            name="email"
            type="email"
            inputMode="email"
            label={role === "brand" ? "Work email" : "Email address"}
            hint="We’ll send a link here to confirm it’s you."
            error={errors.email}
            onChange={(event) => setEmail(event.target.value)}
          />
          <Field
            id="register-password"
            name="password"
            type="password"
            label="Password"
            hint={`At least ${passwordMin} characters. A short phrase you’ll remember works well.`}
            error={errors.password}
            describedBy="register-strength"
            onChange={(event) =>
              setStrength(passwordStrength(event.target.value))
            }
          />
          <div
            id="register-strength"
            className="strength"
            data-level={strength?.level ?? "none"}
            aria-live="polite"
          >
            <span className="strength-bars" aria-hidden>
              <i />
              <i />
              <i />
            </span>
            <span className="strength-label">{strength?.label ?? ""}</span>
          </div>
          <Field
            id="register-confirm"
            name="confirm"
            type="password"
            label="Confirm password"
            error={errors.confirm}
          />
        </div>

        <div className="register-step" hidden={step !== 2}>
          {copy && (
            <div className="register-recap">
              <span className="role-chip">
                <copy.icon aria-hidden size={14} />
                {copy.noun}
              </span>
              <span className="register-recap-email">{email}</span>
              <button
                type="button"
                className="register-change"
                onClick={() => go(0)}
              >
                Change
              </button>
            </div>
          )}
          <IdentityFields idPrefix="register" today={today} errors={errors} />
        </div>

        <button type="submit" disabled={pending} aria-busy={pending}>
          {pending
            ? "Creating your account…"
            : step === 0
              ? (copy?.cta ?? "Continue")
              : step === 1
                ? "Continue"
                : "Create account"}
        </button>
      </form>
      <p className="account-switch">
        Already have an account? <Link href={login}>Log in</Link>
      </p>
    </div>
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
