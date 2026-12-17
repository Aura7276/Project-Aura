"use client";
import { useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  ChevronRight,
  Shield,
  ArrowDownToLine,
  ClipboardList,
  SlidersHorizontal,
  Link2,
  Headphones,
  UserRound,
  Plus,
  LockKeyhole,
  History,
  Check,
  Inbox,
} from "lucide-react";
import { Back, Messages, Dialog, Body } from "./common";
import { accountAction } from "./actions";
import {
  help,
  rights,
  closing,
  subjects,
  purposes,
  optional,
  grants,
  destinations,
  stamp,
  type Account,
  type Result,
  type Input,
} from "./model";
const pages = [
  ["Preferences", SlidersHorizontal],
  ["Sharing & access", Link2],
  ["Data rights", ClipboardList],
  ["Account closure", UserRound],
  ["My requests", Headphones],
] as const;
type Prompt = {
  op: string;
  title: string;
  description?: string;
  input: Input;
  label: string;
};
function Request({ data, category }: { data: Account; category: string }) {
  const [kind, setKind] = useState(category);
  const choices = destinations(data, kind);
  return (
    <>
      {category in help ? (
        <>
          <label>
            Category
            <select
              name="category"
              value={kind}
              onChange={(e) => setKind(e.target.value)}
            >
              {Object.entries(help).map(([key, v]) => (
                <option key={key} value={key}>
                  {v}
                </option>
              ))}
            </select>
          </label>
          <label>
            Subject
            <input required minLength={3} maxLength={100} name="title" />
          </label>
        </>
      ) : (
        <input type="hidden" name="title" value={subjects[category]} />
      )}
      {(choices.length > 0 || kind === "close") && (
        <label>
          Workspace
          <select name="workspace" required={kind === "close"} defaultValue="">
            <option value="">
              {kind === "close" ? "Choose a workspace" : "Personal"}
            </option>
            {choices.map((w) => (
              <option key={w.id} value={w.id}>
                {w.name} · {w.kind}
              </option>
            ))}
          </select>
        </label>
      )}
      <Body
        label={kind in closing ? "Scope or instructions" : "How can we help?"}
      />
      {kind in closing && (
        <label className="care-confirm">
          <input name="confirm" type="checkbox" required value={kind} />I
          confirm this{" "}
          {kind === "close" ? "workspace closure" : "personal account"} request.
        </label>
      )}
    </>
  );
}
export function Centre({
  initial,
  support = false,
  simulate,
}: {
  initial: Account;
  support?: boolean;
  simulate?: (op: string, input: Input, data: Account) => Result;
}) {
  const [data, set] = useState(initial);
  const [tab, change] = useState(support ? 4 : 0);
  const [modal, show] = useState<Prompt>();
  const [busy, wait] = useState(false);
  const [error, fail] = useState("");
  const [notice, say] = useState("");
  const [filter, select] = useState("all");
  const live = !simulate;
  const open = (p?: Prompt) => {
    fail("");
    say("");
    show(p);
  };
  const create = (category: string) =>
    open({
      op: "create",
      input: { category },
      title: category in help ? "New support ticket" : subjects[category],
      description:
        category in closing
          ? "This starts a review. Nothing is removed immediately. Agreements, disputes and required records may need to be kept."
          : undefined,
      label: "Submit request",
    });
  const tickets = data.tickets.filter(
    (t) =>
      filter === "all" ||
      (filter === "open" ? t.status !== "resolved" : t.status === "resolved"),
  );
  const thread =
    modal?.op === "thread"
      ? data.tickets.find((t) => t.id === modal.input.id)
      : null;
  async function run(op: string, input: Input) {
    wait(true);
    fail("");
    try {
      const result = simulate
        ? simulate(op, input, data)
        : await accountAction(op, input);
      if (!result) throw Error();
      if ("download" in result) {
        const url = URL.createObjectURL(
          new Blob([JSON.stringify(result.download, null, 2)], {
            type: "application/json",
          }),
        );
        const a = document.createElement("a");
        a.href = url;
        a.download = "aura-personal-summary.json";
        a.click();
        setTimeout(() => URL.revokeObjectURL(url), 30000);
      } else set(result);
      open();
      if (op === "create") {
        change(4);
        select("all");
      }
      say(
        op === "create"
          ? "Request received. Track replies here."
          : op === "export"
            ? "Download started. Keep this file private."
            : "Saved.",
      );
    } catch {
      fail(
        "Unable to save. Refresh to check for an existing request or changed permissions.",
      );
    } finally {
      wait(false);
    }
  }
  return (
    <main className="care">
      <header className="care-line">
        {live ? <Back /> : <strong>AURA</strong>}
        <span>{data.name}</span>
      </header>
      <div className="care-layout">
        <aside>
          <div className="care-mark">
            <Shield size={17} /> Privacy & support
          </div>
          <nav aria-label="Privacy and support">
            {pages.map(([name, Icon], i) => (
              <button
                key={name}
                aria-current={tab === i ? "page" : undefined}
                onClick={() => {
                  change(i);
                  say("");
                }}
              >
                <Icon size={17} />
                {name}
                {i === 4 &&
                  data.tickets.some((t) => t.status === "waiting") && (
                    <i aria-label="Reply received" />
                  )}
              </button>
            ))}
          </nav>
          {live && (
            <div className="care-shortcuts">
              <Link href="/security">
                Account security <ArrowUpRight size={14} />
              </Link>
              <Link href="/trust">
                Trust Centre <ArrowUpRight size={14} />
              </Link>
              <Link href="/support">
                Help Centre <ArrowUpRight size={14} />
              </Link>
            </div>
          )}
        </aside>
        <section className="care-body">
          <div className="care-line">
            <h1>{pages[tab][0]}</h1>
            {tab === 4 && (
              <button className="care-btn" onClick={() => create("technical")}>
                <Plus size={16} />
                New ticket
              </button>
            )}
          </div>
          <div role="status">{notice}</div>
          {tab === 0 && (
            <>
              <div className="care-hero">
                <div>
                  <span>
                    <LockKeyhole size={15} /> Personal settings
                  </span>
                  <h2>
                    Your data,
                    <br />
                    <em>your choice.</em>
                  </h2>
                  <button onClick={() => change(2)}>
                    Explore data rights <ChevronRight size={16} />
                  </button>
                </div>
                <svg viewBox="0 0 260 220" aria-hidden="true">
                  {Array.from({ length: 19 }, (_, i) => (
                    <rect
                      key={i}
                      x={43 + i * 2.9}
                      y={22 + i * 2.9}
                      width={174 - i * 5.8}
                      height={174 - i * 5.8}
                      rx={50 - i}
                      transform={"rotate(" + (i * 4 - 28) + " 130 109)"}
                      fill="none"
                      stroke="#d9ec93"
                      opacity={0.24 + 0.036 * i}
                    />
                  ))}
                  <circle cx="130" cy="109" r="19" fill="#d9ec93" />
                </svg>
              </div>
              <h2>Optional permissions</h2>
              {data.choices
                .filter((c) => optional.includes(c.purpose))
                .map((c) => (
                  <div className="care-row" key={c.purpose}>
                    <div>
                      <strong>{purposes[c.purpose]}</strong>
                      <p>{c.body}</p>
                    </div>
                    <button
                      className="care-toggle"
                      aria-label={purposes[c.purpose]}
                      role="switch"
                      aria-checked={c.enabled}
                      onClick={() =>
                        open({
                          op: "choice",
                          title: purposes[c.purpose],
                          description: c.body + " · Version " + c.version,
                          input: {
                            purpose: c.purpose,
                            version: c.version,
                            enabled: String(!c.enabled),
                          },
                          label: c.enabled ? "Withdraw permission" : "Allow",
                        })
                      }
                    >
                      <span />
                    </button>
                  </div>
                ))}
              {data.choices
                .filter((c) => !optional.includes(c.purpose))
                .map((c) => (
                  <details key={c.purpose}>
                    <summary>
                      {purposes[c.purpose]} · {c.version}
                    </summary>
                    <p>{c.body}</p>
                    <small>Effective {stamp(c.effective)}</small>
                    {!c.enabled && (
                      <button
                        className="care-btn"
                        onClick={() =>
                          open({
                            op: "choice",
                            title: purposes[c.purpose],
                            description: c.body,
                            input: {
                              purpose: c.purpose,
                              version: c.version,
                              enabled: "true",
                            },
                            label: "Acknowledge",
                          })
                        }
                      >
                        Acknowledge
                      </button>
                    )}
                  </details>
                ))}
              <details>
                <summary>
                  <History size={16} />
                  Permission history
                </summary>
                {!data.history.length && <p>No recorded changes.</p>}
                {data.history.map((h, i) => (
                  <div className="care-row" key={i}>
                    <div>
                      {purposes[h.purpose]} · v{h.version}
                      <small>{stamp(h.at)}</small>
                    </div>
                    {h.enabled
                      ? optional.includes(h.purpose)
                        ? "Allowed"
                        : "Acknowledged"
                      : "Withdrawn"}
                  </div>
                ))}
              </details>
            </>
          )}
          {tab === 1 && (
            <>
              <p>
                Review connected accounts, sharing links and saved AI
                preferences for workspaces you own.
              </p>
              {data.grants.length === 0 && (
                <div className="care-empty">
                  <Link2 />
                  No active connections or grants to display.
                </div>
              )}
              {data.grants.map((g) => (
                <div key={g.op + g.id} className="care-row">
                  <div>
                    <strong>{g.label}</strong>
                    <small>
                      {data.spaces.find((x) => x.id === g.workspace)?.name} ·{" "}
                      {g.detail}
                    </small>
                  </div>
                  <button
                    className="care-link"
                    onClick={() =>
                      open({
                        op: g.op,
                        input: { workspace: g.workspace, id: g.id },
                        title: grants[g.op] + " · " + g.label,
                        description:
                          g.op === "memory"
                            ? "Remove these saved preferences for this workspace. Conversations stay in place."
                            : g.op === "disconnect"
                              ? "Stop new syncs. Existing history and visibility settings stay in place."
                              : "This changes future access. Copies already downloaded cannot be recalled.",
                        label: grants[g.op],
                      })
                    }
                  >
                    {grants[g.op]}
                  </button>
                </div>
              ))}
              {live &&
                data.spaces
                  .filter((w) => w.open && w.owner && w.kind !== "agency")
                  .map((w) => (
                    <div className="care-row" key={w.id}>
                      <strong>{w.name}</strong>
                      <div className="care-tools">
                        {w.kind === "creator" ? (
                          <>
                            <Link href="/creator/profile/privacy">
                              Profile visibility
                            </Link>
                            <Link href="/creator/socials">Social accounts</Link>
                            <Link href="/creator/ai">AI memory</Link>
                          </>
                        ) : (
                          <Link href={"/brand/assistant/settings?w=" + w.id}>
                            AI settings
                          </Link>
                        )}
                      </div>
                    </div>
                  ))}
            </>
          )}
          {tab === 2 && (
            <>
              <div className="care-panel">
                <h2>Personal summary</h2>
                <p>
                  Download your account details and permission history as JSON.
                  For additional records, request access below.
                </p>
                <button
                  className="care-btn"
                  onClick={() =>
                    open({
                      op: "export",
                      input: {},
                      title: "Download personal summary?",
                      description:
                        "The file contains personal information. Use a private device.",
                      label: "Download JSON",
                    })
                  }
                >
                  <ArrowDownToLine size={16} />
                  Download summary
                </button>
              </div>
              <details>
                <summary>What information is stored?</summary>
                <p>
                  Account details include your contact and registration
                  information. Workspace records may include social metrics,
                  unpublished drafts, AI context, verification evidence,
                  agreements, payments and support history.
                </p>
              </details>
              <h2>Privacy requests</h2>
              {Object.entries(rights).map(([k, title]) => (
                <button className="care-row" key={k} onClick={() => create(k)}>
                  {title}
                  <ChevronRight size={16} />
                </button>
              ))}
            </>
          )}
          {tab === 3 && (
            <>
              <p>
                Personal accounts and organization workspaces are reviewed
                separately. To hide your profile now, go to Sharing &amp;
                access.
              </p>
              {Object.entries(closing)
                .filter(
                  ([k]) => k !== "close" || destinations(data, k).length > 0,
                )
                .map(([k, title]) => (
                  <button
                    className="care-row"
                    key={k}
                    onClick={() => create(k)}
                  >
                    <div>
                      <strong>{title}</strong>
                      <small>
                        {k === "close"
                          ? "Brand or Agency workspace only"
                          : k === "delete"
                            ? "Request permanent removal"
                            : "Request a temporary pause"}
                      </small>
                    </div>
                    <ChevronRight size={16} />
                  </button>
                ))}
            </>
          )}
          {tab === 4 && (
            <>
              <div className="care-tools">
                {["all", "open", "resolved"].map((f) => (
                  <button
                    aria-pressed={f === filter}
                    key={f}
                    onClick={() => select(f)}
                  >
                    {f}
                  </button>
                ))}
              </div>
              {!tickets.length && (
                <div className="care-empty">
                  <Inbox />
                  No requests in this view.
                </div>
              )}
              {tickets.map((t) => (
                <button
                  className="care-row"
                  key={t.id}
                  onClick={() =>
                    open({
                      op: "thread",
                      title: t.title,
                      input: { id: t.id, revision: String(t.revision) },
                      label: "Send reply",
                    })
                  }
                >
                  <div>
                    <strong>{t.title}</strong>
                    <small>
                      {subjects[t.category]} · {stamp(t.updated)}
                    </small>
                  </div>
                  <span className="care-pill">{t.status}</span>
                </button>
              ))}
            </>
          )}
        </section>
      </div>
      {modal && (
        <Dialog title={modal.title} close={() => open()} busy={busy}>
          {modal.description && <p>{modal.description}</p>}
          {thread && <Messages record={thread} />}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const op =
                (e.nativeEvent as SubmitEvent).submitter?.getAttribute(
                  "value",
                ) || modal.op;
              if (
                op === "escalate" &&
                String(new FormData(e.currentTarget).get("body") ?? "").trim()
                  .length < 3
              ) {
                fail("Add a short reason for escalation.");
                return;
              }
              run(op, {
                ...modal.input,
                ...Object.fromEntries(new FormData(e.currentTarget)),
              } as Input);
            }}
          >
            {modal.op === "create" && (
              <Request data={data} category={modal.input.category} />
            )}
            {thread && (
              <>
                {thread.status !== "resolved" && <Body label="Your reply" />}
                {thread.status === "resolved" && !thread.rating && (
                  <label>
                    How was your experience?
                    <select name="rating" required defaultValue="">
                      <option value="" disabled>
                        Select rating
                      </option>
                      {[5, 4, 3, 2, 1].map((n) => (
                        <option key={n} value={n}>
                          {n} / 5
                        </option>
                      ))}
                    </select>
                  </label>
                )}
                {thread.rating && <p>Rated {thread.rating} / 5</p>}
                {thread.status === "resolved" && (
                  <label>
                    For escalation only
                    <textarea
                      name="body"
                      minLength={3}
                      maxLength={2000}
                      placeholder="What still needs attention?"
                    />
                  </label>
                )}
              </>
            )}
            {error && <p role="alert">{error}</p>}
            <div className="care-tools">
              {thread?.status === "resolved" ? (
                thread.rating ? null : (
                  <button disabled={busy} value="rate" className="care-btn">
                    Send rating
                  </button>
                )
              ) : (
                <button
                  disabled={busy}
                  value={thread ? "reply" : modal.op}
                  className="care-btn"
                >
                  <Check size={16} />
                  {modal.label}
                </button>
              )}
              {thread && thread.status !== "escalated" && (
                <button
                  disabled={busy}
                  formNoValidate={thread.status === "resolved"}
                  value="escalate"
                  className="care-link"
                >
                  Escalate
                </button>
              )}
            </div>
          </form>
        </Dialog>
      )}
    </main>
  );
}
