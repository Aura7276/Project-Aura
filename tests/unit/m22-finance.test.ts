import { describe, it, expect } from "vitest";
import {
  emptyFinance,
  overview,
  budgetTotals,
  paid,
  csv,
  commandSchema,
  periodDates,
} from "../../src/features/brand-finance/model";
import { financeFixture } from "../../src/features/brand-finance/fixtures";
import { previewCommand } from "../../src/features/brand-finance/preview";
describe("M22 exact finance calculations", () => {
  it("uses the configured financial year across calendar years", () => {
    expect(periodDates("Financial year", 4, new Date(2027, 1, 15))).toEqual([
      "2026-04-01",
      "2027-03-31",
    ]);
    expect(periodDates("Quarter", 4, new Date(2026, 10, 1))).toEqual([
      "2026-10-01",
      "2026-12-31",
    ]);
  });
  it("rejects transferring unavailable parent funds", () =>
    expect(() =>
      previewCommand(financeFixture, {
        type: "transfer",
        from: financeFixture.budgets[0].id,
        to: financeFixture.budgets[1].id,
        amount: "1",
        reason: "Test",
      }),
    ).toThrow("same parent"));
  it("does not count child allocations twice", () => {
    const t = overview(financeFixture, "INR");
    expect(t.budget).toBe(480000000000n);
    expect(t.spent).toBe(30000000000n);
    expect(t.committed).toBe(165000000000n);
    expect(t.available).toBe(285000000000n);
  });
  it("reserves parent capacity for approved child budgets", () => {
    const t = budgetTotals(financeFixture, financeFixture.budgets[0].id);
    expect(t.allocated).toBe(120000000000n);
    expect(t.available).toBe(225000000000n);
  });
  it("keeps currencies separate", () =>
    expect(overview(financeFixture, "USD").budget).toBe(0n));
  it("never counts reversed payments as spent", () => {
    const f = previewCommand(financeFixture, {
      type: "reverse",
      id: financeFixture.payments[0].id,
      reason: "Correction",
    });
    expect(paid(f, f.obligations[0].id)).toBe(0n);
    expect(overview(f, "INR").available).toBe(
      overview(financeFixture, "INR").available,
    );
  });
  it("rejects repeated allocations exceeding the same obligation", () =>
    expect(() =>
      previewCommand(financeFixture, {
        type: "payment",
        title: "External payment",
        reference: "unique",
        date: "2026-11-01",
        reason: "External settlement",
        allocations: [
          { obligation: financeFixture.obligations[0].id, amount: "20000" },
          { obligation: financeFixture.obligations[0].id, amount: "20000" },
        ],
      }),
    ).toThrow("Payment exceeds"));
  it("rejects underfunded budget revisions", () =>
    expect(() =>
      previewCommand(financeFixture, {
        type: "revise",
        id: financeFixture.budgets[0].id,
        amount: "1",
        reason: "Revision",
      }),
    ).toThrow("exceed"));
  it("keeps invoice entries out of outstanding calculations", () => {
    const f = structuredClone(financeFixture);
    f.invoices = [];
    expect(overview(f, "INR")).toEqual(overview(financeFixture, "INR"));
  });
  it("escapes formula-leading text in CSV", () => {
    const f = structuredClone(financeFixture);
    f.obligations[0].title = "=1+1";
    expect(csv(f, "INR")).toContain('"\'=1+1"');
  });
  it("validates money precision and required agreement basis", () =>
    expect(
      commandSchema.safeParse({
        type: "obligation",
        budget: financeFixture.budgets[0].id,
        title: "Item",
        party: "Supplier",
        amount: "1.0000001",
        due: "2026-12-01",
        category: "UGC",
        basis: "",
        reason: "record",
      }).success,
    ).toBe(false));
  it("starts with genuinely empty balances", () =>
    expect(overview(emptyFinance, "INR")).toEqual({
      budget: 0n,
      spent: 0n,
      committed: 0n,
      available: 0n,
    }));
});
