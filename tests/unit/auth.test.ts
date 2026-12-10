import { expect, it } from "vitest";
import { loginFailure } from "@/features/auth/login-failure";
import {
  accountSchema,
  callbackOrigin,
  isRole,
  roleSchema,
  identitySchema,
  registrationSchema,
  safeContext,
  isRecentMfa,
  validDateOfBirth,
} from "@/features/auth/validation";
import { countries, countryCodes } from "@/config/countries";
it("requires a date of birth and accepts an international profile without a phone", () => {
  const profile = {
    name: "Fixture",
    country: "br",
    mobile: "",
    dateOfBirth: "2000-05-17",
  };
  expect(identitySchema.parse(profile).country).toBe("BR");
  expect(
    identitySchema.safeParse({ ...profile, dateOfBirth: "" }).success,
  ).toBe(false);
  expect(
    identitySchema.safeParse({
      ...profile,
      adult: "on",
      dateOfBirth: undefined,
    }).success,
  ).toBe(false);
});
it("accepts any real past date of birth with no minimum age", () => {
  const today = "2026-12-06";
  for (const ok of [
    "2000-05-17",
    "2008-12-07",
    "2026-12-06",
    "2008-02-29",
    "1906-12-06",
  ])
    expect(validDateOfBirth(ok, today)).toBe(true);
  for (const bad of [
    "2026-12-07",
    "2001-02-30",
    "1906-12-05",
    "17/05/2000",
    "",
    "2000-5-17",
  ])
    expect(validDateOfBirth(bad, today)).toBe(false);
});
it("bounds return context to internal identifiers", () => {
  expect(safeContext("campaign", "/login")).toBeNull();
  expect(safeContext("invite", "sample")).toEqual({
    kind: "invite",
    value: "sample",
  });
});
it("requires a recent authenticator verification", () => {
  expect(isRecentMfa([{ method: "totp", timestamp: 100 }], 400000)).toBe(true);
  expect(isRecentMfa([{ method: "totp", timestamp: 100 }], 401000)).toBe(false);
});
it("distinguishes rejected credentials, unverified email and service failures", () => {
  expect(loginFailure({ code: "invalid_credentials", status: 400 })).toBe(
    "credentials",
  );
  expect(loginFailure({ code: "email_not_confirmed", status: 400 })).toBe(
    "unverified",
  );
  expect(loginFailure({ status: 503 })).toBe("auth_unavailable");
  expect(loginFailure({ status: 0 })).toBe("auth_unavailable");
  expect(loginFailure({ status: 429 })).toBe("rate");
});
it("lists each country once with India available", () => {
  expect(countryCodes.size).toBe(countries.length);
  expect(new Set(countries.map(([, name]) => name)).size).toBe(
    countries.length,
  );
  expect(countryCodes.has("IN")).toBe(true);
  for (const retired of ["UK", "YU", "SU", "ZZ", "EU"])
    expect(countryCodes.has(retired)).toBe(false);
});
it("rejects country codes that are not real countries", () => {
  const profile = { name: "A", country: "IN", dateOfBirth: "2000-01-01" };
  expect(identitySchema.safeParse(profile).success).toBe(true);
  for (const country of ["", "ZZ", "XX", "IND"])
    expect(identitySchema.safeParse({ ...profile, country }).success).toBe(
      false,
    );
});
it("normalises a spaced mobile number and explains a missing country code", () => {
  const profile = { name: "A", country: "IN", dateOfBirth: "2000-01-01" };
  expect(
    identitySchema.parse({ ...profile, mobile: "+91 98765-43210" }).mobile,
  ).toBe("+919876543210");
  const missing = identitySchema.safeParse({
    ...profile,
    mobile: "98765 43210",
  });
  expect(missing.error?.issues[0].message).toMatch(/country code/);
});
it("reports every sign-up problem against its own field", () => {
  const result = registrationSchema.safeParse({
    email: "not-an-email",
    password: "short",
    confirm: "other",
    name: "",
    country: "IN",
    dateOfBirth: "2999-01-01",
    mobile: "",
  });
  const paths = result.error?.issues.map((issue) => issue.path[0]);
  expect(paths).toEqual(
    expect.arrayContaining([
      "role",
      "email",
      "password",
      "name",
      "dateOfBirth",
    ]),
  );
  expect(
    registrationSchema.safeParse({
      role: "creator",
      email: " person@example.com ",
      password: "a long enough phrase",
      confirm: "a long enough phrase",
      name: "Person",
      country: "in",
      dateOfBirth: "2010-03-04",
    }).data,
  ).toMatchObject({ email: "person@example.com", country: "IN", mobile: "" });
  expect(
    registrationSchema.safeParse({
      role: "brand",
      email: "person@example.com",
      password: "a long enough phrase",
      confirm: "a different phrase",
      name: "Person",
      country: "IN",
      dateOfBirth: "2010-03-04",
    }).error?.issues[0],
  ).toMatchObject({ path: ["confirm"], message: "Passwords don’t match." });
});
it("derives the link origin safely instead of crashing", () => {
  const env = (vars: Record<string, string | undefined>) =>
    vars as unknown as NodeJS.ProcessEnv;
  expect(callbackOrigin(env({ AURA_SITE_URL: "https://aura.example/" }))).toBe(
    "https://aura.example",
  );
  expect(
    callbackOrigin(env({ VERCEL_PROJECT_PRODUCTION_URL: "aura.vercel.app" })),
  ).toBe("https://aura.vercel.app");
  expect(
    callbackOrigin(
      env({
        AURA_SITE_URL: "https://aura.example",
        VERCEL_PROJECT_PRODUCTION_URL: "other.vercel.app",
      }),
    ),
  ).toBe("https://aura.example");
  expect(callbackOrigin(env({ NODE_ENV: "development" }))).toBe(
    "http://127.0.0.1:3101",
  );
  for (const bad of [
    {},
    { AURA_SITE_URL: "not a url" },
    { AURA_SITE_URL: "http://aura.example" },
    { AURA_SITE_URL: "https://aura.example/path" },
  ])
    expect(callbackOrigin(env(bad))).toBeNull();
});
it("checks each sign-up step with the same rules as the server", () => {
  expect(isRole("creator")).toBe(true);
  expect(isRole("admin")).toBe(false);
  expect(roleSchema.safeParse({}).error?.issues[0].message).toBe(
    "Choose one of the two options.",
  );
  expect(roleSchema.safeParse({ role: "brand" }).success).toBe(true);
  const account = accountSchema.safeParse({
    email: "person@example.com",
    password: "a long enough phrase",
    confirm: "not the same phrase",
  });
  expect(account.error?.issues[0]).toMatchObject({
    path: ["confirm"],
    message: "Passwords don’t match.",
  });
});
