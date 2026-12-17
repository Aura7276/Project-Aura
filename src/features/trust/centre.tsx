"use client";
import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Check,
  ShieldCheck,
  Mail,
  BadgeCheck,
  Flag,
  ArrowLeft,
  ChevronRight,
  LockKeyhole,
  MessagesSquare,
  UserRound,
  FileCheck2,
  X,
  ContactRound,
  BookOpen,
} from "lucide-react";
import { decisions, labels, type Trust, type Input } from "./model";
import { trustAction } from "./actions";
import "./trust.css";
type Prompt = { op: string; title: string; input: Input; hint?: string };
const tabs = ["Verification", "Reports & appeals", "Connections", "Feedback"];
const buttons: Record<string, string> = {
  report: "Send report",
  appeal: "Submit appeal",
  reply: "Send details",
  request: "Request review",
  feedback: "Share feedback",
  block: "Block outreach",
  unblock: "Unblock",
};
function Form({
  data,
  prompt,
  submit,
  close,
  error,
  busy,
}: {
  data: Trust;
  prompt: Prompt;
  submit: (input: Input) => void;
  close: () => void;
  error: string;
  busy: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    ref.current?.showModal();
  }, []);
  const { op, title, input, hint } = prompt;
  const [target, pick] = useState("");
  const message =
    op === "feedback"
      ? "What was it like working together?"
      : op === "appeal"
        ? "What should the reviewer reconsider?"
        : op === "request"
          ? "Context for your request"
          : "Details";
  return (
    <dialog
      ref={ref}
      aria-labelledby="tr-title"
      onCancel={(e) => {
        e.preventDefault();
        if (!busy) close();
      }}
    >
      <div className="tr-between">
        <h2 id="tr-title">{title}</h2>
        <button
          type="button"
          disabled={busy}
          onClick={close}
          aria-label="Close"
        >
          <X size={20} />
        </button>
      </div>
      {hint && <p>{hint}</p>}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          submit({
            ...input,
            ...Object.fromEntries(new FormData(e.currentTarget)),
          } as Input);
        }}
      >
        {op === "report" && (
          <>
            {!input.kind && (
              <>
                <label>
                  What happened?
                  <select name="kind">
                    {[
                      "account",
                      "campaign",
                      "message",
                      "portfolio",
                      "content",
                      "commercial",
                    ].map((k) => (
                      <option key={k} value={k}>
                        {k === "commercial"
                          ? "Commercial misconduct"
                          : k[0].toUpperCase() + k.slice(1)}
                      </option>
                    ))}
                  </select>
                </label>
                {!!data.contacts.length && (
                  <label>
                    Who’s involved?
                    <select
                      name="target"
                      value={target}
                      onChange={(e) => pick(e.target.value)}
                    >
                      <option value="">Use a reference</option>
                      {data.contacts.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </label>
                )}
                <label>
                  Link or reference {target && " (optional)"}
                  <input
                    name="reference"
                    maxLength={240}
                    required={!target}
                    placeholder="Profile, campaign or message reference"
                  />
                </label>
              </>
            )}
            <label>
              Reason
              <select name="category" required defaultValue="">
                <option disabled value="">
                  Choose a reason
                </option>
                {Object.entries(labels).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v}
                  </option>
                ))}
              </select>
            </label>
          </>
        )}
        {!["block", "unblock"].includes(op) && (
          <label>
            {message}
            <textarea
              required
              name="body"
              minLength={op === "feedback" ? 10 : 3}
              maxLength={op === "feedback" ? 800 : 1200}
              placeholder="Leave out passwords, payment data and ID numbers."
            />
          </label>
        )}
        {op === "feedback" && (
          <label className="tr-confirm">
            <input type="checkbox" required />
            This reflects my own experience and is free of incentives.
          </label>
        )}
        {error && <p role="alert">{error}</p>}
        <button className="tr-btn" disabled={busy}>
          {busy ? "Saving…" : buttons[op]}
        </button>
      </form>
    </dialog>
  );
}
function Seal() {
  return (
    <svg className="tr-seal" viewBox="0 0 330 240" aria-hidden="true">
      {Array.from({ length: 16 }, (_, i) => (
        <ellipse
          key={i}
          cx="165"
          cy="120"
          rx={80 + i * 6}
          ry={88 + i * 4}
          transform={"rotate(" + (i * 5 - 55) + " 165 120)"}
          fill="none"
          stroke="#d9ec93"
          strokeOpacity={0.52 - i * 0.029}
        />
      ))}
      <path
        d="M165 52Q193 72 221 75V116Q221 162 165 191Q109 162 109 116V75Q137 72 165 52"
        fill="#d9ec93"
      />
      <path
        d="m143 119 15 16 31-36"
        stroke="#193a30"
        fill="none"
        strokeWidth="7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
export function TrustCentre({
  initial,
  simulate,
}: {
  initial: Trust;
  simulate?: (op: string, input: Input, data: Trust) => Trust;
}) {
  const [data, setData] = useState(initial);
  const [tab, setTab] = useState(0);
  const [prompt, setPrompt] = useState<Prompt>();
  const [busy, wait] = useState(false);
  const [error, fail] = useState("");
  const [notice, announce] = useState("");
  const open = (p?: Prompt) => {
    setPrompt(p);
    fail("");
    announce("");
  };
  const report = () =>
    open({
      op: "report",
      title: "Report a concern",
      input: {},
      hint: "Only authorized reviewers can access your report.",
    });
  const pending = data.cases.filter((c) => c.next === "reply").length;
  async function submit(input: Input) {
    if (!prompt || busy) return;
    wait(true);
    fail("");
    try {
      const r = simulate
        ? simulate(prompt.op, input, data)
        : await trustAction(data.id, prompt.op, input);
      if (!r) throw Error();
      setData(r);
      open();
      if (["report", "appeal", "reply", "request"].includes(prompt.op))
        setTab(1);
      announce(
        prompt.op === "report"
          ? "Report received. Follow its progress here."
          : prompt.op === "appeal"
            ? "Sent for independent review."
            : "Saved.",
      );
    } catch {
      fail(
        "Unable to save. Check for an existing request, refresh and try again.",
      );
    } finally {
      wait(false);
    }
  }
  const link =
    data.kind === "creator"
      ? "/creator/socials"
      : data.kind === "brand"
        ? "/brand/verification?w=" + data.id
        : "/agency/profile?w=" + data.id;
  return (
    <main className="trust">
      <header>
        {simulate ? (
          <span>AURA</span>
        ) : (
          <Link href="/workspaces">
            <ArrowLeft size={16} />
            Workspaces
          </Link>
        )}
        <span>{data.name}</span>
      </header>
      <section className="tr-hero">
        <div>
          <span className="tr-kicker">
            <ShieldCheck size={15} /> AURA · SAFETY
          </span>
          <h1>Trust Centre</h1>
          <button className="tr-btn" onClick={report}>
            <Flag size={16} />
            Report a concern
          </button>
        </div>
        <Seal />
      </section>
      {data.restricted && (
        <p role="alert">
          New commercial activity is restricted. See Reports &amp; appeals for
          your options.
        </p>
      )}
      <nav aria-label="Trust Centre">
        {tabs.map((name, i) => (
          <button
            aria-current={tab === i ? "page" : undefined}
            key={name}
            onClick={() => {
              setTab(i);
              announce("");
            }}
          >
            {name}
            {i === 1 && pending > 0 ? " (" + pending + ")" : ""}
          </button>
        ))}
      </nav>
      <div role="status">{notice}</div>
      <div className="tr-grid">
        <section>
          {tab === 0 && (
            <>
              <div className="tr-between">
                <h2>Verification</h2>
                {!simulate && (
                  <Link className="tr-link" href={link}>
                    Manage <ArrowUpRight size={15} />
                  </Link>
                )}
              </div>
              {data.checks.map((c, i) => {
                const Icon =
                  c.label === "Email"
                    ? Mail
                    : c.label === "Identity"
                      ? UserRound
                      : c.label === "Professional"
                        ? FileCheck2
                        : BadgeCheck;
                const verified = c.status === "verified";
                return (
                  <div className="tr-row" key={i}>
                    <div className="tr-icon">
                      <Icon size={19} />
                    </div>
                    <div className="tr-grow">
                      <strong>{c.label}</strong>
                      <small>{c.detail}</small>
                    </div>
                    {c.available &&
                    [
                      "not requested",
                      "expired",
                      "revoked",
                      "rejected",
                    ].includes(c.status) ? (
                      <button
                        className="tr-link"
                        onClick={() =>
                          open({
                            op: "request",
                            input: { kind: c.label.toLowerCase() },
                            title: c.label + " verification",
                            hint: "Use your approved evidence provider. Keep documents out of this message.",
                          })
                        }
                      >
                        Request review
                      </button>
                    ) : (
                      <span className={"tr-pill " + (verified ? "tr-ok" : "")}>
                        {verified && <Check size={13} />}
                        {c.status.replaceAll("_", " ")}
                      </span>
                    )}
                  </div>
                );
              })}
              {data.kind === "creator" && !simulate && (
                <Link className="tr-row tr-link" href={link}>
                  Social accounts
                  <ChevronRight size={16} />
                </Link>
              )}
            </>
          )}
          {tab === 1 && (
            <>
              <h2>Reports &amp; appeals</h2>
              {!data.cases.length && (
                <div className="tr-empty">
                  <ShieldCheck />
                  No reports or decisions yet.
                </div>
              )}
              {data.cases.map((c) => (
                <details
                  className="tr-case"
                  key={c.id}
                  open={c.next === "reply"}
                >
                  <summary>
                    {c.mine ? "Your " : "Received "}
                    {c.kind}{" "}
                    {c.category === "verification"
                      ? "check"
                      : c.mine
                        ? "report"
                        : "notice"}{" "}
                    · {labels[c.category] ?? c.category}
                    <small>
                      {c.decision && c.state !== "appealed"
                        ? decisions[c.decision]
                        : c.state}{" "}
                      ·{" "}
                      {new Date(c.updated_at).toLocaleDateString("en-GB", {
                        timeZone: "Asia/Kolkata",
                      })}
                    </small>
                  </summary>
                  <small>Case {c.id}</small>
                  {c.notice && <p>{c.notice}</p>}
                  {c.next && (
                    <button
                      className="tr-btn"
                      onClick={() =>
                        open({
                          op: c.next!,
                          title:
                            c.next === "reply"
                              ? "Add information"
                              : "Appeal decision",
                          input: { id: c.id },
                          hint:
                            c.next === "appeal"
                              ? "A different reviewer will consider your appeal."
                              : (c.notice ?? ""),
                        })
                      }
                    >
                      {c.next === "reply"
                        ? "Add information"
                        : "Appeal decision"}
                    </button>
                  )}
                </details>
              ))}
            </>
          )}
          {tab === 2 && (
            <>
              <h2>Connections</h2>
              <p>
                Blocking stops new invitations and enquiries. Existing
                commitments stay in place.
              </p>
              {[
                ...data.blocked,
                ...data.contacts.filter(
                  (x) => !data.blocked.some((b) => b.id === x.id),
                ),
              ].map((c) => {
                const blocked = data.blocked.some((b) => b.id === c.id);
                return (
                  <div className="tr-row" key={c.id}>
                    <ContactRound />
                    <strong className="tr-grow">{c.name}</strong>
                    {data.kind === "creator" && data.owner && (
                      <button
                        className="tr-link"
                        onClick={() =>
                          open({
                            op: blocked ? "unblock" : "block",
                            title:
                              (blocked ? "Unblock " : "Block ") + c.name + "?",
                            input: { target: c.id },
                            hint: blocked
                              ? "This Brand can contact you again."
                              : "This Brand won’t be able to send new invitations or enquiries.",
                          })
                        }
                      >
                        {blocked ? "Unblock" : "Block"}
                      </button>
                    )}
                  </div>
                );
              })}
              {!data.blocked.length && !data.contacts.length && (
                <div className="tr-empty">
                  <ContactRound />
                  No connections to display.
                </div>
              )}
            </>
          )}
          {tab === 3 && (
            <>
              <h2>Collaboration feedback</h2>
              {data.eligible.map((x) => (
                <div className="tr-row" key={x.id}>
                  <span>
                    {x.name}
                    <small>Completed · {x.id.slice(0, 8)}</small>
                  </span>
                  <button
                    className="tr-link"
                    onClick={() =>
                      open({
                        op: "feedback",
                        title: "Review " + x.name,
                        input: { target: x.id },
                        hint: "Shared privately with the other workspace.",
                      })
                    }
                  >
                    Write feedback
                  </button>
                </div>
              ))}
              {data.feedback.map((x, i) => (
                <article key={i} className="tr-case">
                  <strong>
                    {x.mine ? "For " : "From "}
                    {x.name}
                  </strong>
                  <p>{x.body}</p>
                  {!x.mine && (
                    <button
                      className="tr-link"
                      onClick={() =>
                        open({
                          op: "report",
                          title: "Report feedback",
                          input: { kind: "review", reference: x.id },
                        })
                      }
                    >
                      Report feedback
                    </button>
                  )}
                </article>
              ))}
              {!data.feedback.length && !data.eligible.length && (
                <div className="tr-empty">
                  <MessagesSquare />
                  Feedback opens after a collaboration is completed.
                </div>
              )}
            </>
          )}
        </section>
        <aside>
          <h2>
            <LockKeyhole size={18} />
            Good to know
          </h2>
          <details open>
            <summary>What does a badge mean?</summary>
            <p>
              Each check covers one detail. Social ownership alone can’t confirm
              audience quality or guarantee results.
            </p>
          </details>
          <details>
            <summary>Spot a suspicious offer</summary>
            <p>
              Never pay a fee or deposit to get work. Keep a record of terms and
              messages if you move off AURA.
            </p>
          </details>
          <details>
            <summary>Content &amp; consent</summary>
            <p>
              Get permission before using someone’s work, face or voice.
              Disclose sponsorships and realistic AI edits that could mislead.
            </p>
          </details>
          <details>
            <summary>After a report</summary>
            <p>
              A reviewer may ask for context. You can follow updates and appeal
              eligible decisions here for free.
            </p>
          </details>
          <small>
            <BookOpen size={14} /> {data.policy}
          </small>
        </aside>
      </div>
      {prompt && (
        <Form
          data={data}
          prompt={prompt}
          close={() => open()}
          submit={submit}
          error={error}
          busy={busy}
        />
      )}
    </main>
  );
}
