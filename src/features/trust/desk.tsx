"use client";
import { useState } from "react";
import Link from "next/link";
import { reviewAction } from "./actions";
import {
  reviewChoices,
  labels,
  type Review,
  type Item,
  type Input,
} from "./model";
export function Desk({
  area,
  initial,
  simulate,
}: {
  area: string;
  initial: Item[];
  simulate?: (op: string, input: Input) => Review;
}) {
  const [data, set] = useState<Review>({ queue: initial });
  const [busy, wait] = useState(false);
  const [error, fail] = useState(false);
  async function run(action: string, input: Input) {
    wait(true);
    fail(false);
    try {
      const result = simulate
        ? simulate(action, input)
        : await reviewAction(area, action, input);
      if (!result) {
        fail(true);
        return;
      }
      set(result);
    } catch {
      fail(true);
    } finally {
      wait(false);
    }
  }
  const d = "detail" in data ? data.detail : null;
  return (
    <main className="trust">
      <header>
        {simulate ? (
          <span>Control Centre</span>
        ) : (
          <Link href="/admin">← Control Centre</Link>
        )}
        <span>{area}</span>
      </header>
      <h1>Safety reviews</h1>
      {error && (
        <p role="alert">
          Review unavailable. Check the record, your permissions and recent MFA.
        </p>
      )}
      {d && (
        <section className="tr-panel">
          <button
            className="tr-link"
            disabled={busy}
            onClick={() => run("read", {})}
          >
            ← Return to queue
          </button>
          <h2>
            {d.kind} · {labels[d.category] ?? d.category}
          </h2>
          <small>
            {d.policy} · {d.id}
          </small>
          <p>{d.details}</p>
          {d.target && <p>Subject · {d.target}</p>}
          {d.reference && <p>Reference · {d.reference}</p>}
          {d.feedback && <blockquote>{d.feedback}</blockquote>}
          {d.issuer && <p>Attestation · {d.issuer}</p>}
          {d.notice && <p>Prior notice · {d.notice}</p>}
          {d.appeal && <p>Appeal · {d.appeal}</p>}
          <details>
            <summary>Review history</summary>
            {d.history.map((h, i) => (
              <p key={i}>
                {h.action} · {h.text}
              </p>
            ))}
          </details>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const values = Object.fromEntries(
                new FormData(e.currentTarget),
              ) as Input;
              const op =
                values.decision === "ask"
                  ? "ask"
                  : d.state === "appealed"
                    ? "resolve"
                    : "decide";
              run(op, { ...values, id: d.id, revision: String(d.revision) });
            }}
          >
            <label>
              Action
              <select required name="decision" defaultValue="">
                <option value="" disabled>
                  Select action
                </option>
                {d.state !== "appealed" && (
                  <option value="ask">Request information</option>
                )}
                {reviewChoices(d).map(([value, title]) => (
                  <option key={value} value={value}>
                    {title}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Internal reasoning
              <textarea minLength={3} maxLength={500} required name="reason" />
            </label>
            <label>
              Notice for the affected party
              <textarea
                name="notice"
                minLength={3}
                maxLength={500}
                placeholder="Omit private details and reporter identity"
                required
              />
            </label>
            <label className="tr-confirm">
              <input type="checkbox" required />I reviewed the evidence and
              checked the notice.
            </label>
            <button className="tr-btn" disabled={busy}>
              Record decision
            </button>
          </form>
        </section>
      )}
      {"queue" in data &&
        (!data.queue.length ? (
          <p>No reviews waiting.</p>
        ) : (
          data.queue.map((x) => (
            <details className="tr-panel" key={x.id}>
              <summary>
                {x.kind} · {labels[x.category] ?? x.category} · {x.state}
              </summary>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  run("open", {
                    id: x.id,
                    revision: String(x.revision),
                    reason: String(new FormData(e.currentTarget).get("reason")),
                  });
                }}
              >
                <label>
                  Access purpose
                  <input name="reason" minLength={3} maxLength={500} required />
                </label>
                <button className="tr-btn" disabled={busy}>
                  Open and assign to me
                </button>
              </form>
            </details>
          ))
        ))}
    </main>
  );
}
