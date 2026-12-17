import { it, expect } from "vitest";
import { reviewChoices } from "@/features/trust/model";
const pending = {
  kind: "identity",
  state: "investigating",
  target: null,
  issuer: null,
};
it("does not offer verification without an issuer", () => {
  expect(reviewChoices(pending).map((x) => x[0])).toEqual(["reject"]);
  expect(
    reviewChoices({ ...pending, issuer: "Test" }).map((x) => x[0]),
  ).toContain("verify");
});
it("keeps unlinked allegations separate from targeted enforcement", () => {
  expect(
    reviewChoices({ ...pending, kind: "commercial" }).map((x) => x[0]),
  ).toEqual(["dismiss"]);
  expect(
    reviewChoices({ ...pending, kind: "review", target: "Workspace" }).map(
      (x) => x[0],
    ),
  ).toContain("hide");
});
it("keeps appeals independent of the initial action", () => {
  expect(
    reviewChoices({ ...pending, state: "appealed" }).map((x) => x[0]),
  ).toEqual(["affirm", "reverse"]);
});
