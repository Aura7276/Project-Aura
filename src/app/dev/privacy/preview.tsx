"use client";
import { useRef, useState } from "react";
import { Centre } from "@/features/care/centre";
import { Desk } from "@/features/care/desk";
import type {
  Input,
  Thread,
  Account,
  Queue,
  Entry,
} from "@/features/care/model";
const at = "2026-12-16T09:00:00Z";
const initial: Account = {
  name: "Demo account",
  spaces: [
    {
      id: "c",
      name: "Creator studio",
      kind: "creator",
      owner: true,
      open: true,
    },
    { id: "b", name: "Example Brand", kind: "brand", owner: true, open: true },
  ],
  choices: [
    {
      purpose: "brand_ai",
      enabled: false,
      body: "Send your prompt and selected Brand context when you ask the assistant for help.",
    },
    {
      purpose: "creator_ai",
      enabled: true,
      body: "Use your brief, recent conversation and enabled personalization to generate a draft.",
    },
    {
      purpose: "marketing",
      enabled: false,
      body: "Receive occasional product news by email. Security and service messages stay on.",
    },
  ].map((x) => ({ ...x, version: "1", effective: at })),
  history: [{ purpose: "creator_ai", version: "1", enabled: true, at }],
  grants: [
    {
      op: "disconnect",
      workspace: "c",
      label: "Instagram",
      detail: "@preview",
      id: "ig",
    },
    {
      op: "kit",
      workspace: "c",
      label: "Media kit",
      detail: "Example link",
      id: "kit",
    },
    {
      op: "memory",
      workspace: "c",
      label: "Creator memory",
      detail: "On",
      id: "memory",
    },
  ],
  tickets: [
    {
      id: "example",
      title: "Review my connected accounts",
      category: "social",
      status: "waiting",
      revision: 1,
      created: at,
      updated: at,
      area: "support",
      priority: "normal",
      rating: null,
      due: null,
      workspace: null,
      messages: [
        { at, staff: false, body: "Where can I stop social sync?" },
        {
          at,
          staff: true,
          body: "Open Sharing & access and choose Disconnect on your social account.",
        },
      ],
    },
  ],
};
export default function Preview() {
  const [staff, toggle] = useState(false);
  const account = useRef(initial);
  const records = useRef<Entry[]>([]);
  function simulate(op: string, d: Input, current: Account) {
    const r = structuredClone(current);
    if (op === "export")
      return {
        download: { illustrative: true, name: r.name, history: r.history },
      };
    if (op === "choice") {
      const c = r.choices.find((c) => c.purpose === d.purpose)!;
      c.enabled = d.enabled === "true";
      r.history.unshift({ ...c, at });
    } else if (op === "create")
      r.tickets.unshift({
        category: d.category,
        title: d.title,
        revision: 1,
        id: crypto.randomUUID(),
        area: "support",
        due: null,
        priority: "normal",
        rating: null,
        status: "open",
        created: at,
        updated: at,
        workspace: r.spaces.find((s) => s.id === d.workspace)?.name ?? null,
        messages: [{ at, staff: false, body: d.body }],
      });
    else if (["reply", "escalate", "rate"].includes(op)) {
      const t = r.tickets.find((t) => t.id === d.id)!;
      if (op === "rate") t.rating = Number(d.rating);
      else {
        if (!d.body?.trim()) throw Error();
        t.messages.push({ at, staff: false, body: d.body });
        t.status = op === "escalate" ? "escalated" : "assigned";
      }
    } else r.grants = r.grants.filter((g) => g.id !== d.id);
    account.current = r;
    return r;
  }
  function handle(op: string, d: Input): Queue | { thread: Thread } {
    const r = structuredClone(account.current);
    const t = r.tickets.find((t) => t.id === d.id);
    if (op === "claim" && t) return { thread: t };
    if (t) {
      if (op === "schedule") t.due = d.due;
      else if (op === "route") {
        t.area = d.area;
        t.status = "escalated";
      } else {
        t.status = op === "resolve" ? "resolved" : "waiting";
        t.messages.push({ staff: true, body: d.body, at });
      }
      account.current = r;
    }
    if (op === "record") {
      if (["closed", "evidenced"].includes(d.state) && !d.evidence?.trim())
        throw Error();
      records.current.unshift({
        id: d.id || crypto.randomUUID(),
        revision: Number(d.revision || 0) + 1,
        title: d.title,
        kind: d.kind,
        state: d.state,
        responsible: d.responsible,
        classification: d.classification,
        body: d.body,
        review: d.review,
        evidence: d.evidence,
        at,
      });
    }
    return {
      areas: ["support", "governance"],
      queue: r.tickets.filter((t) => t.status !== "resolved"),
      records: [...records.current],
    };
  }
  const [snapshot, set] = useState(initial);
  return (
    <>
      <div className="flex items-center justify-center gap-4 bg-[#e6edda] p-3 text-sm text-[#203c30]">
        <span>Illustrative preview</span>
        <button
          className="cursor-pointer underline"
          onClick={() => {
            set(account.current);
            toggle(!staff);
          }}
        >
          {staff ? "Customer view" : "Staff view"}
        </button>
      </div>
      {staff ? (
        <Desk simulate={handle} />
      ) : (
        <Centre initial={snapshot} simulate={simulate} />
      )}
    </>
  );
}
