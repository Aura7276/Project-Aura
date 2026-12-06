import { expect, it } from "vitest";
import { loginFailure } from "@/features/auth/login-failure";
import {
  identitySchema,
  safeContext,
  isRecentMfa,
  validDateOfBirth,
} from "@/features/auth/validation";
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
