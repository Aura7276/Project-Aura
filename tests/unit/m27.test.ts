import { it, expect } from "vitest";
import { change, remaining, total, amount } from "@/features/billing/model";
it("keeps amounts in paise until display and includes tax and discount", () => {
  const price = {
    cadence: "monthly" as const,
    amount: 10000,
    tax: 1800,
    discount: 1200,
    renewal: 11800,
  };
  expect(total(price)).toBe(10600);
  expect(amount(10625)).toBe("₹106.25");
});
it("never reports negative available credits after a limit change", () => {
  expect(remaining(53, 50)).toBe(0);
  expect(remaining(2, 10)).toBe(8);
});
it("rejects arbitrary plan IDs, billing commands and injected prices", () => {
  const request = {
    workspace: "27000000-0000-4000-8000-000000000001",
    plan: "brand_growth",
    action: "interest",
    cycle: "annual",
  };
  expect(change.parse({ ...request, amount: 1 })).toEqual(request);
  for (const patch of [
    { plan: "custom" },
    { action: "paid" },
    { cycle: "weekly" },
  ])
    expect(change.safeParse({ ...request, ...patch }).success).toBe(false);
});
