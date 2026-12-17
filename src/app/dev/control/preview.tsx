"use client";
import { useRef } from "react";
import { ControlCentre } from "@/features/control/centre";
import {
  flags,
  type Snapshot,
  type Note,
  type Input,
} from "@/features/control/model";
const at = "2026-12-15T08:00:00Z";
const initial: Snapshot = {
  pilot: {
    enabled: true,
    niche: null,
    active_application_cap: null,
    active_outreach_cap: null,
    choices: [
      { code: "fashion", label: "Fashion" },
      { code: "food", label: "Food" },
    ],
  },
  environment: "development",
  areas: [
    "overview",
    "directory",
    "verification",
    "moderation",
    "campaigns",
    "support",
    "finance",
    "product",
    "operations",
    "approval",
    "security",
    "audit",
  ],
  name: "Preview operator",
  roles: ["Demo roles"],
  recent: true,
  metrics: [
    "Workspaces",
    "Activated creators",
    "Live campaigns",
    "Applications",
    "People",
    "Suspended spaces",
    "First audits",
    "Repeat auditors",
  ].map((label, i) => ({
    label,
    total: [2841, 1960, 84, 1326, 3205, 5, 874, 529][i],
  })),
  series: Array.from({ length: 30 }, (_, i) => ({
    day: new Date(Date.UTC(2026, 10, 16 + i)).toISOString().slice(0, 10),
    audits: Math.round(34 + 1.8 * i + Math.cos(i * 2) * 13 + Math.sin(i) * 16),
    applications: Math.round(10 + i + Math.cos(i * 1.3) * 10),
  })),
  queue: [
    {
      area: "verification",
      href: "social",
      label: "Social ownership",
      total: 12,
    },
    { area: "verification", href: "brand", label: "Brand identity", total: 3 },
    {
      area: "verification",
      href: "agency",
      label: "Agency evidence",
      total: 1,
    },
    { area: "moderation", href: "market", label: "Marketplace", total: 2 },
  ],
  finance: [
    { label: "Subscriptions · active", total: 34 },
    { label: "Provider events · paid", total: 128 },
  ],
  jobs: [
    { label: "Social sync · completed", total: 584 },
    { label: "Social sync · failed", total: 2 },
  ],
  usage: [
    { label: "Creator usage", total: 812 },
    { label: "Brand usage", total: 286 },
    { label: "Brand errors", total: 2 },
    { label: "Credits spent", total: 982 },
  ],
  tickets: ["support", "operations", "moderation"].map((area, i) => ({
    area,
    id: String(i),
    status: "open",
    priority: i === 1 ? "urgent" : "high",
    version: 1,
    mine: false,
    title: [
      "Creator sign-in assistance",
      "Delayed social sync",
      "Campaign terms flagged",
    ][i],
    created_at: at,
    updated_at: at,
  })),
  proposals: [
    {
      id: "r1",
      kind: "switch",
      target: "brand_ai",
      previous: "true",
      desired: "false",
      status: "pending",
      mine: false,
      name: "Demo reviewer",
      reason: "Investigate provider latency",
      created_at: at,
    },
  ],
  switches: Object.keys(flags).map((code) => ({ code, enabled: true })),
  services: [{ service: "Social sync", state: "degraded", observed_at: at }],
  access: [
    {
      name: "Demo reviewer",
      role: "product",
      expires_at: null,
      revoked_at: null,
    },
  ],
  audit: [
    {
      id: 1,
      name: "Demo reviewer",
      action: "propose switch",
      target: "brand_ai",
      outcome: "submitted",
      at,
    },
  ],
};
export default function Preview() {
  const notes = useRef<Record<string, Note[]>>({});
  function simulate(action: string, d: Input, current: Snapshot) {
    const data = structuredClone(current);
    if (action === "search")
      return {
        results: [
          {
            id: "sample",
            name: "Demo " + d.area,
            kind: d.area,
            status: "open",
          },
        ].filter((r) => r.name.toLowerCase().includes(d.query.toLowerCase())),
      };
    if (action === "case") return { notes: notes.current[d.id] ?? [] };
    if (action === "propose")
      data.proposals.unshift({
        kind: d.kind,
        target: d.target,
        desired: d.value,
        previous:
          data.switches.find((s) => s.code === d.target)?.enabled.toString() ??
          "current",
        id: crypto.randomUUID(),
        reason: d.reason,
        name: data.name,
        mine: true,
        status: "pending",
        created_at: at,
      });
    if (["approve", "decline", "cancel"].includes(action)) {
      const p = data.proposals.find((x) => x.id === d.id)!;
      p.status =
        action === "approve"
          ? "approved"
          : action === "decline"
            ? "declined"
            : "cancelled";
      if (action === "approve" && p.kind === "switch")
        data.switches.find((s) => s.code === p.target)!.enabled =
          p.desired === "true";
    }
    if (action === "create") {
      d.id = crypto.randomUUID();
      data.tickets.unshift({
        id: d.id,
        title: d.title,
        priority: d.priority,
        status: "open",
        area: d.area,
        mine: false,
        version: 1,
        updated_at: at,
        created_at: at,
      });
    }
    if (["create", "claim", "resolve", "escalate", "note"].includes(action)) {
      const t = data.tickets.find((t) => t.id === d.id)!;
      if (action === "claim") {
        t.mine = true;
        t.status = "assigned";
      }
      if (action === "resolve") t.status = "resolved";
      if (action === "escalate") {
        t.status = "escalated";
        t.priority = "urgent";
        t.mine = false;
      }
      notes.current[t.id] = [
        { name: data.name, body: d.reason, at },
        ...(notes.current[t.id] ?? []),
      ];
    }
    data.audit.unshift({
      id: data.audit.length + 1,
      name: data.name,
      action,
      target: d.id || d.target || "control",
      outcome: "preview",
      at,
    });
    return data;
  }
  return <ControlCentre initial={initial} simulate={simulate} />;
}
