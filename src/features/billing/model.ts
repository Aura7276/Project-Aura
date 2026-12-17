import { z } from "zod";
export type Kind = "creator" | "brand" | "agency";
export type Cycle = "monthly" | "annual";
export type Price = {
  cadence: Cycle;
  amount: number;
  discount: number;
  tax: number;
  renewal: number;
};
export type Plan = {
  code: string;
  label: string;
  free: boolean;
  trial: number | null;
  prices: Price[];
};
export type Billing = {
  id: string;
  name: string;
  kind: Kind;
  owner: boolean;
  plan: string;
  state: "free" | "trial" | "active" | "grace" | "ending";
  ends: string | null;
  plans: Plan[];
  interest: { plan: string; cadence: Cycle } | null;
  usage: { key: string; used: number; limit: number | null }[];
  reset: string;
  activity: { at: string; action: string; plan: string }[];
  statements: {
    at: string;
    kind: string;
    reference: string;
    amount: number;
    currency: string;
    plan: string;
  }[];
};
export const change = z.object({
  workspace: z.uuid(),
  action: z.enum(["interest", "clear", "trial", "end_trial"]),
  plan: z
    .string()
    .regex(
      /^(creator_pro|brand_(growth|pro|enterprise)|agency_(pro|enterprise))$/,
    ),
  cycle: z.enum(["monthly", "annual"]),
});
export type Change = z.infer<typeof change>;
export const metrics: Record<string, string> = {
  seats: "Active team members",
  accounts: "Social accounts",
  campaigns: "Live campaigns",
  clients: "Active clients",
  requests: "AI requests",
  credits: "AI credits",
};
export const benefits: Record<string, string[]> = {
  creator_free: [
    "10 social accounts",
    "Core analytics and planning",
    "Campaigns, media kit and earnings",
  ],
  creator_pro: [
    "Deeper performance insights",
    "More AI coaching",
    "Custom media kits",
  ],
  brand_free: [
    "Business verification",
    "Creator discovery",
    "Campaigns and budget tracking",
  ],
  brand_growth: [
    "More active campaigns",
    "Expanded outreach",
    "More AI planning",
  ],
  brand_pro: [
    "Advanced Creator filters",
    "Team approvals",
    "Performance reports",
  ],
  brand_enterprise: [
    "Custom allowances",
    "Enterprise governance",
    "Annual agreements",
  ],
  agency_basic: ["Agency verification", "Client access", "Team assignments"],
  agency_pro: [
    "More active clients",
    "Cross-client reporting",
    "Branded presentations",
  ],
  agency_enterprise: [
    "Custom team capacity",
    "Contracted allowances",
    "Annual agreements",
  ],
};
export function amount(value: number, currency = "INR") {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency,
    minimumFractionDigits: value % 100 ? 2 : 0,
  }).format(value / 100);
}
export function total(price: Price) {
  return price.amount + price.tax - price.discount;
}
export function date(iso: string) {
  return new Date(iso).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  });
}
export function remaining(used: number, cap: number) {
  return Math.max(0, cap - used);
}
