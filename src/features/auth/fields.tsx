"use client";
import { AlertCircle, Eye, EyeOff } from "lucide-react";
import { useState, useId } from "react";
import { countries } from "@/config/countries";
import { passwordMin } from "./validation";

const autoComplete: Record<string, string> = {
  email: "email",
  current: "current-password",
  password: "new-password",
  confirm: "new-password",
  mobile: "tel",
  name: "name",
  country: "country",
  code: "one-time-code",
  dateOfBirth: "bday",
};

type Described = { id: string; hint?: string; error?: string };
// Hint and error ids for aria-describedby, in reading order.
function describedBy({ id, hint, error }: Described) {
  return (
    [hint && id + "-hint", error && id + "-error"].filter(Boolean).join(" ") ||
    undefined
  );
}
function FieldText({ id, hint, error }: Described) {
  return (
    <>
      {hint && (
        <p id={id + "-hint"} className="field-hint">
          {hint}
        </p>
      )}
      {error && (
        <p id={id + "-error"} className="field-error">
          <AlertCircle aria-hidden size={16} />
          {error}
        </p>
      )}
    </>
  );
}
function FieldLabel({
  id,
  label,
  optional,
}: {
  id: string;
  label: string;
  optional?: boolean;
}) {
  return (
    <label htmlFor={id}>
      {label}
      {optional && <span className="field-optional"> (optional)</span>}
    </label>
  );
}

export function Field({
  name,
  label,
  type = "text",
  optional = false,
  initial = "",
  id: givenId,
  hint,
  error,
  max,
  placeholder,
  inputMode,
  onChange,
  describedBy: extraDescribedBy,
}: {
  name: string;
  label: string;
  type?: string;
  optional?: boolean;
  initial?: string;
  id?: string;
  hint?: string;
  error?: string;
  max?: string;
  placeholder?: string;
  inputMode?: React.HTMLAttributes<HTMLInputElement>["inputMode"];
  onChange?: React.ChangeEventHandler<HTMLInputElement>;
  // Extra element ids that describe this field, such as a live meter.
  describedBy?: string;
}) {
  const [visible, setVisible] = useState(false);
  const generated = useId();
  const id = givenId ?? generated;
  return (
    <div className="account-field" data-invalid={error ? "" : undefined}>
      <FieldLabel id={id} label={label} optional={optional} />
      <div className="account-control">
        <input
          id={id}
          name={name}
          type={visible ? "text" : type}
          defaultValue={initial}
          required={!optional}
          max={max}
          placeholder={placeholder}
          inputMode={inputMode}
          spellCheck={type === "email" ? false : undefined}
          aria-invalid={error ? true : undefined}
          aria-describedby={
            [describedBy({ id, hint, error }), extraDescribedBy]
              .filter(Boolean)
              .join(" ") || undefined
          }
          autoComplete={autoComplete[name]}
          onChange={onChange}
        />
        {type === "password" && (
          <button
            type="button"
            className="reveal"
            aria-controls={id}
            aria-label={(visible ? "Hide " : "Show ") + label.toLowerCase()}
            aria-pressed={visible}
            onClick={() => setVisible(!visible)}
          >
            {visible ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        )}
      </div>
      <FieldText id={id} hint={hint} error={error} />
    </div>
  );
}

// India first (AURA's first market), then every country A–Z.
export function CountryField({
  id: givenId,
  initial = "",
  error,
}: {
  id?: string;
  initial?: string;
  error?: string;
}) {
  const generated = useId();
  const id = givenId ?? generated;
  return (
    <div className="account-field" data-invalid={error ? "" : undefined}>
      <FieldLabel id={id} label="Country" />
      <div className="account-control">
        <select
          id={id}
          name="country"
          defaultValue={initial}
          required
          autoComplete="country"
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy({ id, error })}
        >
          <option value="" disabled>
            Choose your country
          </option>
          <option value="IN">India</option>
          <optgroup label="All countries">
            {countries
              .filter(([code]) => code !== "IN")
              .map(([code, name]) => (
                <option key={code} value={code}>
                  {name}
                </option>
              ))}
          </optgroup>
        </select>
      </div>
      <FieldText id={id} error={error} />
    </div>
  );
}

type IdentityKey = "name" | "country" | "dateOfBirth" | "mobile";
export function IdentityFields({
  values = {},
  errors = {},
  today,
  idPrefix = "identity",
}: {
  values?: Partial<Record<IdentityKey, string>>;
  errors?: Partial<Record<IdentityKey, string>>;
  // Latest selectable date of birth (YYYY-MM-DD), supplied by the server.
  today: string;
  idPrefix?: string;
}) {
  const showMobile = Boolean(values.mobile || errors.mobile);
  return (
    <>
      <Field
        id={idPrefix + "-name"}
        name="name"
        label="Full name"
        initial={values.name}
        error={errors.name}
      />
      <div className="field-row">
        <CountryField
          id={idPrefix + "-country"}
          initial={values.country ?? "IN"}
          error={errors.country}
        />
        <Field
          id={idPrefix + "-dateOfBirth"}
          name="dateOfBirth"
          type="date"
          label="Date of birth"
          hint="Kept private to your account."
          initial={values.dateOfBirth}
          max={today}
          error={errors.dateOfBirth}
        />
      </div>
      <details className="optional-contact" open={showMobile || undefined}>
        <summary>Add a mobile number</summary>
        <Field
          id={idPrefix + "-mobile"}
          name="mobile"
          label="Mobile number"
          type="tel"
          inputMode="tel"
          placeholder="+91 98765 43210"
          hint="Include your country code."
          initial={values.mobile}
          error={errors.mobile}
          optional
        />
      </details>
    </>
  );
}

export function PasswordFields({
  errors = {},
  idPrefix = "password",
}: {
  errors?: { password?: string; confirm?: string };
  idPrefix?: string;
}) {
  return (
    <>
      <Field
        id={idPrefix + "-password"}
        name="password"
        type="password"
        label="Password"
        hint={`At least ${passwordMin} characters. A short phrase you’ll remember works well.`}
        error={errors.password}
      />
      <Field
        id={idPrefix + "-confirm"}
        name="confirm"
        type="password"
        label="Confirm password"
        error={errors.confirm}
      />
    </>
  );
}
