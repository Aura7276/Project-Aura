"use client";
import { useState } from "react";
import { Back, Body, Messages, Dialog } from "./common";
import {
  subjects,
  stamp,
  guidance,
  inventory,
  type DeskResult,
  type Entry,
  type Input,
  type Queue,
  type Thread,
} from "./model";
import { staffAction } from "./actions";
export function Desk({
  simulate,
}: {
  simulate?: (op: string, input: Input) => DeskResult;
}) {
  const [data, set] = useState<Queue>();
  const [reason, purpose] = useState("");
  const [thread, read] = useState<Thread>();
  const [record, edit] = useState<Entry | null>();
  const [kind, pick] = useState("processing");
  const [register, go] = useState(false);
  const [busy, wait] = useState(false);
  const [error, fail] = useState("");
  const [op, select] = useState("respond");
  async function run(action: string, input: Input = {}) {
    wait(true);
    fail("");
    try {
      const result = simulate
        ? simulate(action, input)
        : await staffAction(action, { reason, ...input });
      if (!result) throw Error();
      if ("thread" in result) {
        const { id, revision, status } = result.thread;
        set((current) =>
          current
            ? {
                ...current,
                queue: current.queue.map((item) =>
                  item.id === id ? { ...item, revision, status } : item,
                ),
              }
            : current,
        );
        read(result.thread);
        select("respond");
      } else {
        set(result);
        read(undefined);
        edit(undefined);
      }
    } catch {
      read(undefined);
      edit(undefined);
      set(undefined);
      go(false);
      fail(
        "Unavailable. Check the record, permissions and recent MFA before retrying.",
      );
    } finally {
      wait(false);
    }
  }
  const queue = data?.queue ?? [];
  const records = data?.records ?? [];
  const latest = records.filter(
    (r, i) => records.findIndex((x) => x.id === r.id) === i,
  );
  const close = () => {
    read(undefined);
    edit(undefined);
    fail("");
  };
  const warning = error && <p role="alert">{error}</p>;
  return (
    <main className="care care-desk">
      {!simulate && <Back desk />}
      <h1>Support &amp; governance</h1>
      {!data ? (
        <form
          className="care-panel"
          onSubmit={(e) => {
            e.preventDefault();
            run("read");
          }}
        >
          <label>
            Access purpose
            <input
              required
              minLength={3}
              maxLength={300}
              value={reason}
              onChange={(e) => purpose(e.target.value)}
              placeholder="Task or investigation reference"
            />
          </label>
          <button disabled={busy} className="care-btn">
            Open desk
          </button>
        </form>
      ) : (
        <>
          <div className="care-tools">
            <button aria-pressed={!register} onClick={() => go(false)}>
              Inbox · {queue.length}
            </button>
            {data.areas.includes("governance") && (
              <button aria-pressed={register} onClick={() => go(true)}>
                Registers
              </button>
            )}
            <button disabled={busy} onClick={() => run("read")}>
              Refresh
            </button>
            <button
              disabled={busy}
              onClick={() => {
                set(undefined);
                purpose("");
                go(false);
              }}
            >
              End review
            </button>
          </div>
          {register ? (
            <>
              <div className="care-line">
                <h2>Records</h2>
                <button
                  className="care-btn"
                  onClick={() => {
                    edit(null);
                    pick("processing");
                  }}
                >
                  Add record
                </button>
              </div>
              {latest.map((x) => (
                <button
                  key={x.id}
                  className="care-row"
                  onClick={() => {
                    edit(x);
                    pick(x.kind);
                  }}
                >
                  <div>
                    {x.title}
                    <small>
                      {inventory[x.kind]} · {x.responsible} · v{x.revision}
                    </small>
                  </div>
                  <span className="care-pill">{x.state}</span>
                </button>
              ))}
              {!latest.length && <p>No recorded evidence or plans yet.</p>}
            </>
          ) : (
            <>
              {!queue.length && (
                <div className="care-empty">
                  No assigned or available requests.
                </div>
              )}
              {queue.map((t) => (
                <button
                  className="care-row"
                  disabled={busy}
                  key={t.id}
                  onClick={() =>
                    run("claim", { id: t.id, revision: String(t.revision) })
                  }
                >
                  <div>
                    <strong>{subjects[t.category]}</strong>
                    <small>
                      {t.priority} · {t.id.slice(0, 8)} · {stamp(t.created)}
                    </small>
                    {t.due && <small>Target · {stamp(t.due)}</small>}
                  </div>
                  <span className="care-link">
                    {t.status === "assigned" || t.status === "waiting"
                      ? "Open"
                      : "Assign to me"}
                  </span>
                </button>
              ))}
            </>
          )}
        </>
      )}
      {!thread && record === undefined && warning}
      {thread && (
        <Dialog busy={busy} close={close} title={thread.title}>
          <Messages record={thread} />
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const payload = {
                ...Object.fromEntries(new FormData(e.currentTarget)),
                id: thread.id,
                revision: String(thread.revision),
              } as Input;
              if (payload.due)
                payload.due = new Date(payload.due).toISOString();
              run(op, payload);
            }}
          >
            <label>
              Next action
              <select value={op} onChange={(e) => select(e.target.value)}>
                <option value="respond">Reply to customer</option>
                <option value="resolve">Send resolution</option>
                <option value="schedule">Set response target</option>
                {!["privacy", "security"].includes(thread.area) && (
                  <option value="route">Transfer to specialist</option>
                )}
              </select>
            </label>
            {op === "route" ? (
              <label>
                Specialist
                <select name="area">
                  {[
                    "privacy",
                    "security",
                    "finance",
                    "moderation",
                    "verification",
                  ]
                    .filter((x) => x !== thread.area)
                    .map((x) => (
                      <option key={x}>{x}</option>
                    ))}
                </select>
              </label>
            ) : op === "schedule" ? (
              <label>
                Target in your local time
                <input type="datetime-local" required name="due" />
              </label>
            ) : (
              <Body label="Customer-visible response" />
            )}
            {op === "resolve" && (
              <label className="care-confirm">
                <input required type="checkbox" />I verified the outcome.
                Closing this ticket does not execute a data request.
              </label>
            )}
            {warning}
            <button disabled={busy} className="care-btn">
              {op === "respond"
                ? "Send response"
                : op === "resolve"
                  ? "Resolve ticket"
                  : "Apply"}
            </button>
          </form>
        </Dialog>
      )}
      {record !== undefined && (
        <Dialog
          title={record ? "Update record" : "New record"}
          busy={busy}
          close={close}
        >
          <form
            onSubmit={(e) => {
              e.preventDefault();
              run("record", {
                ...Object.fromEntries(new FormData(e.currentTarget)),
                kind,
                ...(record
                  ? { id: record.id, revision: String(record.revision) }
                  : {}),
              } as Input);
            }}
          >
            <label>
              Register
              <select
                disabled={!!record}
                value={kind}
                onChange={(e) => pick(e.target.value)}
              >
                {Object.entries(inventory).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Title
              <input
                name="title"
                defaultValue={record?.title}
                required
                minLength={3}
                maxLength={100}
              />
            </label>
            <label>
              Responsible owner
              <input
                name="responsible"
                required
                defaultValue={record?.responsible}
                minLength={2}
                maxLength={100}
              />
            </label>
            <label>
              Classification
              <select
                name="classification"
                defaultValue={record?.classification ?? "Restricted"}
              >
                {["Public", "Internal", "Confidential", "Restricted"].map(
                  (x) => (
                    <option key={x}>{x}</option>
                  ),
                )}
              </select>
            </label>
            <label>
              {guidance[kind]}
              <textarea
                required
                name="body"
                defaultValue={record?.body}
                minLength={3}
                maxLength={2000}
              />
            </label>
            <label>
              Status
              <select name="state" defaultValue={record?.state}>
                {["planned", "open", "review", "evidenced", "closed"].map(
                  (x) => (
                    <option key={x}>{x}</option>
                  ),
                )}
              </select>
            </label>
            <label>
              Evidence reference for completed work
              <input
                name="evidence"
                defaultValue={record?.evidence ?? ""}
                maxLength={250}
              />
            </label>
            <label>
              Review date
              <input
                name="review"
                type="date"
                defaultValue={record?.review ?? ""}
              />
            </label>
            {record && (
              <details>
                <summary>Prior versions</summary>
                {records
                  .filter((x) => x.id === record.id)
                  .map((x) => (
                    <p key={x.revision}>
                      v{x.revision} · {x.state} · {stamp(x.at)} · {x.body} ·{" "}
                      {x.evidence}
                    </p>
                  ))}
              </details>
            )}
            {warning}
            <button className="care-btn" disabled={busy}>
              Save version
            </button>
          </form>
        </Dialog>
      )}
    </main>
  );
}
