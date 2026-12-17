"use client";
import { useState } from "react";
import { BillingSpace } from "@/features/billing/space";
import {
  benefits,
  type Billing,
  type Kind,
  type Change,
} from "@/features/billing/model";
function fixture(kind: Kind): Billing {
  const plans = Object.keys(benefits)
    .filter((code) => code.startsWith(kind + "_"))
    .map((code, i) => ({
      code,
      free: i === 0,
      trial: i === 1 ? 7 : null,
      prices: [],
      label: code
        .split("_")
        .map((s) => s[0].toUpperCase() + s.slice(1))
        .join(" "),
    }));
  const clock = new Date();
  return {
    id: kind,
    kind,
    name: {
      creator: "Ira Shah",
      brand: "Sora Studio",
      agency: "The Sunday Office",
    }[kind],
    owner: true,
    plans,
    plan: plans[0].code,
    state: "free",
    ends: null,
    interest: null,
    reset: new Date(
      Date.UTC(clock.getUTCFullYear(), clock.getUTCMonth() + 1, 1),
    ).toISOString(),
    activity: [],
    statements: [],
    usage: [
      { key: "seats", used: kind === "creator" ? 2 : 6, limit: null },
      kind === "creator"
        ? { key: "accounts", used: 4, limit: 10 }
        : kind === "agency"
          ? { key: "clients", used: 7, limit: null }
          : { key: "campaigns", used: 3, limit: null },
      { key: "credits", used: 36, limit: 100 },
    ],
  };
}
function simulate(b: Billing, op: Change): Billing {
  if (op.action === "clear" || op.action === "interest")
    return {
      ...b,
      interest:
        op.action === "clear" ? null : { plan: op.plan, cadence: op.cycle },
    };
  const trial = op.action === "trial";
  return {
    ...b,
    state: trial ? "trial" : "free",
    ends: trial ? new Date(Date.now() + 7 * 86400000).toISOString() : null,
    plan: trial ? op.plan : b.plans[0].code,
    plans: b.plans.map((p) => ({ ...p, trial: null })),
    activity: [
      { at: new Date().toISOString(), action: op.action, plan: op.plan },
      ...b.activity,
    ],
  };
}
export function Preview() {
  const [kind, choose] = useState<Kind>("creator");
  return (
    <BillingSpace
      key={kind}
      initial={fixture(kind)}
      onPreview={simulate}
      preview={
        <div className="bp-preview">
          <small>Development preview · Illustrative data and trials</small>
          <select
            aria-label="Preview workspace"
            value={kind}
            onChange={(e) => choose(e.target.value as Kind)}
          >
            <option value="creator">Creator</option>
            <option value="brand">Brand</option>
            <option value="agency">Agency</option>
          </select>
        </div>
      }
    />
  );
}
