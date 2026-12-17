import { it, expect } from "vitest";
import { destinations, optional, type Account } from "@/features/care/model";
const account = {
  spaces: [
    { id: "c", kind: "creator", owner: true },
    { id: "a", kind: "agency", owner: false },
    { id: "b", kind: "brand", owner: true },
  ],
} as Account;
it("offers organization closure only for owned organization spaces", () =>
  expect(destinations(account, "close").map((x) => x.id)).toEqual(["b"]));
it("keeps personal requests separate from tenant support", () => {
  expect(destinations(account, "delete")).toEqual([]);
  expect(destinations(account, "technical")).toHaveLength(3);
});
it("keeps permission choices separate from legal acknowledgments", () =>
  expect(optional).toEqual(["creator_ai", "brand_ai", "marketing"]));
