import { expect, it } from "vitest";
import { loginFailure } from "@/features/auth/login-failure";
import {
  identitySchema,
  safeContext,
  isRecentMfa,
} from "@/features/auth/validation";
it("requires adult confirmation and accepts an international profile without a phone", () => {
  const profile = { name: "Fixture", country: "br", mobile: "", adult: "on" };
  expect(identitySchema.parse(profile).country).toBe("BR");
  expect(identitySchema.safeParse({ ...profile, adult: "" }).success).toBe(
    false,
  );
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
