"use client";
import { TrustCentre } from "@/features/trust/centre";
import { Desk } from "@/features/trust/desk";
import type { Trust, Input, Item } from "@/features/trust/model";
import { useState } from "react";
const at = "2026-12-16T08:00:00Z";
const org = { id: "studio", name: "Demo Studio", kind: "brand" };
const initial: Trust = {
  id: "preview",
  name: "Creator workspace",
  kind: "creator",
  owner: true,
  policy: "M29-v1",
  restricted: false,
  checks: [
    {
      label: "Email",
      status: "verified",
      detail: "Your sign-in address",
      available: false,
    },
    {
      label: "Instagram · @preview",
      status: "verified",
      detail: "Account ownership only",
      available: false,
    },
    {
      label: "Identity",
      status: "not requested",
      detail: "Private identity check",
      available: true,
    },
    {
      label: "Professional",
      status: "pending",
      detail: "Professional credentials",
      available: false,
    },
  ],
  contacts: [org],
  blocked: [],
  eligible: [{ id: "demo", name: "Example collaboration" }],
  feedback: [],
  cases: [
    {
      id: "example",
      category: "verification",
      kind: "professional",
      state: "information required",
      decision: null,
      notice: "Which project should we review?",
      updated_at: at,
      mine: true,
      next: "reply",
    },
    {
      id: "example-2",
      kind: "content",
      category: "rights",
      state: "decided",
      decision: "warn",
      next: "appeal",
      mine: false,
      notice: "Check permission for the audio track.",
      updated_at: at,
    },
  ],
};
function simulate(op: string, d: Input, current: Trust) {
  const r = structuredClone(current);
  if (op === "block") r.blocked = [org];
  if (op === "unblock") r.blocked = [];
  if (op === "report" || op === "request") {
    r.cases.unshift({
      id: crypto.randomUUID(),
      category: d.category ?? "verification",
      kind: d.kind,
      state: "pending",
      decision: null,
      notice: null,
      updated_at: at,
      mine: true,
      next: null,
    });
    if (op === "request")
      r.checks.find((c) => c.label.toLowerCase() === d.kind)!.status =
        "pending";
  }
  if (op === "appeal" || op === "reply") {
    const c = r.cases.find((x) => x.id === d.id)!;
    c.next = null;
    c.state = op === "appeal" ? "appealed" : "pending";
  }
  if (op === "feedback") {
    r.eligible = [];
    r.feedback = [
      { id: "demo", name: "Example collaboration", mine: true, body: d.body },
    ];
  }
  return r;
}
const sample: Item = {
  id: "sample-case",
  category: "fees",
  kind: "commercial",
  revision: 1,
  state: "pending",
};
export default function Preview() {
  const [staff, toggle] = useState(false);
  const [queue, setQueue] = useState([sample]);
  return (
    <>
      <div className="flex items-center justify-center gap-4 bg-[#e6edda] p-3 text-sm text-[#203c30]">
        <span>Illustrative preview</span>
        <button
          className="cursor-pointer underline"
          onClick={() => toggle(!staff)}
        >
          {staff ? "Creator view" : "Reviewer view"}
        </button>
      </div>
      <div hidden={staff}>
        <TrustCentre initial={initial} simulate={simulate} />
      </div>
      {staff && (
        <Desk
          initial={queue}
          area="moderation"
          simulate={(op) => {
            if (op === "open")
              return {
                detail: {
                  ...sample,
                  details:
                    "A deposit was requested before a brief could be shared.",
                  state: "investigating",
                  notice: null,
                  decision: null,
                  reference: "Example brief",
                  appeal: null,
                  history: [],
                  issuer: null,
                  target: "Example workspace",
                  feedback: null,
                  policy: "M29-v1",
                },
              };
            if (op === "read") return { queue };
            setQueue([]);
            return { queue: [] };
          }}
        />
      )}
    </>
  );
}
