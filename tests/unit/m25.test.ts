import { it, expect } from "vitest";
import {
  filterFeed,
  preferences,
  operation,
  type Notice,
} from "@/features/notifications/model";
const entry: Notice = {
  category: "Growth",
  title: "Plan today",
  seen: false,
  saved: true,
  thread: null,
  id: "1",
  stamp: "2026-12-15T10:00:00Z",
  priority: "normal",
};
it("intersects view, category and search without changing receipts", () => {
  const list = [
    entry,
    { ...entry, id: "2", seen: true, priority: "high" as const },
  ];
  expect(filterFeed(list, "Unread", "Growth", " PLAN ")).toEqual([entry]);
  expect(filterFeed(list, "Priority", "", "")).toEqual([list[1]]);
  expect(filterFeed(list, "Saved", "Security", "")).toHaveLength(0);
});
it("supports overnight quiet hours and protects essential categories", () => {
  const p = {
    zone: "Asia/Kolkata",
    cadence: "daily",
    start: "22:00",
    end: "06:00",
    disabled: ["Growth"],
  };
  expect(preferences.safeParse(p).success).toBe(true);
  for (const patch of [
    { end: "" },
    { start: "25:00" },
    { end: p.start },
    { disabled: ["Security"] },
    { disabled: ["Payments"] },
  ]) {
    expect(preferences.safeParse({ ...p, ...patch }).success).toBe(false);
  }
});
it("rejects empty or oversized mutations and strips client-supplied links", () => {
  expect(operation.safeParse({ action: "read", ids: [] }).success).toBe(false);
  expect(
    operation.safeParse({ action: "read", ids: Array(501).fill("a") }).success,
  ).toBe(false);
  expect(
    operation.parse({
      action: "open",
      ids: ["a"],
      destination: "//example.com",
    }),
  ).toEqual({ action: "open", ids: ["a"] });
});
