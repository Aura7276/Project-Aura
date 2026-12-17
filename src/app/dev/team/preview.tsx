"use client";
import { useState } from "react";
import { TeamSpace } from "@/features/team/space";
import type { Team, Seat } from "@/features/team/model";
const catalog: Team["catalog"] = [
  {
    code: "member",
    resources: ["Workspace"],
    actions: ["membership"],
    version: 1,
  },
  {
    code: "marketing",
    resources: ["Campaign", "Content"],
    actions: ["view", "comment"],
    version: 1,
  },
  {
    code: "content",
    resources: ["Content"],
    actions: ["view", "comment"],
    version: 1,
  },
  {
    code: "reviewer",
    resources: ["Content", "Campaign"],
    actions: ["view", "comment", "review"],
    version: 1,
  },
  {
    code: "finance",
    resources: ["Budget"],
    actions: ["view", "comment"],
    version: 1,
  },
  {
    code: "viewer",
    resources: ["Campaign", "Content"],
    actions: ["view"],
    version: 1,
  },
];
const resources = [
  { resource: "1", kind: "Campaign", title: "Monsoon stories", version: 3 },
  { resource: "2", kind: "Content", title: "A slower morning", version: 1 },
  { resource: "3", kind: "Budget", title: "Studio production", version: 1 },
  { resource: "0", kind: "Workspace", title: "Sora Studio", version: 1 },
];
function fixture(
  id: string,
  name: string,
  department: string,
  role: string,
  resource: number,
  state: string,
): Seat {
  return {
    id,
    name,
    department,
    role,
    ...resources[resource],
    member: state === "active" ? id : null,
    state,
    email: name.toLowerCase().replace(" ", ".") + "@example.test",
    inviter: "2",
    deadline: "2027-01-01",
    expires: null,
    revision: 1,
    mine: false,
    canReview: true,
    summary: null,
  };
}
const initial: Team = {
  id: "studio",
  name: "Sora Studio",
  me: "1",
  kind: "brand",
  manager: true,
  owner: true,
  recent: true,
  strong: true,
  catalog,
  resources,
  members: [
    { name: "Ira Shah", id: "1", role: "owner" },
    { name: "Rohan Mehta", id: "2", role: "admin" },
    { name: "Leena Paul", id: "3", role: "member", caps: ["view"] },
  ],
  seats: [
    fixture("4", "Anaya Kapoor", "Creative", "content", 1, "active"),
    fixture("5", "Nikhil Rao", "Partnerships", "marketing", 0, "active"),
    fixture("6", "Veda Roy", "Operations", "finance", 2, "active"),
    fixture("7", "Neel Kumar", "Creative", "reviewer", 1, "review"),
    fixture("8", "Aisha Khan", "Partnerships", "viewer", 0, "invited"),
  ],
  requests: [],
  history: [
    {
      id: 1,
      action: "invite",
      subject: "aisha@example.test",
      name: "Rohan Mehta",
      reason: null,
      at: "2026-12-14",
      details: { role: "viewer" },
    },
  ],
};
export function Preview() {
  const [t, set] = useState(initial);
  return (
    <TeamSpace
      team={t}
      simulate={(op, d) => {
        const next = structuredClone(t),
          s = next.seats.find((i) => i.id === d.id),
          member = next.members.find((i) => i.id === d.id);
        if (op === "invite") {
          const r = resources.findIndex((i) => i.resource === d.id);
          next.seats.unshift({
            ...fixture(
              crypto.randomUUID(),
              d.email!,
              d.department ?? "",
              d.role!,
              r,
              d.review ? "review" : "invited",
            ),
            email: d.email!,
            expires: d.expires ?? null,
            inviter: t.me,
            canReview: false,
            deadline: new Date(Date.now() + 604800000).toISOString(),
          });
        }
        if (s) {
          if (op === "resend")
            s.deadline = new Date(Date.now() + 604800000).toISOString();
          s.state =
            (
              {
                approveInvite: "invited",
                rejectInvite: "revoked",
                cancel: "revoked",
                revoke: "revoked",
                suspend: "suspended",
                resume: "active",
              } as Record<string, string>
            )[op] ?? s.state;
        }
        if (member) {
          if (op === "remove")
            next.members = next.members.filter((i) => i !== member);
          if (op === "finance") member.caps = d.caps;
          if (op === "demote" || op === "promote")
            member.role = op === "promote" ? "admin" : "member";
          if (op === "transfer")
            next.requests.push({
              id: crypto.randomUUID(),
              kind: "transfer",
              name: "Ira Shah",
              recipient: member.id,
              author: "1",
              title: member.name,
              version: 1,
              body: null,
            });
        }
        if (op === "withdraw")
          next.requests = next.requests.filter((i) => i.id !== d.id);
        next.history.unshift({
          id: next.history.length + 1,
          action: op,
          subject: member?.name ?? s?.name ?? d.email ?? null,
          name: "Ira Shah",
          at: new Date().toISOString(),
          details: { role: d.role, caps: d.caps },
          reason: d.reason ?? null,
        });
        set(next);
      }}
    />
  );
}
