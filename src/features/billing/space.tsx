"use client";
import {
  useEffect,
  useRef,
  useState,
  useTransition,
  type ReactNode,
} from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Check,
  ChevronRight,
  Clock3,
  FileText,
  Layers3,
  ReceiptText,
  Users,
  Radio,
  Telescope,
  Building2,
  Sparkles,
  X,
  ChartNoAxesColumn,
  Bookmark,
} from "lucide-react";
import { updateBilling } from "./actions";
import {
  amount,
  total,
  date,
  metrics,
  benefits,
  remaining,
  type Billing,
  type Change,
  type Cycle,
  type Plan,
} from "./model";
import "./billing.css";

const icons: Record<string, typeof Users> = {
  seats: Users,
  accounts: Radio,
  campaigns: Telescope,
  clients: Building2,
  requests: Sparkles,
  credits: Layers3,
};
const pages = {
  Overview: ChartNoAxesColumn,
  Plans: Layers3,
  History: ReceiptText,
};
const events: Record<string, string> = {
  trial: "Trial started",
  end_trial: "Trial ended",
  failed: "Payment failed",
  expired: "Access expired",
  ending: "Plan ends this period",
  paid: "Payment received",
  refund: "Refund recorded",
};
function Modal({
  children,
  close,
}: {
  children: ReactNode;
  close: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return (
    <dialog
      className="bp-dialog"
      ref={ref}
      aria-labelledby="bp-title"
      onCancel={close}
    >
      <button className="bp-close" aria-label="Close" onClick={close}>
        <X />
      </button>
      {children}
    </dialog>
  );
}
function Meter({ row }: { row: Billing["usage"][number] }) {
  const Icon = icons[row.key] ?? Layers3;
  return (
    <div className="bp-meter">
      <span>
        <Icon />
      </span>
      <div>
        <strong>{metrics[row.key]}</strong>
        {row.limit !== null && (
          <small>{remaining(row.used, row.limit)} remaining</small>
        )}
      </div>
      {row.limit !== null && row.limit > 0 && (
        <progress
          aria-label={metrics[row.key]}
          max={row.limit}
          value={Math.min(row.used, row.limit)}
        />
      )}
      <b>
        {row.used.toLocaleString("en-IN")}
        {row.limit !== null && (
          <small> / {row.limit.toLocaleString("en-IN")}</small>
        )}
      </b>
    </div>
  );
}
export function BillingSpace({
  initial,
  preview,
  onPreview,
}: {
  initial: Billing;
  preview?: ReactNode;
  onPreview?: (b: Billing, op: Change) => Billing;
}) {
  const [b, set] = useState(initial),
    [page, go] = useState<keyof typeof pages>("Overview"),
    [cycle, choose] = useState<Cycle>(initial.interest?.cadence ?? "monthly"),
    [pending, confirm] = useState<{
      plan: Plan;
      action: Change["action"];
    } | null>(null),
    [busy, start] = useTransition(),
    [error, fail] = useState(false),
    [message, say] = useState("");
  const current = b.plans.find((p) => p.code === b.plan)!;
  const name = (code: string) =>
    b.plans.find((p) => p.code === code)?.label ?? code;
  const saved = b.interest;
  function close() {
    confirm(null);
    fail(false);
  }
  function apply() {
    if (!pending) return;
    const op = {
      workspace: b.id,
      action: pending.action,
      plan: pending.plan.code,
      cycle,
    };
    start(async () => {
      try {
        const next = onPreview ? onPreview(b, op) : await updateBilling(op);
        if (!next) throw Error();
        set(next);
        close();
        go("Overview");
        say(
          {
            interest: "Preference saved",
            clear: "Preference removed",
            trial: "Trial started",
            end_trial: "Trial ended",
          }[op.action],
        );
      } catch {
        fail(true);
      }
    });
  }
  useEffect(() => {
    if (!message) return;
    const x = setTimeout(() => say(""), 3200);
    return () => clearTimeout(x);
  }, [message]);
  const planPrice = pending?.plan.prices.find((p) => p.cadence === cycle);
  return (
    <main className="bp">
      {preview ?? (
        <Link href="/billing">
          <ArrowLeft />
          Switch workspace
        </Link>
      )}
      <header className="bp-heading">
        <h1>Plan &amp; usage</h1>
        <span>
          <Building2 />
          {b.name}
        </span>
      </header>
      <nav aria-label="Plan sections">
        {(Object.keys(pages) as (keyof typeof pages)[]).map((k) => {
          const Icon = pages[k];
          return (
            <button key={k} aria-pressed={k === page} onClick={() => go(k)}>
              <Icon />
              {k}
            </button>
          );
        })}
      </nav>
      {page === "Overview" ? (
        <>
          <section className="bp-band">
            <svg viewBox="0 0 360 280" aria-hidden="true">
              {Array.from({ length: 28 }, (_, i) => (
                <ellipse
                  key={i}
                  cx="185"
                  cy="144"
                  rx={78 + i * 2.4}
                  ry={137 - i * 2}
                  transform={"rotate(" + i * 5 + " 185 144)"}
                />
              ))}
            </svg>
            <div className="bp-overline">
              <span />
              Current plan
            </div>
            <h2>{current.label}</h2>
            <p>
              {b.state === "free"
                ? "No payment required"
                : b.ends
                  ? (b.state === "grace"
                      ? "Payment overdue · Grace ends "
                      : b.state === "trial"
                        ? "Trial ends "
                        : b.state === "ending"
                          ? "Access ends "
                          : "Current period ends ") + date(b.ends)
                  : ""}
            </p>
            <button onClick={() => go("Plans")}>
              Compare plans
              <ArrowRight />
            </button>
            {b.owner && b.state === "trial" && (
              <button
                onClick={() => confirm({ action: "end_trial", plan: current })}
              >
                End trial
              </button>
            )}
          </section>
          {saved && (
            <div className="bp-saved">
              <Bookmark />
              <div>
                <strong>
                  {name(saved.plan)} · {saved.cadence}
                </strong>
                <small>Saved preference · No subscription started</small>
              </div>
              {b.owner && (
                <button
                  onClick={() =>
                    confirm({
                      action: "clear",
                      plan: b.plans.find((p) => p.code === saved.plan)!,
                    })
                  }
                >
                  Remove
                </button>
              )}
            </div>
          )}
          <section className="bp-usage">
            <header>
              <h2>Workspace usage</h2>
              {b.usage.some((x) => ["requests", "credits"].includes(x.key)) && (
                <small>
                  <CalendarDays />
                  AI resets {date(b.reset)}
                </small>
              )}
            </header>
            {b.usage.map((row) => (
              <Meter row={row} key={row.key} />
            ))}
            {b.usage.some((x) => x.key === "requests") && (
              <small>
                Requests count attempts. Credits track usable results.
              </small>
            )}
          </section>
          <button className="bp-history" onClick={() => go("History")}>
            <ReceiptText />
            Billing history
            <ChevronRight />
          </button>
        </>
      ) : page === "Plans" ? (
        <>
          <section className="bp-plans">
            <header>
              <h2>Compare plans</h2>
              <div className="bp-switch">
                {(["monthly", "annual"] as const).map((c) => (
                  <button
                    key={c}
                    aria-pressed={cycle === c}
                    onClick={() => choose(c)}
                  >
                    {c === "monthly" ? "Monthly" : "Annual"}
                  </button>
                ))}
              </div>
            </header>
            {current.free && (
              <p>Keep your free plan or save a preference for later.</p>
            )}
            <div className="bp-grid">
              {b.plans.map((p) => {
                const price = p.prices.find((x) => x.cadence === cycle);
                const preferred =
                  saved?.plan === p.code && saved.cadence === cycle;
                return (
                  <article key={p.code} data-current={p.code === b.plan}>
                    <small>
                      {p.code === b.plan
                        ? "Current plan"
                        : p.free
                          ? "Included"
                          : p.trial
                            ? "Trial available"
                            : price
                              ? "Published rate"
                              : "Planned"}
                    </small>
                    <h3>{p.label}</h3>
                    <p>
                      {p.free
                        ? "Free"
                        : price
                          ? amount(total(price)) +
                            (cycle === "monthly" ? " / month" : " / year")
                          : p.code.endsWith("enterprise")
                            ? "Custom terms"
                            : "Pricing to come"}
                    </p>
                    <ul>
                      {benefits[p.code]?.map((line) => (
                        <li key={line}>
                          <Check />
                          {line}
                        </li>
                      ))}
                    </ul>
                    {p.code !== b.plan && b.owner && !p.free && (
                      <>
                        {p.trial && (
                          <button
                            className="bp-primary"
                            onClick={() =>
                              confirm({ plan: p, action: "trial" })
                            }
                          >
                            Try for {p.trial} days
                          </button>
                        )}
                        <button
                          className="bp-outline"
                          onClick={() =>
                            confirm({
                              plan: p,
                              action: preferred ? "clear" : "interest",
                            })
                          }
                        >
                          {preferred ? "Remove preference" : "Save preference"}
                          <Bookmark
                            fill={preferred ? "currentColor" : "none"}
                          />
                        </button>
                      </>
                    )}
                  </article>
                );
              })}
            </div>
            {!b.owner && (
              <p>Only the workspace owner can change plan preferences.</p>
            )}
          </section>
        </>
      ) : (
        <section className="bp-records">
          <h2>Billing history</h2>
          {b.statements.length ? (
            b.statements.map((s, i) => (
              <div key={i}>
                <FileText />
                <div>
                  <strong>{s.reference}</strong>
                  <small>
                    {name(s.plan)} · {date(s.at)}
                  </small>
                </div>
                <strong>
                  {s.kind === "refund" ? "Refund · " : ""}
                  {amount(s.amount, s.currency)}
                </strong>
              </div>
            ))
          ) : (
            <div className="bp-empty">
              <ReceiptText />
              <h3>No statements yet</h3>
              <p>Subscription payments and refunds will appear here.</p>
            </div>
          )}
          {b.activity.length > 0 && (
            <>
              <h2>Plan activity</h2>
              {b.activity.map((a, i) => (
                <div key={i}>
                  <Clock3 />
                  <span>
                    {events[a.action]} · {name(a.plan)}
                  </span>
                  <small>{date(a.at)}</small>
                </div>
              ))}
            </>
          )}
        </section>
      )}
      {pending && (
        <Modal close={close}>
          <small>{pending.plan.label}</small>
          <h2 id="bp-title">
            {
              {
                interest: "Save this preference?",
                clear: "Remove preference?",
                trial: "Start a free trial?",
                end_trial: "End your trial?",
              }[pending.action]
            }
          </h2>
          {pending.action === "interest" && (
            <>
              <p>
                {cycle === "monthly" ? "Monthly" : "Annual"} billing preference
                for {b.name}. Your plan won’t change and you won’t be charged.
              </p>
              {planPrice && (
                <dl>
                  {Object.entries({
                    "Base price": planPrice.amount,
                    Discount: -planPrice.discount,
                    Tax: planPrice.tax,
                    Total: total(planPrice),
                    Renewal: planPrice.renewal,
                  }).map(([k, v]) => (
                    <div key={k}>
                      <dt>{k}</dt>
                      <dd>{amount(v)}</dd>
                    </div>
                  ))}
                </dl>
              )}
            </>
          )}
          {pending.action === "clear" && (
            <p>Your current plan stays the same.</p>
          )}
          {pending.action === "trial" && (
            <p>
              {pending.plan.trial} days of access. No card required. You’ll
              return to {b.plans[0].label} automatically.
            </p>
          )}
          {pending.action === "end_trial" && (
            <p>
              You’ll return to {b.plans[0].label} immediately. Your records stay
              intact.
            </p>
          )}
          {error && (
            <p role="alert">
              Couldn’t save this change. Refresh to check the latest plan.
            </p>
          )}
          <button className="bp-primary" disabled={busy} onClick={apply}>
            {busy
              ? "Saving…"
              : {
                  interest: "Confirm preference",
                  trial: "Start trial",
                  end_trial: "End now",
                  clear: "Confirm removal",
                }[pending.action]}
          </button>
          <button disabled={busy} onClick={close}>
            Cancel
          </button>
        </Modal>
      )}
      <div role="status" className="bp-toast">
        {message}
      </div>
    </main>
  );
}
