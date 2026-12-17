"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowUpRight,
  BellOff,
  Bookmark,
  Check,
  CheckCheck,
  ChevronDown,
  ChevronRight,
  Clock3,
  Inbox,
  Mail,
  MailOpen,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  TrendingUp,
  Users,
  Wallet,
  Handshake,
  BriefcaseBusiness,
  Target,
  X,
  RefreshCw,
  Flag,
} from "lucide-react";
import { notifications } from "./actions";
import {
  categories,
  filterFeed,
  preferences,
  type Feed,
  type Operation,
  type Settings,
  type Notice,
} from "./model";
import "./centre.css";
const icons = {
  Security: ShieldCheck,
  Payments: Wallet,
  Opportunities: BriefcaseBusiness,
  Trends: TrendingUp,
  Milestones: Sparkles,
  Clients: Users,
  Collaborations: Handshake,
  Growth: Target,
};
const views = { Inbox, Unread: Mail, Priority: Flag, Saved: Bookmark };
const destinations = {
  Security: "Review sign-ins",
  Payments: "View payments",
  Opportunities: "View opportunity",
  Trends: "Explore trend",
  Milestones: "See progress",
  Clients: "Review client work",
  Collaborations: "View collaboration",
  Growth: "See actions",
};
function demoChange(feed: Feed, op: Operation): Feed {
  const settings = { ...feed.settings };
  if (op.action === "settings") Object.assign(settings, op.settings);
  if (op.action === "unmute")
    settings.muted = settings.muted.filter((t) => t !== op.thread);
  const items = feed.items.map((i) => {
    if (!("ids" in op) || !op.ids.includes(i.id)) return i;
    if (op.action === "mute" && i.thread)
      settings.muted = [...settings.muted, i.thread];
    return {
      ...i,
      seen:
        op.action === "unread"
          ? false
          : ["read", "open"].includes(op.action)
            ? true
            : i.seen,
      saved:
        op.action === "save" ? true : op.action === "unsave" ? false : i.saved,
    };
  });
  return { ...feed, settings, items };
}
function Preferences({
  feed,
  close,
  submit,
  busy,
}: {
  feed: Feed;
  close: () => void;
  submit: (s: Settings) => void;
  busy: boolean;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [p, set] = useState(feed.settings);
  const zones = Array.from(
    new Set([
      p.zone,
      "Asia/Kolkata",
      "UTC",
      ...Intl.supportedValuesOf("timeZone"),
    ]),
  );
  const options: Settings["disabled"] =
    feed.kind === "creator"
      ? ["Opportunities", "Collaborations", "Growth", "Milestones"]
      : feed.kind === "agency"
        ? ["Clients"]
        : ["Opportunities", "Collaborations"];
  useEffect(() => {
    const d = dialog.current!;
    d.showModal();
    return () => d.close();
  }, []);
  const valid = preferences.safeParse(p).success;
  return (
    <dialog
      className="nc-dialog"
      aria-labelledby="nc-title"
      ref={dialog}
      onCancel={close}
    >
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (valid) submit(p);
        }}
      >
        <header>
          <h2 id="nc-title">Preferences</h2>
          <button type="button" aria-label="Close preferences" onClick={close}>
            <X />
          </button>
        </header>
        <fieldset>
          <legend>In-app updates</legend>
          {options.map((c) => (
            <label key={c}>
              {c}
              <input
                type="checkbox"
                role="switch"
                checked={!p.disabled.includes(c)}
                onChange={(e) =>
                  set({
                    ...p,
                    disabled: e.target.checked
                      ? p.disabled.filter((x) => x !== c)
                      : [...p.disabled, c],
                  })
                }
              />
            </label>
          ))}
          <small>Security, payment and high-priority alerts stay on.</small>
        </fieldset>
        <label>
          Routine updates
          <select
            value={p.cadence}
            onChange={(e) =>
              set({ ...p, cadence: e.target.value as Settings["cadence"] })
            }
          >
            <option value="instant">As they happen</option>
            <option value="daily">Daily · midnight</option>
            <option value="weekly">Weekly · Monday</option>
          </select>
        </label>
        <label>
          Time zone
          <select
            value={p.zone}
            onChange={(e) => set({ ...p, zone: e.target.value })}
          >
            {zones.map((z) => (
              <option key={z}>{z}</option>
            ))}
          </select>
        </label>
        <label>
          Quiet hours
          <input
            type="checkbox"
            role="switch"
            checked={!!(p.start || p.end)}
            onChange={(e) =>
              set({
                ...p,
                start: e.target.checked ? "22:00" : "",
                end: e.target.checked ? "07:00" : "",
              })
            }
          />
        </label>
        {(p.start || p.end) && (
          <>
            <div className="nc-times">
              {(["start", "end"] as const).map((key) => (
                <label key={key}>
                  {key === "start" ? "From" : "Until"}
                  <input
                    type="time"
                    required
                    value={p[key]}
                    onChange={(e) => set({ ...p, [key]: e.target.value })}
                  />
                </label>
              ))}
            </div>
            <small>Critical security alerts can still arrive.</small>
          </>
        )}
        {!valid && <p role="alert">Choose different start and end times.</p>}
        <button className="nc-fill" disabled={!valid || busy}>
          Save preferences
        </button>
      </form>
    </dialog>
  );
}
function section(item: Notice, clock: Date, zone: string) {
  const fmt = new Intl.DateTimeFormat("en-CA", {
    timeZone: zone,
    dateStyle: "short",
  });
  if (fmt.format(clock) === fmt.format(new Date(item.stamp))) return "Today";
  return "Earlier";
}
export function Centre({
  initial,
  workspace,
  name,
  back,
  preview = false,
}: {
  initial: Feed | null;
  workspace: string;
  name: string;
  back?: string;
  preview?: boolean;
}) {
  const [feed, setFeed] = useState(initial),
    [view, setView] = useState("Inbox"),
    [category, setCategory] = useState(""),
    [query, setQuery] = useState(""),
    [expanded, expand] = useState(""),
    [settings, show] = useState(false),
    [busy, wait] = useState(false),
    [message, say] = useState(""),
    [limit, more] = useState(30);
  const lock = useRef(false);
  const act = useCallback(
    async (op: Operation) => {
      if (lock.current) return;
      lock.current = true;
      wait(true);
      try {
        const result = preview ? null : await notifications(workspace, op);
        if (!preview && !result) throw Error();
        if (preview) setFeed((f) => f && demoChange(f, op));
        else setFeed(result);
        if (op.action === "settings") show(false);
        if (op.action !== "list")
          say(
            op.action === "open" && preview
              ? "Preview only · no workspace opened"
              : op.action === "settings"
                ? "Preferences saved"
                : op.action === "mute"
                  ? "Thread muted"
                  : op.action === "unmute"
                    ? "Thread unmuted"
                    : "Inbox updated",
          );
        if (result?.destination) window.location.assign(result.destination);
      } catch {
        setFeed(null);
        show(false);
        say("");
      } finally {
        lock.current = false;
        wait(false);
      }
    },
    [workspace, preview],
  );
  useEffect(() => {
    if (preview) return;
    const refresh = () => {
      if (!document.hidden) void act({ action: "list" });
    };
    const timer = setInterval(refresh, 30000);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [act, preview]);
  useEffect(() => {
    if (message) {
      const timer = setTimeout(() => say(""), 2600);
      return () => clearTimeout(timer);
    }
  }, [message]);
  if (!feed)
    return (
      <section className="nc">
        <h1>Notifications</h1>
        <div className="nc-empty" role="alert">
          This inbox is unavailable.
          <button
            className="nc-fill"
            disabled={busy}
            onClick={() => act({ action: "list" })}
          >
            <RefreshCw />
            Try again
          </button>
        </div>
      </section>
    );
  const { items, settings: p } = feed;
  const visible = filterFeed(items, view, category, query);
  const unread = visible.filter((i) => !i.seen).slice(0, 500);
  const clock = new Date();
  const formatter = new Intl.DateTimeFormat("en-IN", {
    timeZone: p.zone,
    hour: "numeric",
    minute: "2-digit",
  });
  const date = new Intl.DateTimeFormat("en-IN", {
    timeZone: p.zone,
    day: "numeric",
    month: "short",
  });
  const reset = () => {
    setView("Inbox");
    setCategory("");
    setQuery("");
    more(30);
    expand("");
  };
  const available = categories.filter((c) =>
    items.some((i) => i.category === c),
  );
  return (
    <section className="nc" aria-label="Notification centre">
      <header className="nc-head">
        <div>
          {back ? (
            <Link href={back}>
              <ArrowLeft />
              {name}
            </Link>
          ) : (
            <span>{name}</span>
          )}
          <h1>Notifications</h1>
        </div>
        <button
          className="nc-outline"
          aria-label="Preferences"
          onClick={() => show(true)}
        >
          <SlidersHorizontal />
          <span>Preferences</span>
        </button>
      </header>
      <div className="nc-frame">
        <aside>
          <nav aria-label="Notification views">
            {Object.entries(views).map(([key, Icon]) => {
              const count = filterFeed(items, key, "", "").length;
              return (
                <button
                  key={key}
                  aria-pressed={view === key}
                  onClick={() => {
                    reset();
                    setView(key);
                  }}
                >
                  <Icon />
                  {key}
                  {key === "Unread" && count > 0 && <b>{count}</b>}
                </button>
              );
            })}
          </nav>
          {feed.kind === "creator" && !preview && (
            <Link href="/creator/trends">
              <TrendingUp />
              Trend settings
              <ArrowUpRight />
            </Link>
          )}
          {p.muted.length > 0 && (
            <details>
              <summary>Muted ({p.muted.length})</summary>
              {p.muted.map((t) => (
                <button
                  key={t}
                  onClick={() => act({ action: "unmute", thread: t })}
                >
                  Unmute ·{" "}
                  {items.find((i) => i.thread === t)?.title || "Thread"}
                </button>
              ))}
            </details>
          )}
        </aside>
        <div className="nc-body">
          <div className="nc-tools">
            <label>
              <Search />
              <input
                type="search"
                placeholder="Search notifications"
                aria-label="Search notifications"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  more(30);
                }}
              />
            </label>
            <select
              aria-label="Category"
              value={category}
              onChange={(e) => {
                setCategory(e.target.value);
                more(30);
              }}
            >
              <option value="">All categories</option>
              {Array.from(
                new Set([...available, ...(category ? [category] : [])]),
              ).map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </div>
          <div className="nc-count">
            <span>
              {visible.length} {visible.length === 1 ? "update" : "updates"}
            </span>
            {!!unread.length && (
              <button
                disabled={busy}
                onClick={() =>
                  act({ action: "read", ids: unread.map((i) => i.id) })
                }
              >
                <CheckCheck />
                Mark {unread.length === 500 ? "500" : "all"} as read
              </button>
            )}
          </div>
          {!visible.length && (
            <div className="nc-empty">
              <Check />
              <h2>
                {query || category
                  ? "No matches"
                  : view === "Saved"
                    ? "Nothing saved yet"
                    : view === "Priority"
                      ? "Nothing urgent"
                      : "You’re all caught up"}
              </h2>
              {(query || category || view !== "Inbox") && (
                <button className="nc-outline" onClick={reset}>
                  Back to inbox
                </button>
              )}
            </div>
          )}
          {visible.slice(0, limit).map((i, index) => {
            const Icon = icons[i.category],
              opened = expanded === i.id,
              group = section(i, clock, p.zone),
              muted = i.thread && p.muted.includes(i.thread);
            return (
              <div key={i.id}>
                {(!index ||
                  section(visible[index - 1], clock, p.zone) !== group) && (
                  <h2 className="nc-day">{group}</h2>
                )}
                <article
                  className="nc-item"
                  data-seen={i.seen}
                  data-expanded={opened}
                >
                  <div className="nc-line">
                    <button
                      className="nc-main"
                      aria-expanded={opened}
                      onClick={() => expand(opened ? "" : i.id)}
                    >
                      <span className="nc-symbol" data-tone={i.category}>
                        <Icon />
                      </span>
                      <span className="nc-copy">
                        <span>
                          {i.category}
                          {i.priority !== "normal" && (
                            <em>
                              {i.priority === "critical"
                                ? "Security alert"
                                : "Priority"}
                            </em>
                          )}
                          {muted && <BellOff aria-label="Muted" />}
                        </span>
                        <strong>{i.title}</strong>
                      </span>
                      <time
                        dateTime={i.stamp}
                        title={
                          new Date(i.stamp).toLocaleString("en-IN", {
                            timeZone: p.zone,
                          }) +
                          " " +
                          p.zone
                        }
                      >
                        {group === "Today"
                          ? formatter.format(new Date(i.stamp))
                          : date.format(new Date(i.stamp))}
                      </time>
                      {opened ? <ChevronDown /> : <ChevronRight />}
                    </button>
                    <button
                      aria-label={
                        i.saved ? "Remove bookmark" : "Save notification"
                      }
                      aria-pressed={i.saved}
                      disabled={busy}
                      onClick={() =>
                        act({
                          action: i.saved ? "unsave" : "save",
                          ids: [i.id],
                        })
                      }
                    >
                      <Bookmark fill={i.saved ? "currentColor" : "none"} />
                    </button>
                    <button
                      className="nc-dot"
                      aria-label={i.seen ? "Mark unread" : "Mark read"}
                      disabled={busy}
                      onClick={() =>
                        act({ action: i.seen ? "unread" : "read", ids: [i.id] })
                      }
                    >
                      <span />
                    </button>
                  </div>
                  {opened && (
                    <div className="nc-more">
                      <button
                        className="nc-fill"
                        disabled={busy}
                        onClick={() => act({ action: "open", ids: [i.id] })}
                      >
                        {i.id.startsWith("care:")
                          ? "View my requests"
                          : i.id.startsWith("trust:")
                            ? "Open Trust Centre"
                            : i.id.startsWith("billing:")
                              ? "Review plan"
                              : i.id.startsWith("team:")
                                ? "Review team access"
                                : i.id.startsWith("role:")
                                  ? "View workspaces"
                                  : i.id.startsWith("verification:")
                                    ? "Review verification"
                                    : i.id.startsWith("schedule:")
                                      ? "Open calendar"
                                      : i.id.startsWith("social:")
                                        ? "Update metrics"
                                        : i.id.startsWith("invoice:")
                                          ? "View invoices"
                                          : destinations[i.category]}
                        <ArrowUpRight />
                      </button>
                      <button
                        disabled={busy}
                        onClick={() =>
                          act({
                            action: i.seen ? "unread" : "read",
                            ids: [i.id],
                          })
                        }
                      >
                        <MailOpen />
                        Mark {i.seen ? "unread" : "read"}
                      </button>
                      {i.thread && i.priority === "normal" && (
                        <button
                          disabled={busy}
                          onClick={() =>
                            act(
                              muted
                                ? { action: "unmute", thread: i.thread! }
                                : { action: "mute", ids: [i.id] },
                            )
                          }
                        >
                          <BellOff />
                          {muted ? "Unmute" : "Mute"} thread
                        </button>
                      )}
                      <span>
                        <Clock3 />
                        {date.format(new Date(i.stamp))} ·{" "}
                        {formatter.format(new Date(i.stamp))}
                      </span>
                    </div>
                  )}
                </article>
              </div>
            );
          })}
          {visible.length > limit && (
            <button className="nc-outline" onClick={() => more(limit + 30)}>
              Show more
            </button>
          )}
        </div>
      </div>
      {settings && (
        <Preferences
          feed={feed}
          busy={busy}
          close={() => show(false)}
          submit={(s) => act({ action: "settings", settings: s })}
        />
      )}
      <div role="status" className="nc-toast">
        {message}
      </div>
    </section>
  );
}
