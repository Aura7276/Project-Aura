"use client";
import { useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowDownLeft,
  ArrowUpRight,
  Plus,
  Download,
  RefreshCw,
  ArrowRight,
  Wallet,
  Check,
  Clock,
  Search,
  SlidersHorizontal,
  FileText,
  ShieldCheck,
  ChevronRight,
} from "lucide-react";
import { BrandFrame } from "@/features/brand-dashboard/frame";
import { FinanceForm, type Editor } from "./form";
import {
  overview,
  periodDates,
  units,
  budgetTotals,
  balance,
  paid,
  money,
  csv,
  type Finance,
  type Command,
  type Execute,
} from "./model";
import "./finance.css";
const tabs = [
  "Overview",
  "Budgets",
  "Obligations",
  "Payments",
  "Invoices",
  "Registers",
  "Reports",
  "Activity",
] as const;
type Tab = (typeof tabs)[number];
export function FinanceStudio({
  initial,
  workspace,
  preview = false,
  offline = false,
  execute,
  refresh,
  exportData,
  previewRun,
}: {
  initial: Finance;
  workspace: { id: string; name: string };
  preview?: boolean;
  offline?: boolean;
  execute?: Execute;
  refresh?: () => Promise<{ finance?: Finance; error?: string }>;
  exportData?: (
    currency: string,
    start?: string,
    end?: string,
  ) => Promise<{ content?: string; error?: string }>;
  previewRun?: (f: Finance, c: Command) => Finance;
}) {
  const [f, setF] = useState(initial),
    [tab, setTab] = useState<Tab>("Overview"),
    [currency, setCurrency] = useState("INR"),
    [query, setQuery] = useState(""),
    [editor, setEditor] = useState<Editor | null>(null),
    [message, setMessage] = useState(""),
    [busy, setBusy] = useState(false);
  const [period, setPeriod] = useState("All time"),
    [customStart, setCustomStart] = useState(""),
    [customEnd, setCustomEnd] = useState("");
  const [start, end] =
    period === "Custom"
      ? [customStart, customEnd]
      : periodDates(period, f.settings.fyStart);
  const inPeriod = (date: string) =>
    (!start || date >= start) && (!end || date <= end);
  const lock = useRef(false),
    retry = useRef<{ key: string; id: string } | null>(null);
  const totals = overview(f, currency),
    today = new Date().toLocaleDateString("en-CA");
  const visible = f.obligations.filter(
    (o) => f.budgets.find((b) => b.id === o.budget)?.currency === currency,
  );
  const due = visible
    .filter((o) => balance(f, o) > 0n)
    .sort((a, b) => a.due.localeCompare(b.due));
  const matches = (s: string) => s.toLowerCase().includes(query.toLowerCase());
  const budgets = f.budgets.filter(
    (b) => b.currency === currency && matches(b.title + " " + b.category),
  );
  const run: Execute = async (command) => {
    if (lock.current) return { error: "A save is already in progress." };
    lock.current = true;
    setBusy(true);
    const key = JSON.stringify([command, f.revision]);
    if (retry.current?.key !== key)
      retry.current = { key, id: crypto.randomUUID() };
    try {
      const result =
        preview && previewRun
          ? { finance: previewRun(f, command) }
          : execute
            ? await execute(command, retry.current.id, f.revision)
            : { error: "Finance is not connected." };
      if (result.finance) {
        setF(result.finance);
        retry.current = null;
        setMessage("Record saved.");
      }
      return result;
    } catch (e) {
      return {
        error:
          preview && e instanceof Error
            ? e.message
            : "Connection interrupted. Retry this save; your entries are preserved.",
      };
    } finally {
      setBusy(false);
      lock.current = false;
    }
  };
  const download = async () => {
    if (start && end && start > end) {
      setMessage("The report end date must follow its start date.");
      return;
    }
    setMessage("");
    try {
      const result = preview
        ? { content: csv(f, currency, start, end) }
        : await exportData?.(currency, start, end);
      if (!result?.content) {
        setMessage(result?.error ?? "Export unavailable.");
        return;
      }
      const url = URL.createObjectURL(
        new Blob([result.content], { type: "text/csv;charset=utf-8" }),
      );
      const a = document.createElement("a");
      a.href = url;
      a.download = "aura-finance-" + currency + ".csv";
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      setMessage("Export failed. Try again.");
    }
  };
  const action = (type: Editor["type"], id?: string, label?: string) => (
    <button disabled={offline || busy} onClick={() => setEditor({ type, id })}>
      {label ?? "Manage"}
      <ChevronRight size={13} />
    </button>
  );
  const empty = (title: string, body: string) => (
    <div className="bf-empty">
      <Wallet size={24} />
      <h3>{title}</h3>
      <p>{body}</p>
    </div>
  );
  return (
    <BrandFrame workspace={workspace} current="Finance" preview={preview}>
      {preview && (
        <div className="bh-preview">
          Development preview · illustrative financial records · changes reset
          on reload
        </div>
      )}
      <div className="bf">
        <header className="bf-heading">
          <div>
            <p className="bf-breadcrumb">Brand Studio / Finance</p>
            <h1>Make every rupee count.</h1>
            <p>Your plans, commitments and payments. In one place.</p>
          </div>
          <div className="bf-actions">
            <button
              onClick={() => setEditor({ type: "settings" })}
              disabled={offline}
              aria-label="Finance preferences"
            >
              <SlidersHorizontal size={16} />
            </button>
            <button onClick={download} disabled={offline}>
              <Download size={16} />
              Export
            </button>
            <button
              className="bf-primary"
              disabled={offline}
              onClick={() => setEditor({ type: "budget" })}
            >
              <Plus size={16} />
              New budget
            </button>
          </div>
        </header>
        {offline && (
          <div className="bf-error" role="status">
            Finance is not connected for this workspace. No balances or records
            are available. Contact your workspace administrator.
          </div>
        )}
        <nav className="bf-tabs" aria-label="Finance sections">
          {tabs.map((t) => (
            <button
              key={t}
              aria-current={tab === t ? "page" : undefined}
              onClick={() => {
                setTab(t);
                setQuery("");
              }}
            >
              {t}
              {t === "Invoices" &&
                f.invoices.some((i) => i.status === "Pending") && (
                  <span className="bf-dot" />
                )}
            </button>
          ))}
        </nav>
        <div className="bf-toolbar">
          <label className="bf-search">
            <Search size={16} />
            <input
              aria-label="Search finance records"
              placeholder="Find a record…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </label>
          <div>
            <label>
              <span className="sr-only">Currency</span>
              <select
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
              >
                {Array.from(
                  new Set([
                    "INR",
                    ...f.budgets.map((b) => b.currency),
                    ...f.benefits.map((b) => b.currency),
                  ]),
                ).map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </label>
            {!preview && (
              <button
                aria-label="Refresh finance"
                disabled={busy}
                onClick={async () => {
                  setBusy(true);
                  try {
                    const r = await refresh?.();
                    if (r?.finance) {
                      setF(r.finance);
                      setMessage("Finance refreshed.");
                    } else setMessage(r?.error ?? "Refresh unavailable.");
                  } finally {
                    setBusy(false);
                  }
                }}
              >
                <RefreshCw size={14} />
              </button>
            )}
            <span className="bf-muted">All-time balances</span>
          </div>
        </div>
        <div role="status" className="bf-notice">
          {message}
        </div>
        <p className="bf-scope">
          External records only. AURA collaboration commitments and selection
          reservations are not included in these balances.
        </p>
        {["Payments", "Invoices", "Registers", "Reports"].includes(tab) && (
          <div className="bf-period">
            <label>
              Record period{" "}
              <select
                value={period}
                onChange={(e) => setPeriod(e.target.value)}
              >
                {[
                  "All time",
                  "Month",
                  "Quarter",
                  "Year",
                  "Financial year",
                  "Custom",
                ].map((p) => (
                  <option key={p}>{p}</option>
                ))}
              </select>
            </label>
            {period === "Custom" && (
              <>
                <label>
                  From{" "}
                  <input
                    type="date"
                    value={customStart}
                    onChange={(e) => setCustomStart(e.target.value)}
                  />
                </label>
                <label>
                  To{" "}
                  <input
                    type="date"
                    value={customEnd}
                    onChange={(e) => setCustomEnd(e.target.value)}
                  />
                </label>
              </>
            )}
            <small>
              {start && end ? start + " — " + end : "All recorded dates"}.
              Budget and obligation balances remain all-time.
            </small>
          </div>
        )}
        {tab === "Overview" && (
          <>
            <section className="bf-overview">
              <div className="bf-capital">
                <div>
                  <span>Available to plan</span>
                  <ShieldCheck size={18} />
                </div>
                <strong>
                  {offline ? "Unavailable" : money(totals.available, currency)}
                </strong>
                <p>From {money(totals.budget, currency)} in approved budgets</p>
                <div
                  className="bf-utilization"
                  role="img"
                  aria-label={`Budget distribution: ${money(totals.spent, currency)} spent, ${money(totals.committed, currency)} committed, ${money(totals.available, currency)} available.`}
                >
                  {totals.budget > 0n && (
                    <>
                      <span
                        style={{
                          width:
                            Number((totals.spent * 10000n) / totals.budget) /
                              100 +
                            "%",
                        }}
                      />
                      <span
                        style={{
                          width:
                            Number(
                              (totals.committed * 10000n) / totals.budget,
                            ) /
                              100 +
                            "%",
                        }}
                      />
                    </>
                  )}
                </div>
                <div className="bf-legend">
                  <span>
                    <i />
                    Spent
                  </span>
                  <span>
                    <i />
                    Committed
                  </span>
                  <span>
                    <i />
                    Available
                  </span>
                </div>
              </div>
              <div className="bf-summary">
                <div>
                  <ArrowUpRight />
                  <span>Recorded expenditure</span>
                  <strong>
                    {offline ? "—" : money(totals.spent, currency)}
                  </strong>
                  <small>External payments recorded by your team</small>
                </div>
                <div>
                  <Clock />
                  <span>Outstanding commitments</span>
                  <strong>
                    {offline ? "—" : money(totals.committed, currency)}
                  </strong>
                  <small>
                    {due.length} obligations with a remaining balance
                  </small>
                </div>
              </div>
            </section>
            <div className="bf-columns">
              <section>
                <div className="bf-section-title">
                  <h2>Where your budget goes</h2>
                  <button onClick={() => setTab("Budgets")}>
                    All budgets
                    <ArrowRight size={14} />
                  </button>
                </div>
                {budgets
                  .filter((b) => b.status === "Approved" && !b.parent)
                  .map((b) => {
                    const t = budgetTotals(f, b.id);
                    const used = Number(
                      ((t.spent + t.committed + t.allocated) * 100n) /
                        (units(b.amount) || 1n),
                    );
                    return (
                      <article className="bf-budget-line" key={b.id}>
                        <div>
                          <span className="bf-category">{b.category}</span>
                          <h3>{b.title}</h3>
                          <small>
                            {b.start} — {b.end}
                          </small>
                        </div>
                        <div>
                          <strong>{money(b.amount, currency)}</strong>
                          <span>{Math.min(100, used)}% assigned</span>
                        </div>
                        <div className="bf-track">
                          <i style={{ width: Math.min(100, used) + "%" }} />
                        </div>
                        {used >= f.settings.alert && (
                          <small className="bf-warning">
                            Utilization is above your {f.settings.alert}% alert.
                          </small>
                        )}
                      </article>
                    );
                  })}
                {!budgets.some((b) => b.status === "Approved") &&
                  empty(
                    "Give your plans a budget",
                    "Create a budget, then approve it to start allocating.",
                  )}
              </section>
              <section className="bf-upcoming">
                <div className="bf-section-title">
                  <h2>On the horizon</h2>
                  <Clock size={17} />
                </div>
                {due.slice(0, 5).map((o) => (
                  <div className="bf-due" key={o.id}>
                    <span
                      className={o.due < today ? "bf-date late" : "bf-date"}
                    >
                      {new Date(o.due + "T12:00:00").toLocaleDateString("en", {
                        month: "short",
                      })}
                      <b>{o.due.slice(-2)}</b>
                    </span>
                    <div>
                      <strong>{o.title}</strong>
                      <small>{o.party}</small>
                      <span
                        className={o.due < today ? "bf-warning" : "bf-muted"}
                      >
                        {o.due < today ? "Overdue" : "Upcoming"} ·{" "}
                        {money(balance(f, o), currency)}
                      </span>
                    </div>
                  </div>
                ))}
                {!due.length &&
                  empty(
                    "Nothing outstanding",
                    "New payment obligations will appear here.",
                  )}
                <button onClick={() => setTab("Obligations")}>
                  Review obligations
                  <ArrowRight size={14} />
                </button>
              </section>
            </div>
            <div className="bf-connected">
              <div>
                <ArrowDownLeft />
                <strong>One collaboration. One shared record.</strong>
                <p>
                  Review payment reports and Creator confirmations in the
                  collaboration workspace.
                </p>
              </div>
              <Link href="/collaborations">
                Open collaborations
                <ArrowUpRight size={15} />
              </Link>
            </div>
          </>
        )}
        {tab === "Budgets" && (
          <>
            <div className="bf-section-title">
              <div>
                <h2>Budgets & allocations</h2>
                <p className="bf-muted">
                  Child allocations draw from their parent. They are never
                  counted twice.
                </p>
              </div>
              <div className="bf-actions">
                {action("transfer", undefined, "Reallocate")}
                {action("budget", undefined, "New budget")}
              </div>
            </div>
            <div className="bf-budget-grid">
              {budgets.map((b) => {
                const t = budgetTotals(f, b.id);
                return (
                  <article key={b.id} className="bf-budget">
                    <div className="bf-section-title">
                      <span className="bf-category">{b.category}</span>
                      <span className="bf-pill">{b.status}</span>
                    </div>
                    <h3>{b.title}</h3>
                    <p className="bf-muted">
                      {b.parent
                        ? "Allocated from " +
                          f.budgets.find((p) => p.id === b.parent)?.title
                        : "Standalone budget"}
                    </p>
                    <strong className="bf-amount">
                      {money(b.amount, b.currency)}
                    </strong>
                    <dl>
                      <div>
                        <dt>Available for allocation</dt>
                        <dd>{money(t.available, b.currency)}</dd>
                      </div>
                      <div>
                        <dt>Child allocations</dt>
                        <dd>{money(t.allocated, b.currency)}</dd>
                      </div>
                      <div>
                        <dt>Committed / spent</dt>
                        <dd>{money(t.committed + t.spent, b.currency)}</dd>
                      </div>
                    </dl>
                    <footer>
                      <small>
                        {b.start} — {b.end}
                      </small>
                      {b.status === "Draft"
                        ? action("approve", b.id, "Approve")
                        : action("revise", b.id, "Revise")}
                    </footer>
                  </article>
                );
              })}
            </div>
            {!budgets.length &&
              empty(
                "A clear plan starts here",
                "Create a standalone budget or allocate from an approved one.",
              )}
          </>
        )}
        {tab === "Obligations" && (
          <>
            <div className="bf-section-title">
              <div>
                <h2>External obligations</h2>
                <p className="bf-muted">
                  Agreed costs from external contracts. AURA agreement records
                  stay in Collaborations.
                </p>
              </div>
              {action("obligation", undefined, "Record obligation")}
            </div>
            <div className="bf-table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Description</th>
                    <th>Due</th>
                    <th>Agreed</th>
                    <th>Paid</th>
                    <th>Remaining</th>
                    <th>
                      <span className="sr-only">Actions</span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {visible
                    .filter((o) => matches(o.title + " " + o.party))
                    .map((o) => (
                      <tr key={o.id}>
                        <td>
                          <strong>{o.title}</strong>
                          <small>{o.party}</small>
                        </td>
                        <td>{o.due}</td>
                        <td>{money(o.amount, currency)}</td>
                        <td>{money(paid(f, o.id), currency)}</td>
                        <td>{money(balance(f, o), currency)}</td>
                        <td>{action("adjust", o.id, "Adjust")}</td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
            {!visible.length &&
              empty(
                "No external obligations",
                "Record an agreed external cost against an approved budget.",
              )}
          </>
        )}
        {tab === "Payments" && (
          <>
            <div className="bf-section-title">
              <div>
                <h2>External payments</h2>
                <p className="bf-muted">
                  Brand-reported expenditure. No funds are held or transferred
                  by AURA.
                </p>
              </div>
              {action("payment", undefined, "Record payment")}
            </div>
            <div className="bf-table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Payment</th>
                    <th>Date</th>
                    <th>Reference</th>
                    <th>Amount</th>
                    <th>Status</th>
                    <th>
                      <span className="sr-only">Actions</span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {f.payments
                    .filter(
                      (p) =>
                        p.currency === currency &&
                        inPeriod(p.date) &&
                        matches(p.title + " " + p.reference),
                    )
                    .map((p) => (
                      <tr key={p.id}>
                        <td>
                          <strong>{p.title}</strong>
                          <small>{p.allocations.length} allocation(s)</small>
                        </td>
                        <td>{p.date}</td>
                        <td>{p.reference}</td>
                        <td>{money(p.amount, currency)}</td>
                        <td>
                          <span className="bf-pill">
                            {p.reversed ? "Reversed" : "Brand-reported"}
                          </span>
                        </td>
                        <td>
                          {!p.reversed && action("reverse", p.id, "Reverse")}
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
            <div className="bf-connected">
              <div>
                <h3>Need a Creator to confirm receipt?</h3>
                <p>
                  Use the shared payment report inside the relevant
                  collaboration.
                </p>
              </div>
              <Link href="/collaborations">
                Open collaborations
                <ArrowRight size={14} />
              </Link>
            </div>
          </>
        )}
        {tab === "Invoices" && (
          <>
            <div className="bf-section-title">
              <div>
                <h2>Invoice review</h2>
                <p className="bf-muted">
                  Invoice references do not create additional obligations.
                </p>
              </div>
              {action("invoice", undefined, "Record invoice")}
            </div>
            {f.invoices
              .filter(
                (i) =>
                  visible.some((o) => o.id === i.obligation) &&
                  inPeriod(i.date) &&
                  matches(i.number + " " + i.supplier),
              )
              .map((i) => (
                <article className="bf-invoice" key={i.id}>
                  <FileText />
                  <div>
                    <h3>{i.number}</h3>
                    <p>
                      {i.supplier} · {i.date}
                    </p>
                    <details>
                      <summary>View supplied details</summary>
                      <p>{i.tax || "No tax details supplied."}</p>
                      <p>{i.reason}</p>
                    </details>
                  </div>
                  <span className="bf-pill">{i.status}</span>
                  {action("invoiceReview", i.id, "Review")}
                </article>
              ))}
            {!f.invoices.length &&
              empty(
                "Keep every invoice in view",
                "Record the invoice reference, obligation and supplied tax information.",
              )}
          </>
        )}
        {tab === "Registers" && (
          <>
            <div className="bf-section-title">
              <div>
                <h2>Beyond cash</h2>
                <p className="bf-muted">
                  Barter, reimbursement and affiliate records. These entries do
                  not alter expenditure.
                </p>
              </div>
              {action("benefit", undefined, "Add entry")}
            </div>
            {f.benefits
              .filter(
                (b) =>
                  b.currency === currency &&
                  inPeriod(b.date) &&
                  matches(b.title + " " + b.party),
              )
              .map((b) => (
                <article className="bf-invoice" key={b.id}>
                  <Wallet />
                  <div>
                    <h3>{b.title}</h3>
                    <p>
                      {b.party} · {b.kind}
                    </p>
                    <small>{b.reason}</small>
                  </div>
                  <span className="bf-pill">{b.status}</span>
                  <strong>{money(b.value, b.currency)}</strong>
                </article>
              ))}
            {!f.benefits.length &&
              empty(
                "More than a payment",
                "Track products, benefits and pending reimbursement or commission records separately.",
              )}
          </>
        )}
        {tab === "Reports" && (
          <section className="bf-reports">
            <div>
              <span className="bf-category">Financial clarity</span>
              <h2>
                A clear view.
                <br />A better next decision.
              </h2>
              <p>
                Export your current {currency} obligation balances, or print
                this workspace view to PDF. Other currencies remain separate.
              </p>
              <div className="bf-actions">
                <button
                  className="bf-primary"
                  onClick={download}
                  disabled={offline}
                >
                  <Download size={15} />
                  Download CSV
                </button>
                <button
                  onClick={async () => {
                    if (preview) {
                      window.print();
                      return;
                    }
                    const r = await exportData?.(currency, start, end);
                    if (r?.content) {
                      setTab("Obligations");
                      setTimeout(() => window.print(), 100);
                    } else setMessage(r?.error ?? "Export unavailable.");
                  }}
                  disabled={offline}
                >
                  Print to PDF
                </button>
              </div>
            </div>
            <div className="bf-forecast">
              <h3>Known upcoming commitments</h3>
              <strong>
                {money(
                  due.reduce((s, o) => s + balance(f, o), 0n),
                  currency,
                )}
              </strong>
              <p>
                Based on outstanding recorded obligations. Excludes new work,
                unrecorded costs, reservations and currency conversion.
              </p>
              <Check size={20} />
              <span>No assumed revenue or fabricated ROI</span>
            </div>
          </section>
        )}
        {tab === "Activity" && (
          <>
            <div className="bf-section-title">
              <h2>A record of every change</h2>
              <ShieldCheck size={20} />
            </div>
            <ol className="bf-timeline">
              {f.events
                .filter((e) => matches(e.action + " " + e.reason))
                .map((e) => (
                  <li key={e.id}>
                    <span className="bf-dot" />
                    <div>
                      <strong>
                        {e.action.charAt(0).toUpperCase() + e.action.slice(1)}
                      </strong>
                      <p>{e.reason}</p>
                      <small>
                        {new Date(e.at).toLocaleString("en-IN")} · {e.actor}
                      </small>
                    </div>
                  </li>
                ))}
            </ol>
            {!f.events.length &&
              empty(
                "Your history starts here",
                "Approvals, changes and corrections retain their actor and timestamp.",
              )}
          </>
        )}
        <footer className="bf-footnote">
          <ShieldCheck size={13} />
          Private financial records · external settlement only
        </footer>
      </div>
      {editor && (
        <FinanceForm
          editor={editor}
          finance={f}
          close={() => setEditor(null)}
          run={async (c) => (await run(c, "", f.revision)).error}
        />
      )}
    </BrandFrame>
  );
}
