import { it, expect } from "vitest";
import { findPeople, input } from "@/features/team/model";
it("searches assignments by role, person, department and work", () => {
  const editor = {
    id: "2",
    name: "Test editor",
    role: "content",
    department: "Production",
    title: "Summer film",
  };
  const people = [editor, { id: "1", name: "Test owner", role: "owner" }];
  for (const term of ["Production", "Film", "Test editor", "Content editor"])
    expect(findPeople(people, term, "content")).toEqual([editor]);
  expect(findPeople(people, "Production", "owner")).toHaveLength(0);
});
it("rejects malformed invitations, non-catalogue capabilities and oversized reasons", () => {
  const id = "26000000-0000-4000-8000-000000000001";
  expect(input.safeParse({ id, email: "invalid" }).success).toBe(false);
  expect(input.safeParse({ id, caps: ["admin"] }).success).toBe(false);
  expect(input.safeParse({ id, reason: "a".repeat(401) }).success).toBe(false);
  expect(input.parse({ id, actor: id, owner: true })).toEqual({ id });
});
