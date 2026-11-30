"use client";
import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { categories, commandSchema, type Command, type Finance } from "./model";
export type Editor = { type: Command["type"]; id?: string };
export function FinanceForm({
  editor,
  finance,
  close,
  run,
}: {
  editor: Editor;
  finance: Finance;
  close: () => void;
  run: (c: Command) => Promise<string | undefined>;
}) {
  const [error, setError] = useState(""),
    [busy, setBusy] = useState(false);
  const [allocationRows, setAllocationRows] = useState([0]);
  const type = editor.type;
  const titles: Record<Command["type"], string> = {
    budget: "Plan a budget",
    approve: "Approve budget",
    revise: "Revise budget",
    transfer: "Reallocate budget",
    obligation: "Record external obligation",
    payment: "Record external payment",
    reverse: "Reverse payment",
    adjust: "Adjust external obligation",
    invoice: "Record invoice",
    invoiceReview: "Review invoice",
    benefit: "Add a register entry",
    settings: "Finance preferences",
  };
  const input = (name: string, label: string, kind = "text", value = "") => (
    <label>
      {label}
      <input
        name={name}
        type={kind}
        defaultValue={value}
        required
        list={name === "category" ? "finance-categories" : undefined}
        maxLength={kind === "text" ? 180 : undefined}
        step={kind === "number" ? "0.000001" : undefined}
      />
    </label>
  );
  const select = (
    name: string,
    label: string,
    options: { id: string; title: string }[],
    optional = false,
  ) => (
    <label>
      {label}
      <select
        name={name}
        required={!optional}
        defaultValue={
          name === "fyStart" ? String(finance.settings.fyStart) : undefined
        }
      >
        {optional && <option value="">Standalone budget</option>}
        {options.map((o) => (
          <option key={o.id} value={o.id}>
            {o.title}
          </option>
        ))}
      </select>
    </label>
  );
  const options = (values: readonly string[]) =>
    values.map((v) => ({ id: v, title: v }));
  return (
    <Dialog
      open
      onOpenChange={(v) => {
        if (!v && !busy) close();
      }}
    >
      <DialogContent className="bf-dialog">
        <DialogTitle>{titles[type]}</DialogTitle>
        <DialogDescription>
          {type === "obligation"
            ? "Record an existing external agreement. AURA collaboration payments stay in their shared workspace."
            : type === "payment"
              ? "Record a completed external payment. This does not transfer funds or confirm a Creator receipt."
              : "Changes stay private to authorized Brand finance users."}
        </DialogDescription>
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            if (busy) return;
            setError("");
            const d = Object.fromEntries(new FormData(e.currentTarget));
            let raw: unknown = {
              ...d,
              type,
              ...(editor.id ? { id: editor.id } : {}),
            };
            if (type === "payment")
              raw = {
                ...d,
                type,
                allocations: allocationRows.map((i) => ({
                  obligation: d["obligation" + i],
                  amount: d["amount" + i],
                })),
              };
            if (type === "obligation") raw = { ...d, type, reason: d.basis };
            if (type === "settings")
              raw = {
                ...d,
                type,
                fyStart: Number(d.fyStart),
                alert: Number(d.alert),
              };
            const parsed = commandSchema.safeParse(raw);
            if (!parsed.success) {
              setError(parsed.error.issues[0].message);
              return;
            }
            setBusy(true);
            try {
              const message = await run(parsed.data);
              if (message) setError(message);
              else close();
            } catch {
              setError("Connection interrupted. Your entries are still here.");
            } finally {
              setBusy(false);
            }
          }}
        >
          <div className="bf-fields">
            <datalist id="finance-categories">
              {categories.map((c) => (
                <option key={c} value={c} />
              ))}
            </datalist>
            {type === "transfer" && (
              <>
                {select(
                  "from",
                  "From budget",
                  finance.budgets.filter((b) => b.status === "Approved"),
                )}
                {select(
                  "to",
                  "To budget",
                  finance.budgets.filter((b) => b.status === "Approved"),
                )}
                {input("amount", "Amount to reallocate", "number")}
              </>
            )}
            {type === "budget" && (
              <>
                {input("title", "Budget name")}
                {input("category", "Category", "text", "Creator marketing")}
                {input("amount", "Budget amount", "number")}
                {input("currency", "Currency code", "text", "INR")}
                {input("start", "Starts", "date")}
                {input("end", "Ends", "date")}
                {select(
                  "parent",
                  "Allocate from",
                  finance.budgets.filter((b) => b.status === "Approved"),
                  true,
                )}
              </>
            )}
            {type === "revise" &&
              input(
                "amount",
                "New total budget",
                "number",
                finance.budgets.find((b) => b.id === editor.id)?.amount,
              )}
            {type === "obligation" && (
              <>
                {input("title", "Description")}
                {input("party", "Counterparty")}
                {select(
                  "budget",
                  "Approved budget",
                  finance.budgets.filter((b) => b.status === "Approved"),
                )}
                {input("category", "Category", "text", "Creator marketing")}
                {input("amount", "Agreed amount", "number")}
                {input("due", "Due date", "date")}
                <label className="bf-wide">
                  Agreement reference and basis
                  <textarea name="basis" required maxLength={2000} />
                </label>
              </>
            )}
            {type === "payment" && (
              <>
                {input("title", "Payment description")}
                <div className="bf-wide bf-allocation-list">
                  {allocationRows.map((i, index) => (
                    <div key={i} className="bf-fields">
                      {select(
                        "obligation" + i,
                        "Obligation " + (index + 1),
                        finance.obligations,
                      )}
                      {input(
                        "amount" + i,
                        "Allocated amount " + (index + 1),
                        "number",
                      )}
                      {allocationRows.length > 1 && (
                        <button
                          type="button"
                          onClick={() =>
                            setAllocationRows((rows) =>
                              rows.filter((n) => n !== i),
                            )
                          }
                        >
                          Remove allocation {index + 1}
                        </button>
                      )}
                    </div>
                  ))}
                  <button
                    type="button"
                    disabled={allocationRows.length >= 50}
                    onClick={() =>
                      setAllocationRows((rows) => [
                        ...rows,
                        Math.max(...rows) + 1,
                      ])
                    }
                  >
                    Add allocation
                  </button>
                </div>
                {input("date", "Payment date", "date")}
                {input("reference", "Redacted payment reference")}
              </>
            )}
            {type === "adjust" &&
              input(
                "amount",
                "Revised agreed total",
                "number",
                finance.obligations.find((o) => o.id === editor.id)?.amount,
              )}
            {type === "invoice" && (
              <>
                {select(
                  "obligation",
                  "Related obligation",
                  finance.obligations,
                )}
                {input("number", "Invoice reference")}
                {input("supplier", "Supplier")}
                {input("date", "Invoice date", "date")}
                <label className="bf-wide">
                  Tax details, as supplied
                  <textarea
                    name="tax"
                    maxLength={2000}
                    placeholder="Optional GST, TDS or international tax information"
                  />
                </label>
              </>
            )}
            {type === "invoiceReview" &&
              select(
                "status",
                "Decision",
                options(["Approved", "Correction requested", "Rejected"]),
              )}
            {type === "benefit" && (
              <>
                {input("title", "Description")}
                {input("party", "Counterparty")}
                {select(
                  "kind",
                  "Register",
                  options(["Barter", "Reimbursement", "Affiliate"]),
                )}
                {select(
                  "status",
                  "Status",
                  options([
                    "Expected",
                    "Received",
                    "Returned",
                    "Pending",
                    "Approved",
                    "Rejected",
                  ]),
                )}
                {input("value", "Recorded value", "number", "0")}
                {input("currency", "Currency code", "text", "INR")}
                {input("date", "Record date", "date")}
              </>
            )}
            {type === "settings" && (
              <>
                {select(
                  "fyStart",
                  "Financial year starts",
                  Array.from({ length: 12 }, (_, i) => ({
                    id: String(i + 1),
                    title: new Date(2026, i, 1).toLocaleDateString("en", {
                      month: "long",
                    }),
                  })),
                )}
                {input(
                  "alert",
                  "Utilization alert (%)",
                  "number",
                  String(finance.settings.alert),
                )}
              </>
            )}
            {type !== "obligation" && (
              <label className="bf-wide">
                Reason or supporting reference
                <textarea name="reason" required maxLength={2000} />
              </label>
            )}
          </div>
          {error && (
            <p role="alert" className="bf-error">
              {error}
            </p>
          )}
          <footer>
            <button type="button" onClick={close} disabled={busy}>
              Cancel
            </button>
            <button className="bf-primary" disabled={busy}>
              {busy ? "Saving…" : "Save record"}
            </button>
          </footer>
        </form>
      </DialogContent>
    </Dialog>
  );
}
