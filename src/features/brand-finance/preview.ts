import {
  commandSchema,
  budgetTotals,
  paid,
  units,
  decimal,
  type Finance,
  type Command,
} from "./model";
// Imported only by the development preview route.
export function previewCommand(input: Finance, command: Command): Finance {
  const c = commandSchema.parse(command),
    f = structuredClone(input),
    id = crypto.randomUUID();
  const getBudget = (id: string) => {
    const b = f.budgets.find((b) => b.id === id);
    if (!b) throw Error("Budget unavailable.");
    return b;
  };
  if (c.type === "budget") {
    if (c.parent) {
      const p = getBudget(c.parent);
      if (p.currency !== c.currency || p.start > c.start || p.end < c.end)
        throw Error("Match the parent currency and period.");
    }
    f.budgets.push({ ...c, id, status: "Draft" });
  }
  if (c.type === "approve") getBudget(c.id).status = "Approved";
  if (c.type === "revise") getBudget(c.id).amount = c.amount;
  if (c.type === "transfer") {
    const a = getBudget(c.from),
      b = getBudget(c.to);
    if (
      a.currency !== b.currency ||
      a.parent !== b.parent ||
      a.status !== "Approved" ||
      b.status !== "Approved"
    )
      throw Error("Choose approved budgets with the same parent and currency.");
    if (budgetTotals(f, a.id).available < units(c.amount))
      throw Error("Insufficient available budget.");
    a.amount = decimal(units(a.amount) - units(c.amount));
    b.amount = decimal(units(b.amount) + units(c.amount));
  }
  if (c.type === "obligation") {
    if (getBudget(c.budget).status !== "Approved")
      throw Error("Approve this budget first.");
    f.obligations.push({ ...c, id, source: "External" });
  }
  if (c.type === "payment") {
    if (c.date > new Date().toISOString().slice(0, 10))
      throw Error("Use the actual payment date.");
    if (
      f.payments.some(
        (p) =>
          !p.reversed &&
          p.reference.toLowerCase() === c.reference.toLowerCase(),
      )
    )
      throw Error("Payment reference already recorded.");
    const currencies = c.allocations.map((a) => {
      const o = f.obligations.find((o) => o.id === a.obligation);
      if (!o) throw Error("Obligation unavailable.");
      return getBudget(o.budget).currency;
    });
    if (new Set(currencies).size !== 1) throw Error("Use a single currency.");
    f.payments.push({
      ...c,
      id,
      currency: currencies[0],
      amount: decimal(c.allocations.reduce((s, a) => s + units(a.amount), 0n)),
      reversed: false,
    });
  }
  if (c.type === "reverse") {
    const p = f.payments.find((p) => p.id === c.id);
    if (!p || p.reversed) throw Error("Payment unavailable.");
    p.reversed = true;
    p.reason = c.reason;
  }
  if (c.type === "adjust") {
    const o = f.obligations.find((o) => o.id === c.id);
    if (!o) throw Error("Obligation unavailable.");
    o.amount = c.amount;
    o.basis = c.reason;
  }
  if (c.type === "invoice") {
    if (
      f.invoices.some(
        (i) =>
          i.number.toLowerCase() === c.number.toLowerCase() &&
          i.supplier.toLowerCase() === c.supplier.toLowerCase(),
      )
    )
      throw Error("Invoice already recorded.");
    f.invoices.push({ ...c, id, status: "Pending" });
  }
  if (c.type === "invoiceReview") {
    const i = f.invoices.find((i) => i.id === c.id);
    if (!i) throw Error("Invoice unavailable.");
    i.status = c.status;
    i.reason = c.reason;
  }
  if (c.type === "benefit") f.benefits.push({ ...c, id });
  if (c.type === "settings")
    f.settings = { fyStart: c.fyStart, alert: c.alert };
  for (const b of f.budgets.filter((b) => b.status === "Approved"))
    if (budgetTotals(f, b.id).available < 0n)
      throw Error("This would exceed the available budget.");
  for (const o of f.obligations)
    if (paid(f, o.id) > units(o.amount))
      throw Error("Payment exceeds the obligation.");
  f.revision++;
  f.events.unshift({
    id,
    action: c.type,
    reason: c.reason,
    actor: "Preview owner",
    at: new Date().toISOString(),
  });
  return f;
}
