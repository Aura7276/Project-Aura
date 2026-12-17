"use client";
import { useState, useRef, useEffect } from "react";
import {
  LayoutGrid,
  UsersRound,
  ShieldCheck,
  Flag,
  LifeBuoy,
  BadgeIndianRupee,
  SlidersHorizontal,
  Activity,
  ScanEye,
  KeyRound,
  History,
  RefreshCw,
  CheckCheck,
  X,
  Plus,
  ArrowRight,
  Search,
  Menu,
  Orbit,
} from "lucide-react";
import { control } from "./actions";
import Link from "next/link";
import {
  flags,
  pretty,
  type Input,
  type Snapshot,
  type ResponseData,
  type RecordRow,
  type Note,
  type Ticket,
} from "./model";
import { Numbers, Overview, Queue, Empty } from "./overview";
import "./control.css";
const pages = [
  ["overview", "Overview", LayoutGrid],
  ["directory", "Directory", UsersRound],
  ["campaigns", "Campaigns", Flag],
  ["verification", "Verification", ShieldCheck],
  ["moderation", "Moderation", ScanEye],
  ["support", "Support", LifeBuoy],
  ["finance", "Billing", BadgeIndianRupee],
  ["product", "Product & AI", SlidersHorizontal],
  ["operations", "Operations", Activity],
  ["approval", "Approvals", CheckCheck],
  ["security", "Access", KeyRound],
  ["audit", "Audit log", History],
] as const;
const stamp = (date: string) =>
  new Date(date).toLocaleString("en-GB", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Asia/Kolkata",
  }) + " IST";
type Prompt = {
  options?: { code: string; label: string }[];
  title: string;
  detail: string;
  input: Input;
  choices: [string, string][];
  ticket?: Ticket;
};
function Sheet({
  prompt,
  close,
  submit,
  busy,
  error,
  notes,
}: {
  prompt: Prompt;
  close: () => void;
  submit: (action: string, input: Input) => void;
  busy: boolean;
  error: string;
  notes: Note[] | null;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    dialog.current?.showModal();
  }, []);
  const { input, choices, ticket } = prompt;
  return (
    <dialog
      ref={dialog}
      aria-labelledby="cc-prompt"
      onCancel={(e) => {
        e.preventDefault();
        if (!busy) close();
      }}
    >
      <div className="cc-flex">
        <h2 id="cc-prompt">{prompt.title}</h2>
        <button
          className="cc-btn"
          aria-label="Close"
          disabled={busy}
          onClick={close}
        >
          <X size={18} />
        </button>
      </div>
      <p>{prompt.detail}</p>
      {notes && (
        <div className="cc-notes">
          {notes.map((n, i) => (
            <div key={i}>
              <small>
                {n.name} · {stamp(n.at)}
              </small>
              <p>{n.body}</p>
            </div>
          ))}
        </div>
      )}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const form = new FormData(e.currentTarget);
          const payload = { ...input, ...Object.fromEntries(form) } as Input;
          if (input.kind === "allowance") {
            payload.value = payload.units + "/" + payload.days;
            delete payload.units;
            delete payload.days;
          }
          submit(
            (e.nativeEvent as SubmitEvent).submitter?.getAttribute("value") ||
              choices[0][0],
            payload,
          );
        }}
      >
        {choices[0][0] === "create" && (
          <>
            <label>
              Subject
              <input name="title" required minLength={3} maxLength={120} />
            </label>
            <label>
              Priority
              <select name="priority">
                <option value="routine">Routine</option>
                <option value="high">High</option>
                <option value="urgent">Urgent</option>
              </select>
            </label>
          </>
        )}
        {input.kind === "workspace" && (
          <label>
            New state
            <select name="value">
              {["open", "restricted", "suspended"]
                .filter((v) => v !== input.current)
                .map((v) => (
                  <option key={v}>{v}</option>
                ))}
            </select>
          </label>
        )}
        {input.kind === "pilot" &&
          (prompt.options ? (
            <label>
              Niche
              <select name="value">
                <option value="unset">Unset</option>
                {prompt.options.map((o) => (
                  <option key={o.code} value={o.code}>
                    {o.label}
                  </option>
                ))}
              </select>
            </label>
          ) : (
            <label>
              Limit
              <input
                name="value"
                type="number"
                min="1"
                max="999999999"
                placeholder="Leave blank to unset"
              />
            </label>
          ))}
        {input.kind === "allowance" && (
          <>
            <label>
              AI allowance
              <input
                name="units"
                type="number"
                min="0"
                max="999999999"
                required
              />
            </label>
            <label>
              Days
              <input name="days" type="number" min="1" max="999" required />
            </label>
          </>
        )}
        <label>
          {ticket ? "Case note or access purpose" : "Reason"}
          <textarea
            name="reason"
            minLength={3}
            required
            maxLength={300}
            placeholder="Reference the case. Omit private details."
          />
        </label>
        {error && <p role="alert">{error}</p>}
        <div className="cc-actions">
          {choices.map(([key, label], i) => (
            <button
              className={"cc-btn " + (!i ? "cc-primary" : "")}
              disabled={busy}
              key={key}
              value={key}
            >
              {label}
            </button>
          ))}
        </div>
      </form>
    </dialog>
  );
}
export function ControlCentre({
  initial,
  simulate,
}: {
  initial: Snapshot;
  simulate?: (action: string, input: Input, data: Snapshot) => ResponseData;
}) {
  const [data, setData] = useState(initial);
  const tabs = pages.filter(([a]) => data.areas.includes(a));
  const [tab, setTab] = useState<string>(tabs[0][0]);
  const [menu, setMenu] = useState(false);
  const [prompt, setPrompt] = useState<Prompt>();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [area, setArea] = useState("people");
  const [results, setResults] = useState<RecordRow[] | null>(null);
  const [notes, setNotes] = useState<Note[] | null>(null);
  const [filter, setFilter] = useState("active");
  const [term, setTerm] = useState("");
  const heading = useRef<HTMLHeadingElement>(null);
  const preview = !!simulate;
  const review = preview
    ? undefined
    : (row: Snapshot["queue"][number]) =>
        open({
          title: row.label,
          detail: "Open the restricted review queue",
          input: { target: row.href },
          choices: [["review", "Open queue"]],
        });
  const pending = data.proposals.filter((p) => p.status === "pending");
  const canWrite = data.recent;
  function go(next: string) {
    if (busy) return;
    setMenu(false);
    setTab(next);
    setResults(null);
    setTerm("");
    setArea(next === "directory" ? "people" : next);
    setNotice("");
    setError("");
    setFilter("active");
    heading.current?.focus();
  }
  function open(p?: Prompt) {
    setError("");
    setNotes(null);
    setPrompt(p);
    setNotice("");
  }
  async function run(action: string, input: Input) {
    if (busy) return;
    setBusy(true);
    setError("");
    setNotice("");
    delete input.current;
    if (input.kind === "pilot" && !input.value) input.value = "unset";
    if (action === "search") setResults(null);
    try {
      const value = simulate
        ? simulate(action, input, data)
        : await control(action, input);
      if (!value) throw new Error();
      if ("review" in value) {
        if (value.review.startsWith("/admin/"))
          window.location.assign(value.review);
        return;
      }
      if ("notes" in value) {
        setNotes(value.notes);
        return;
      }
      if ("results" in value) {
        setResults(value.results);
        return;
      }
      setData(value);
      setResults(null);
      open();
      if (!value.areas.includes(tab))
        setTab(pages.find(([a]) => value.areas.includes(a))![0]);
      setNotice(
        action === "read"
          ? "Updated"
          : action === "propose"
            ? "Sent for independent review"
            : "Saved",
      );
    } catch {
      setError(
        "Unavailable. Refresh and check your access, MFA and current record.",
      );
    } finally {
      setBusy(false);
    }
  }
  function propose(
    kind: string,
    target: string,
    detail: string,
    extra: Input = {},
  ) {
    open({
      title: "Request change",
      detail,
      input: { kind, target, ...extra },
      choices: [["propose", "Send for review"]],
    });
  }
  const cases = data.tickets.filter(
    (t) =>
      t.area === tab &&
      (filter === "active"
        ? t.status !== "resolved"
        : filter === "mine"
          ? t.mine
          : t.status === filter),
  );
  const title = tabs.find(([key]) => key === tab)?.[1];
  return (
    <div className="cc">
      <aside className={menu ? "cc-expanded" : ""}>
        <div className="cc-flex">
          <div className="cc-logo">
            <Orbit size={26} /> AURA
          </div>
          <button
            className="cc-menu"
            aria-label="Navigation"
            aria-expanded={menu}
            onClick={() => setMenu(!menu)}
          >
            <Menu />
          </button>
        </div>
        <nav aria-label="Control Centre">
          {tabs.map(([key, label, Icon]) => (
            <button
              aria-current={tab === key ? "page" : undefined}
              key={key}
              onClick={() => go(key)}
            >
              <Icon size={17} />
              {label}
              {key === "approval" && pending.length > 0 && (
                <b>{pending.length}</b>
              )}
            </button>
          ))}
        </nav>
        <div className="cc-user">
          <strong>{data.name}</strong>
          <small>{data.roles.map(pretty).join(" · ")}</small>
        </div>
      </aside>
      <main>
        <header className="cc-flex">
          <span>Control Centre</span>
          <span className="cc-env">
            {preview ? "Illustrative preview" : data.environment}
          </span>
        </header>
        <div className="cc-inner">
          <div className="cc-flex">
            <h1 ref={heading} tabIndex={-1}>
              {title}
            </h1>
            <button
              className="cc-btn"
              disabled={busy}
              onClick={() => run("read", {})}
            >
              <RefreshCw size={15} />
              Refresh
            </button>
          </div>
          <div role="status">{busy ? "Working…" : notice}</div>
          {!preview &&
            [
              "support",
              "security",
              "moderation",
              "verification",
              "finance",
            ].includes(tab) && (
              <Link href="/admin/care" className="cc-row">
                Customer requests &amp; governance <ArrowRight size={16} />
              </Link>
            )}
          {!prompt && error && <p role="alert">{error}</p>}
          {!canWrite &&
            ["product", "approval", "finance", "directory"].includes(tab) && (
              <p>
                To request or review changes,{" "}
                <a href="/mfa">verify your authenticator</a>.
              </p>
            )}
          {tab === "overview" && (
            <Overview data={data} go={go} review={review} />
          )}
          {tab === "finance" && (
            <>
              <Numbers rows={data.finance} />
              <section className="cc-panel">
                <h2>Provider totals · 30 days</h2>
                {data.revenue?.length ? (
                  data.revenue.map((r) => (
                    <div className="cc-row" key={r.currency + r.kind}>
                      <span>{r.kind}</span>
                      {r.currency === "INR"
                        ? new Intl.NumberFormat("en-IN", {
                            style: "currency",
                            currency: "INR",
                          }).format(Number(r.amount) / 100)
                        : r.currency + " " + r.amount + " minor units"}
                    </div>
                  ))
                ) : (
                  <Empty>No payments or refunds reported</Empty>
                )}
              </section>
            </>
          )}
          {["directory", "campaigns", "finance"].includes(tab) && (
            <section className="cc-panel">
              <form
                className="cc-find"
                key={tab}
                onSubmit={(e) => {
                  e.preventDefault();
                  run("search", {
                    ...Object.fromEntries(new FormData(e.currentTarget)),
                    area: tab === "directory" ? area : tab,
                  } as Input);
                }}
              >
                {tab === "directory" && (
                  <label>
                    Search in
                    <select
                      value={area}
                      onChange={(e) => {
                        setArea(e.target.value);
                        setResults(null);
                      }}
                    >
                      <option value="people">People</option>
                      <option value="workspaces">Workspaces</option>
                    </select>
                  </label>
                )}
                <label>
                  {tab === "campaigns"
                    ? "Campaign slug"
                    : tab === "finance"
                      ? "Workspace"
                      : "Name or ID"}
                  <input name="query" minLength={2} maxLength={80} required />
                </label>
                <label>
                  Access purpose
                  <input
                    name="reason"
                    placeholder="Case reference"
                    minLength={3}
                    maxLength={300}
                    required
                  />
                </label>
                <button className="cc-btn cc-primary" disabled={busy}>
                  <Search size={16} />
                  Search
                </button>
              </form>
              {results &&
                (!results.length ? (
                  <Empty>No matches</Empty>
                ) : (
                  results.map((r) => (
                    <div className="cc-row" key={r.id}>
                      <span>
                        {r.name}
                        <small>
                          {r.kind} · {r.status} · {r.id}
                        </small>
                      </span>
                      {tab === "directory" &&
                        data.areas.includes("security") && (
                          <button
                            className="cc-btn"
                            disabled={!canWrite}
                            onClick={() =>
                              area === "people"
                                ? propose(
                                    "session",
                                    r.id,
                                    "Block current AURA sessions for " + r.name,
                                    { value: "block" },
                                  )
                                : propose(
                                    "workspace",
                                    r.id,
                                    r.name + " · " + r.status,
                                    { current: r.status },
                                  )
                            }
                          >
                            {area === "people"
                              ? "Block sessions"
                              : "Change state"}
                          </button>
                        )}
                      {tab === "finance" && (
                        <button
                          className="cc-btn"
                          disabled={!canWrite}
                          onClick={() =>
                            propose(
                              "allowance",
                              r.id,
                              r.name + " · Temporary AI allowance",
                            )
                          }
                        >
                          Adjust limit
                        </button>
                      )}
                    </div>
                  ))
                ))}
            </section>
          )}
          {["verification", "moderation"].includes(tab) && (
            <section className="cc-panel">
              <h2>Review queues</h2>
              {!preview && (
                <Link className="cc-row" href={"/admin/trust?area=" + tab}>
                  Safety reviews <ArrowRight size={16} />
                </Link>
              )}
              <Queue
                review={review}
                rows={data.queue.filter((r) => r.area === tab)}
              />
            </section>
          )}
          {tab === "operations" && (
            <>
              <section className="cc-panel">
                <h2>Service health</h2>
                {data.services.length ? (
                  data.services.map((s) => (
                    <div className="cc-row" key={s.service}>
                      <span>
                        {s.service}
                        <small>{stamp(s.observed_at)}</small>
                      </span>
                      {s.state}
                    </div>
                  ))
                ) : (
                  <Empty>No telemetry reported</Empty>
                )}
              </section>
              <h2>Sync jobs · 24 hours</h2>
              <Numbers rows={data.jobs} />
            </>
          )}
          {["operations", "support", "moderation"].includes(tab) && (
            <section className="cc-panel">
              <div className="cc-flex">
                <h2>{tab === "operations" ? "Incidents" : "Cases"}</h2>
                <button
                  className="cc-btn cc-primary"
                  onClick={() =>
                    open({
                      title: "New case",
                      detail: tab,
                      input: { area: tab },
                      choices: [["create", "Create case"]],
                    })
                  }
                >
                  <Plus size={17} />
                  New case
                </button>
              </div>
              <select
                aria-label="Case filter"
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
              >
                {["active", "mine", "escalated", "resolved"].map((v) => (
                  <option key={v}>{v}</option>
                ))}
              </select>
              {!cases.length && <Empty>No cases in this view</Empty>}
              {cases.map((t) => (
                <div className="cc-row" key={t.id}>
                  <span>
                    {t.title}
                    <small>
                      {t.status} · {stamp(t.updated_at)} {t.mine && " · Yours"}
                    </small>
                  </span>
                  <b className={"cc-" + t.priority}>{t.priority}</b>
                  {(t.mine || ["open", "escalated"].includes(t.status)) && (
                    <button
                      className="cc-btn"
                      onClick={() =>
                        open({
                          title: t.title,
                          detail: "Opened " + stamp(t.created_at),
                          input: { id: t.id, version: String(t.version) },
                          ticket: t,
                          choices: !t.mine
                            ? [["claim", "Assign to me"]]
                            : t.status === "resolved"
                              ? [["case", "Read notes"]]
                              : [
                                  ["case", "Read notes"],
                                  ["note", "Add note"],
                                  ["escalate", "Escalate"],
                                  ["resolve", "Resolve"],
                                ],
                        })
                      }
                    >
                      {t.mine ? "Open" : "Claim"}
                    </button>
                  )}
                </div>
              ))}
            </section>
          )}
          {tab === "product" && (
            <>
              <Numbers rows={data.usage} />
              {data.pilot && (
                <section className="cc-panel">
                  <h2>UGC pilot · {data.pilot.enabled ? "On" : "Off"}</h2>
                  {(
                    [
                      "niche",
                      "active_application_cap",
                      "active_outreach_cap",
                    ] as const
                  ).map((k) => (
                    <div key={k} className="cc-row">
                      <span>
                        {pretty(k)}
                        <small>{data.pilot?.[k] ?? "Unset"}</small>
                      </span>
                      {pending.some(
                        (p) => p.kind === "pilot" && p.target === k,
                      ) ? (
                        <button
                          className="cc-btn"
                          onClick={() => go("approval")}
                        >
                          In review
                        </button>
                      ) : (
                        <button
                          className="cc-btn"
                          disabled={!canWrite}
                          onClick={() =>
                            open({
                              title: pretty(k),
                              detail:
                                "Current: " +
                                (data.pilot?.[k] ?? "Unset") +
                                " · Unset keeps the pilot gate closed.",
                              options:
                                k === "niche" ? data.pilot?.choices : undefined,
                              input: { kind: "pilot", target: k },
                              choices: [["propose", "Send for review"]],
                            })
                          }
                        >
                          Change
                        </button>
                      )}
                    </div>
                  ))}
                </section>
              )}
              <section className="cc-panel">
                <h2>AI receipts · 30 days</h2>
                {data.receipts?.length ? (
                  data.receipts.map((r, i) => (
                    <div key={i} className="cc-row">
                      <span>
                        {r.provider} · {r.model}
                        <small>
                          {r.requests} requests · {r.failures} failures ·{" "}
                          {r.tokens ?? "—"} tokens · {r.latency ?? "—"} ms avg.
                        </small>
                      </span>
                      {r.amount
                        ? r.currency + " " + r.amount
                        : "Cost unreported"}
                    </div>
                  ))
                ) : (
                  <Empty>No provider receipts reported</Empty>
                )}
              </section>
              <section className="cc-panel">
                <h2>Release controls</h2>
                {data.switches.map((s) => (
                  <div className="cc-row" key={s.code}>
                    <span>
                      {flags[s.code]}
                      <small>
                        {s.enabled ? "Allowed by switch" : "Paused"} ·{" "}
                        {data.environment}
                      </small>
                    </span>
                    {pending.some(
                      (p) => p.kind === "switch" && p.target === s.code,
                    ) ? (
                      <button className="cc-btn" onClick={() => go("approval")}>
                        In review
                      </button>
                    ) : (
                      <button
                        disabled={!canWrite}
                        className="cc-btn"
                        onClick={() =>
                          propose(
                            "switch",
                            s.code,
                            (s.enabled ? "Pause " : "Restore ") +
                              flags[s.code] +
                              " across " +
                              data.environment,
                            { value: String(!s.enabled) },
                          )
                        }
                      >
                        {s.enabled ? "Pause" : "Restore"}
                      </button>
                    )}
                  </div>
                ))}
              </section>
            </>
          )}
          {tab === "approval" && (
            <section className="cc-panel">
              <h2>Change requests</h2>
              {!data.proposals.length && <Empty>No requests</Empty>}
              {data.proposals.map((p) => {
                const detail =
                  pretty(p.target) +
                  " · " +
                  p.previous +
                  " → " +
                  p.desired +
                  (p.kind === "allowance" ? " (units/days)" : "");
                return (
                  <div key={p.id} className="cc-row">
                    <span>
                      {pretty(p.kind)} · {detail}
                      <small>
                        {p.name} · {stamp(p.created_at)} · {p.status}
                      </small>
                    </span>
                    {p.status === "pending" && (
                      <button
                        disabled={!canWrite}
                        className="cc-btn"
                        onClick={() =>
                          open({
                            title: pretty(p.kind),
                            detail: detail + " — " + p.reason,
                            input: { id: p.id },
                            choices: p.mine
                              ? [["cancel", "Withdraw request"]]
                              : [
                                  ["approve", "Approve"],
                                  ["decline", "Decline"],
                                ],
                          })
                        }
                      >
                        {p.mine ? "Withdraw" : "Review"}
                        <ArrowRight size={16} />
                      </button>
                    )}
                  </div>
                );
              })}
            </section>
          )}
          {tab === "security" && (
            <section className="cc-panel">
              <h2>Role assignments</h2>
              {data.access.map((g, i) => (
                <div className="cc-row" key={i}>
                  <span>
                    {g.name}
                    <small>{g.role}</small>
                  </span>
                  {g.revoked_at
                    ? "Revoked"
                    : g.expires_at
                      ? "Until " + stamp(g.expires_at)
                      : "Standing"}
                </div>
              ))}
            </section>
          )}
          {tab === "audit" && (
            <section className="cc-panel">
              <input
                aria-label="Filter recent events"
                placeholder="Filter recent events"
                value={term}
                onChange={(e) => setTerm(e.target.value)}
              />
              {data.audit
                .filter((a) =>
                  [a.action, a.target, a.name]
                    .join(" ")
                    .toLowerCase()
                    .includes(term.toLowerCase()),
                )
                .map((a) => (
                  <div className="cc-row" key={a.id}>
                    <span>
                      {pretty(a.action)} · {a.target}
                      <small>
                        {a.name} · {stamp(a.at)}
                      </small>
                    </span>
                    {a.outcome}
                  </div>
                ))}
            </section>
          )}
        </div>
      </main>
      {prompt && (
        <Sheet
          prompt={prompt}
          close={() => open()}
          busy={busy}
          error={error}
          submit={run}
          notes={notes}
        />
      )}
    </div>
  );
}
