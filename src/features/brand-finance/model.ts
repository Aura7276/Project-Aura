import { z } from "zod";
import { amountSchema, units, money, decimal } from "@/features/earnings/model";
export { units, money, decimal };
export const categories = [
  "Creator marketing",
  "UGC",
  "Advertising",
  "Content production",
  "Agency fees",
  "Events",
  "Affiliate",
  "Other",
] as const;
const text = z.string().trim().min(1).max(180),
  note = z.string().trim().min(1).max(2000),
  date = z.iso.date();
const amount = amountSchema.refine(
  (v) => units(v) > 0n,
  "Enter a positive amount.",
);
const optionalId = z.union([z.uuid(), z.literal("")]);
export const commandSchema = z.discriminatedUnion("type", [
  z
    .object({
      type: z.literal("budget"),
      title: text,
      category: text,
      amount,
      currency: z.string().regex(/^[A-Z]{3}$/),
      start: date,
      end: date,
      parent: optionalId,
      reason: note,
    })
    .refine((v) => v.end >= v.start, "End date must follow start date."),
  z.object({ type: z.literal("approve"), id: z.uuid(), reason: note }),
  z.object({ type: z.literal("revise"), id: z.uuid(), amount, reason: note }),
  z
    .object({
      type: z.literal("transfer"),
      from: z.uuid(),
      to: z.uuid(),
      amount,
      reason: note,
    })
    .refine((v) => v.from !== v.to, "Choose different budgets."),
  z.object({
    type: z.literal("obligation"),
    budget: z.uuid(),
    title: text,
    party: text,
    amount,
    due: date,
    category: text,
    basis: note,
    reason: note,
  }),
  z.object({
    type: z.literal("payment"),
    title: text,
    date,
    reference: text,
    allocations: z
      .array(z.object({ obligation: z.uuid(), amount }))
      .min(1)
      .max(50),
    reason: note,
  }),
  z.object({ type: z.literal("reverse"), id: z.uuid(), reason: note }),
  z.object({
    type: z.literal("adjust"),
    id: z.uuid(),
    amount: amountSchema,
    reason: note,
  }),
  z.object({
    type: z.literal("invoice"),
    obligation: z.uuid(),
    number: text,
    supplier: text,
    date,
    tax: z.string().max(2000),
    reason: note,
  }),
  z.object({
    type: z.literal("invoiceReview"),
    id: z.uuid(),
    status: z.enum(["Approved", "Correction requested", "Rejected"]),
    reason: note,
  }),
  z.object({
    type: z.literal("benefit"),
    title: text,
    party: text,
    value: amountSchema,
    currency: z.string().regex(/^[A-Z]{3}$/),
    kind: z.enum(["Barter", "Reimbursement", "Affiliate"]),
    status: z.enum([
      "Expected",
      "Received",
      "Returned",
      "Pending",
      "Approved",
      "Rejected",
    ]),
    date,
    reason: note,
  }),
  z.object({
    type: z.literal("settings"),
    fyStart: z.number().int().min(1).max(12),
    alert: z.number().int().min(1).max(100),
    reason: note,
  }),
]);
export type Command = z.infer<typeof commandSchema>;
export type Budget = {
  id: string;
  title: string;
  category: string;
  amount: string;
  currency: string;
  start: string;
  end: string;
  parent: string;
  status: "Draft" | "Approved";
  reason: string;
};
export type Obligation = {
  id: string;
  budget: string;
  title: string;
  party: string;
  amount: string;
  due: string;
  category: string;
  basis: string;
  source: "External";
};
export type Payment = {
  id: string;
  title: string;
  date: string;
  reference: string;
  currency: string;
  amount: string;
  allocations: { obligation: string; amount: string }[];
  reversed: boolean;
  reason: string;
};
export type Invoice = {
  id: string;
  obligation: string;
  number: string;
  supplier: string;
  date: string;
  tax: string;
  reason: string;
  status: string;
};
export type Benefit = {
  id: string;
  title: string;
  party: string;
  value: string;
  currency: string;
  kind: string;
  status: string;
  date: string;
  reason: string;
};
export type Finance = {
  revision: number;
  budgets: Budget[];
  obligations: Obligation[];
  payments: Payment[];
  invoices: Invoice[];
  benefits: Benefit[];
  events: {
    id: string;
    action: string;
    reason: string;
    actor: string;
    at: string;
  }[];
  settings: { fyStart: number; alert: number };
};
export const emptyFinance: Finance = {
  revision: 0,
  budgets: [],
  obligations: [],
  payments: [],
  invoices: [],
  benefits: [],
  events: [],
  settings: { fyStart: 4, alert: 80 },
};
export type Execute = (
  command: Command,
  request: string,
  revision: number,
) => Promise<{ finance?: Finance; error?: string }>;
export function paid(f: Finance, id: string) {
  return f.payments
    .filter((p) => !p.reversed)
    .flatMap((p) => p.allocations)
    .filter((a) => a.obligation === id)
    .reduce((n, a) => n + units(a.amount), 0n);
}
export function balance(f: Finance, o: Obligation) {
  return units(o.amount) - paid(f, o.id);
}
export function budgetTotals(f: Finance, id: string) {
  const children = f.budgets.filter(
    (b) => b.parent === id && b.status === "Approved",
  );
  const obligations = f.obligations.filter((o) => o.budget === id);
  const spent = obligations.reduce((n, o) => n + paid(f, o.id), 0n);
  const committed = obligations.reduce((n, o) => n + balance(f, o), 0n);
  const allocated = children.reduce((n, b) => n + units(b.amount), 0n);
  const b = f.budgets.find((b) => b.id === id);
  return {
    spent,
    committed,
    allocated,
    available:
      (b?.status === "Approved" ? units(b.amount) : 0n) -
      spent -
      committed -
      allocated,
  };
}
export function overview(f: Finance, currency: string) {
  const approved = f.budgets.filter(
    (b) => b.currency === currency && b.status === "Approved",
  );
  const budget = approved
    .filter((b) => !b.parent)
    .reduce((n, b) => n + units(b.amount), 0n);
  const obligations = f.obligations.filter((o) =>
    approved.some((b) => b.id === o.budget),
  );
  const spent = obligations.reduce((n, o) => n + paid(f, o.id), 0n);
  const committed = obligations.reduce((n, o) => n + balance(f, o), 0n);
  return { budget, spent, committed, available: budget - spent - committed };
}
export function csv(f: Finance, currency: string, start = "", end = "") {
  const cell = (v: string) =>
    '"' + (/^[=+\-@\t\r]/.test(v) ? "'" : "") + v.replaceAll('"', '""') + '"';
  return [
    [
      "Record",
      "Title",
      "Counterparty",
      "Currency",
      "Agreed",
      "Paid",
      "Outstanding",
      "Due",
    ],
    ...f.obligations
      .filter(
        (o) => f.budgets.find((b) => b.id === o.budget)?.currency === currency,
      )
      .map((o) => [
        "External obligation",
        o.title,
        o.party,
        currency,
        o.amount,
        decimal(paid(f, o.id)),
        decimal(balance(f, o)),
        o.due,
      ]),
    [],
    [
      "External payments",
      "Date",
      "Reference",
      "Currency",
      "Amount",
      "Status",
      "Reason",
    ],
    ...f.payments
      .filter(
        (p) =>
          p.currency === currency &&
          (!start || p.date >= start) &&
          (!end || p.date <= end),
      )
      .map((p) => [
        p.title,
        p.date,
        p.reference,
        p.currency,
        p.amount,
        p.reversed ? "Reversed" : "Brand-reported",
        p.reason,
      ]),
    [],
    ["Budget", "Category", "Currency", "Amount", "Status", "Parent"],
    ...f.budgets
      .filter((b) => b.currency === currency)
      .map((b) => [
        b.title,
        b.category,
        b.currency,
        b.amount,
        b.status,
        b.parent
          ? (f.budgets.find((p) => p.id === b.parent)?.title ?? "")
          : "Standalone",
      ]),
    [],
    ["Invoices", "Supplier", "Date", "Status", "Supplied tax information"],
    ...f.invoices
      .filter(
        (i) =>
          f.obligations.some(
            (o) =>
              o.id === i.obligation &&
              f.budgets.find((b) => b.id === o.budget)?.currency === currency,
          ) &&
          (!start || i.date >= start) &&
          (!end || i.date <= end),
      )
      .map((i) => [i.number, i.supplier, i.date, i.status, i.tax]),
  ]
    .map((row) => row.map(cell).join(","))
    .join("\r\n");
}
export function periodDates(
  period: string,
  fyStart: number,
  today = new Date(),
): [string, string] {
  const year = today.getFullYear(),
    month = today.getMonth();
  const fmt = (d: Date) =>
    [
      d.getFullYear(),
      String(d.getMonth() + 1).padStart(2, "0"),
      String(d.getDate()).padStart(2, "0"),
    ].join("-");
  if (period === "Month")
    return [fmt(new Date(year, month, 1)), fmt(new Date(year, month + 1, 0))];
  if (period === "Quarter")
    return [
      fmt(new Date(year, Math.floor(month / 3) * 3, 1)),
      fmt(new Date(year, Math.floor(month / 3) * 3 + 3, 0)),
    ];
  if (period === "Year")
    return [fmt(new Date(year, 0, 1)), fmt(new Date(year, 11, 31))];
  if (period === "Financial year") {
    const startYear = month < fyStart - 1 ? year - 1 : year;
    return [
      fmt(new Date(startYear, fyStart - 1, 1)),
      fmt(new Date(startYear + 1, fyStart - 1, 0)),
    ];
  }
  return ["", ""];
}
