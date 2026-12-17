import { useState } from "react";
import { ArrowUpRight, Download, ArrowRight, Inbox } from "lucide-react";
import { exportActivity, type Snapshot, type Metric } from "./model";
export function Numbers({ rows }: { rows: Metric[] }) {
  return rows.length ? (
    <dl className="cc-metrics">
      {rows.map((r) => (
        <div key={r.label}>
          <dt>{r.label}</dt>
          <dd>{r.total.toLocaleString("en-IN")}</dd>
        </div>
      ))}
    </dl>
  ) : (
    <Empty>No records yet</Empty>
  );
}
export function Empty({ children }: { children: React.ReactNode }) {
  return (
    <div className="cc-empty">
      <Inbox size={21} />
      {children}
    </div>
  );
}
export function Queue({
  rows,
  review,
}: {
  rows: Snapshot["queue"];
  review?: (row: Snapshot["queue"][number]) => void;
}) {
  return rows.length ? (
    rows.map((r) => (
      <button
        type="button"
        disabled={!review}
        className="cc-row"
        onClick={() => review?.(r)}
        key={r.href}
      >
        <span>{r.label}</span>
        <strong>{r.total}</strong>
        {review && <ArrowUpRight size={16} />}
      </button>
    ))
  ) : (
    <Empty>No review queues assigned</Empty>
  );
}
export function Overview({
  data,
  go,
  review,
}: {
  data: Snapshot;
  go: (tab: string) => void;
  review?: (row: Snapshot["queue"][number]) => void;
}) {
  const [days, setDays] = useState(14);
  const [focus, setFocus] = useState<number>();
  const rows = data.series.slice(-days);
  const max = Math.max(1, ...rows.flatMap((r) => [r.audits, r.applications]));
  const selected = focus === undefined ? undefined : rows[focus];
  const day = (s: string) =>
    new Date(s).toLocaleDateString("en-GB", {
      day: "numeric",
      month: "short",
      timeZone: "UTC",
    });
  const inbox = data.tickets.filter((t) => t.status !== "resolved");
  const pending = data.proposals.filter((p) => p.status === "pending");
  const queues =
    data.queue.length ||
    data.areas.some((a) =>
      ["support", "operations", "moderation", "approval"].includes(a),
    );
  return (
    <>
      <Numbers rows={data.metrics.slice(0, 4)} />
      <div className="cc-grid">
        <section className="cc-panel">
          <div className="cc-flex">
            <h2>Activity</h2>
            <select
              aria-label="Activity period"
              value={days}
              onChange={(e) => {
                setDays(Number(e.target.value));
                setFocus(undefined);
              }}
            >
              {[7, 14, 30].map((d) => (
                <option key={d} value={d}>
                  {d} days
                </option>
              ))}
            </select>
          </div>
          <div className="cc-legend">
            <span>
              Reel audits{" "}
              <b>
                {selected?.audits ?? rows.reduce((s, r) => s + r.audits, 0)}
              </b>
            </span>
            <span>
              Applications{" "}
              <b>
                {selected?.applications ??
                  rows.reduce((s, r) => s + r.applications, 0)}
              </b>
            </span>
          </div>
          <div className="cc-chart" onMouseLeave={() => setFocus(undefined)}>
            {rows.map((r, i) => (
              <svg
                key={r.day}
                onMouseEnter={() => setFocus(i)}
                onClick={() => setFocus(i)}
                role="img"
                aria-label={
                  day(r.day) +
                  ": " +
                  r.audits +
                  " audits, " +
                  r.applications +
                  " applications"
                }
                width="100%"
                height="172"
              >
                {[r.audits, r.applications].map((v, j) => (
                  <rect
                    key={j}
                    x={j ? "51%" : "10%"}
                    width="36%"
                    rx="2"
                    height={(158 * v) / max}
                    y={172 - (158 * v) / max}
                    fill={j ? "#acc768" : "#326750"}
                  />
                ))}
              </svg>
            ))}
          </div>
          <div className="cc-flex">
            <small>{day(rows[0].day)}</small>
            <small>{selected ? day(selected.day) : "Daily · IST"}</small>
            <small>{day(rows[rows.length - 1].day)}</small>
          </div>
          <div className="cc-row">
            <details>
              <summary>Daily totals</summary>
              {rows.map((r) => (
                <p key={r.day}>
                  {day(r.day)} · {r.audits} audits · {r.applications}{" "}
                  applications
                </p>
              ))}
            </details>
            <a
              aria-label="Download activity CSV"
              href={
                "data:text/csv;charset=utf-8," +
                encodeURIComponent(exportActivity(rows))
              }
              download="aura-activity.csv"
            >
              <Download size={18} />
            </a>
          </div>
        </section>
        <section className="cc-panel cc-tint">
          <h2>{queues ? "Up next" : "Adoption"}</h2>
          {queues ? (
            <>
              {data.areas.includes("approval") && (
                <button className="cc-row" onClick={() => go("approval")}>
                  <span>Pending decisions</span>
                  <b>{pending.length}</b>
                  <ArrowRight size={17} />
                </button>
              )}
              {["operations", "support", "moderation"]
                .filter((a) => data.areas.includes(a))
                .map((a) => (
                  <button key={a} className="cc-row" onClick={() => go(a)}>
                    <span>{a} cases</span>
                    <b>{inbox.filter((t) => t.area === a).length}</b>
                    <ArrowRight size={17} />
                  </button>
                ))}
              {!!data.queue.length && (
                <Queue rows={data.queue} review={review} />
              )}
            </>
          ) : (
            data.metrics.slice(4).map((r) => (
              <div className="cc-row" key={r.label}>
                <span>{r.label}</span>
                <b>{r.total}</b>
              </div>
            ))
          )}
        </section>
      </div>
      {!!queues && <Numbers rows={data.metrics.slice(4)} />}
    </>
  );
}
