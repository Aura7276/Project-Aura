import { it, expect } from "vitest";
import { exportActivity } from "@/features/control/model";
it("exports daily aggregates without arbitrary fields or formulas", () => {
  const row = {
    day: "2026-12-15",
    audits: 5,
    applications: 8,
    email: "private",
  };
  expect(exportActivity([row, { ...row, day: "=1+1" }])).toBe(
    "Date (IST),Reel audits,Applications\r\n2026-12-15,5,8",
  );
});
