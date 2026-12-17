"use client";
import {
  useEffect,
  useRef,
  useState,
  useTransition,
  type ReactNode,
} from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowUpRight,
  ChevronRight,
  Check,
  Clock3,
  Mail,
  Search,
  ShieldCheck,
  UserPlus,
  Users,
  X,
  LockKeyhole,
  ListChecks,
  History,
  Layers3,
  ArrowRight,
} from "lucide-react";
import { updateTeam } from "./actions";
import {
  labels,
  caption,
  capabilities,
  displayDate,
  findPeople,
  type Action,
  type Payload,
  type Team,
  type Directory,
  type Person,
  type Seat,
  type Request,
} from "./model";
import "./team.css";
function Avatar({ name }: { name: string }) {
  return (
    <span className="tm-avatar" data-tone={name.charCodeAt(0) % 5} aria-hidden>
      {name
        .split(/[ .@]+/)
        .slice(0, 2)
        .map((s) => s[0])
        .join("")
        .toUpperCase()}
    </span>
  );
}
function ErrorNote({ value }: { value: string }) {
  return value ? (
    <p role="alert" className="tm-error">
      {value}{" "}
      {value.includes("authenticator") && (
        <Link href="/mfa">Verify identity</Link>
      )}
    </p>
  ) : null;
}
export function TeamIndex({ directory: d }: { directory: Directory }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [busy, start] = useTransition();
  function respond(workspace: string, id: string, op: "accept" | "decline") {
    start(async () => {
      const e = await updateTeam(workspace, op, { id });
      setError(e ?? "");
      if (!e) {
        if (op === "accept") router.push("/team?w=" + workspace);
        router.refresh();
      }
    });
  }
  return (
    <main className="tm tm-index">
      <Link href="/workspaces">
        <ArrowLeft />
        Workspaces
      </Link>
      <h1>Teams</h1>
      <ErrorNote value={error} />
      {!!d.invitations.length && <h2>Invitations</h2>}
      {d.invitations.map((i) => (
        <section key={i.id}>
          <Avatar name={i.name} />
          <div>
            <strong>{i.name}</strong>
            <small>
              {labels[i.role]} · {i.kind} · Reply by {displayDate(i.deadline)}
              {i.expires ? " · Access ends " + displayDate(i.expires) : ""}
            </small>
          </div>
          <button
            disabled={busy}
            onClick={() => respond(i.workspace, i.id, "decline")}
          >
            Decline
          </button>
          <button
            className="tm-primary"
            disabled={busy}
            onClick={() => respond(i.workspace, i.id, "accept")}
          >
            Accept
          </button>
        </section>
      ))}
      <h2>Your teams</h2>
      {d.teams.map((t) => (
        <Link className="tm-workspace" key={t.id} href={"/team?w=" + t.id}>
          <Avatar name={t.name} />
          <div>
            {t.name}
            <small>{t.kind}</small>
          </div>
          <ArrowUpRight />
        </Link>
      ))}
      {!d.teams.length && <p>No active teams yet.</p>}
    </main>
  );
}
function Drawer({
  title,
  close,
  children,
}: {
  title: string;
  close: () => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current!;
    d.showModal();
    return () => d.close();
  }, []);
  return (
    <dialog ref={ref} aria-label={title} onCancel={close} className="tm-drawer">
      <header>
        <h2>{title}</h2>
        <button aria-label="Close" onClick={close}>
          <X />
        </button>
      </header>
      {children}
    </dialog>
  );
}
type Focus = Person | Seat | Request;
function isSeat(p: Focus): p is Seat {
  return "state" in p;
}
const tabs = {
  People: Users,
  Invitations: Mail,
  Approvals: ListChecks,
  Roles: Layers3,
  Activity: History,
};
type Tab = keyof typeof tabs;
type Send = (op: Action, data: Payload) => void;
function Invite({
  team: t,
  send,
  busy,
}: {
  team: Team;
  send: Send;
  busy: boolean;
}) {
  const [resource, setResource] = useState(""),
    [role, choose] = useState("");
  const item = t.resources.find((r) => r.resource === resource);
  const roles = t.catalog.filter(
    (c) => item && c.resources.includes(item.kind),
  );
  const roleInfo = roles.find((c) => c.code === role);
  const [copy, setCopy] = useState("Copy Teams link");
  if (!t.resources.length)
    return (
      <p>
        There’s no work available to share yet. Create a draft, campaign or
        client connection first.
      </p>
    );
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (!item || !roleInfo) return;
        const f = new FormData(e.currentTarget),
          expires = String(f.get("expires") ?? "");
        send("invite", {
          id: item.resource,
          email: String(f.get("email")).trim(),
          kind: item.kind,
          role,
          department: String(f.get("department")),
          review: f.has("review"),
          ...(expires ? { expires: new Date(expires).toISOString() } : {}),
        });
      }}
    >
      <label>
        Work email
        <input
          type="email"
          required
          maxLength={254}
          name="email"
          placeholder="name@company.com"
        />
      </label>
      <label>
        Assignment
        <select
          value={resource}
          required
          onChange={(e) => {
            setResource(e.target.value);
            choose(
              t.resources.find((r) => r.resource === e.target.value)?.kind ===
                "Workspace"
                ? "member"
                : "",
            );
          }}
        >
          <option value="">Choose work to share</option>
          {t.resources.map((r) => (
            <option key={r.resource} value={r.resource}>
              {r.kind} · {r.title}
            </option>
          ))}
        </select>
      </label>
      <label>
        Role
        <select
          required
          disabled={!item}
          value={role}
          onChange={(e) => choose(e.target.value)}
        >
          <option value="">Select role</option>
          {roles.map((c) => (
            <option key={c.code} value={c.code}>
              {labels[c.code]}
            </option>
          ))}
        </select>
      </label>
      {item?.kind === "Workspace" ? (
        <div className="tm-grant">
          Full workspace membership with standard member access. For temporary
          access, choose an individual assignment.
        </div>
      ) : (
        roleInfo && (
          <div className="tm-grant">
            <ShieldCheck />{" "}
            {roleInfo.actions
              .filter((a) => a !== "suggest" || t.kind === "creator")
              .join(" · ")}{" "}
            on this assignment only
          </div>
        )
      )}
      {item?.kind !== "Workspace" && (
        <>
          <label>
            Department{" "}
            <input name="department" maxLength={64} placeholder="Optional" />
          </label>
          <label>
            Access ends
            <input name="expires" type="datetime-local" />
          </label>
        </>
      )}
      {t.members.some(
        (m) => m.id !== t.me && ["admin", "owner"].includes(m.role),
      ) && (
        <label className="tm-switch">
          <input type="checkbox" name="review" />
          Require another administrator’s approval
        </label>
      )}
      <small>
        Share the Teams link. The invitation appears when they sign in with this
        verified email.
      </small>
      <button
        type="button"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(
              window.location.origin + "/team",
            );
            setCopy("Teams link copied");
          } catch {
            setCopy(window.location.origin + "/team");
          }
        }}
      >
        {copy}
      </button>
      <button className="tm-primary" disabled={busy || !roleInfo}>
        Create invitation
        <ArrowRight />
      </button>
    </form>
  );
}
function options(t: Team, p: Focus): Action[] {
  if ("author" in p)
    return p.kind === "transfer"
      ? p.recipient === t.me
        ? ["acceptTransfer", "rejectTransfer"]
        : p.author === t.me
          ? ["withdraw"]
          : []
      : p.author === t.me
        ? []
        : ["approve", "reject"];
  if (isSeat(p)) {
    if (p.mine)
      return (t.catalog
        .find((c) => c.code === p.role)
        ?.actions.filter(
          (a) => a !== "view" && (a !== "suggest" || t.kind === "creator"),
        ) ?? []) as Action[];
    if (!t.manager) return [];
    if (!t.owner && p.role === "finance")
      return p.state === "review" && p.canReview
        ? ["approveInvite", "rejectInvite"]
        : [];
    if (p.state === "review")
      return p.canReview
        ? ["approveInvite", "rejectInvite", "cancel"]
        : ["cancel"];
    if (p.state === "invited" || (p.state === "expired" && !p.member))
      return ["resend", "cancel"];
    if (p.state === "active") return ["suspend", "revoke"];
    if (p.state === "suspended") return ["resume", "revoke"];
    if (p.state === "blocked") return ["revoke"];
    return [];
  }
  if (!t.owner || t.kind === "creator" || p.id === t.me || p.role === "owner")
    return [];
  const ops: Action[] = [
    p.role === "admin" ? "demote" : "promote",
    "transfer",
    "remove",
  ];
  if (t.kind === "brand" && p.role === "member") ops.unshift("finance");
  return ops;
}
function Details({
  t,
  p,
  send,
  busy,
}: {
  t: Team;
  p: Focus;
  send: Send;
  busy: boolean;
}) {
  const [op, select] = useState<Action | null>(null);
  const ops = options(t, p);
  const cap = "caps" in p ? p.caps : undefined;
  return (
    <>
      <div className="tm-identity">
        <Avatar name={p.name} />
        <div>
          <strong>{p.name}</strong>
          <small>
            {"role" in p
              ? labels[p.role]
              : p.kind === "transfer"
                ? "Ownership transfer"
                : "Caption suggestion"}
          </small>
        </div>
      </div>
      {isSeat(p) ? (
        <>
          <dl>
            <dt>Verified address required</dt>
            <dd>{p.email}</dd>
            <dt>Assigned work</dt>
            <dd>{p.title}</dd>
            <dt>Access</dt>
            <dd>
              {p.state} · {p.expires ? displayDate(p.expires) : "No end date"}
            </dd>
            <dt>Permissions</dt>
            <dd>
              {t.catalog
                .find((c) => c.code === p.role)
                ?.actions.filter((a) => a !== "suggest" || t.kind === "creator")
                .join(" · ")}
            </dd>
          </dl>
          {p.summary && <blockquote>{p.summary}</blockquote>}
        </>
      ) : "author" in p ? (
        <>
          <strong>{p.title}</strong>
          {p.body && <blockquote>{p.body}</blockquote>}
        </>
      ) : (
        <div className="tm-grant">
          <ShieldCheck />
          Workspace membership · {labels[p.role]}
        </div>
      )}
      {op ? (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const f = new FormData(e.currentTarget);
            send(op, {
              id: p.id,
              ...(isSeat(p)
                ? { revision: p.mine ? p.version : p.revision }
                : {}),
              ...(op === "finance"
                ? { caps: capabilities.filter((c) => f.has(c)) }
                : {}),
              ...(op === "suggest"
                ? { body: String(f.get("body")) }
                : { reason: String(f.get("reason")) }),
            });
          }}
        >
          <h3>{caption(op)}</h3>
          {op === "finance" &&
            capabilities.map((c) => (
              <label className="tm-switch" key={c}>
                <input
                  type="checkbox"
                  name={c}
                  defaultChecked={cap?.includes(c)}
                />
                {c}
              </label>
            ))}
          {op === "suggest" ? (
            <label>
              New caption
              <textarea
                required
                maxLength={2200}
                name="body"
                defaultValue={isSeat(p) ? (p.summary ?? "") : ""}
              />
            </label>
          ) : (
            <label>
              {op === "comment" || op === "review"
                ? "Note to the workspace team"
                : "Reason"}
              <textarea required name="reason" maxLength={400} />
            </label>
          )}
          {op === "remove" && (
            <small>
              Workspace membership and active assignments will end immediately.
            </small>
          )}
          {op === "transfer" && (
            <small>
              You keep ownership until the recipient accepts. You’ll then become
              a member.
            </small>
          )}
          <button disabled={busy} className="tm-primary">
            Confirm · {caption(op)}
          </button>
          <button type="button" onClick={() => select(null)}>
            Back
          </button>
        </form>
      ) : (
        <div className="tm-options">
          {ops.map((o) => (
            <button
              key={o}
              data-risk={["remove", "revoke", "suspend", "cancel"].includes(o)}
              onClick={() => select(o)}
            >
              {caption(o)}
              <ChevronRight />
            </button>
          ))}
        </div>
      )}
    </>
  );
}

export function TeamSpace({
  team,
  simulate,
}: {
  team: Team;
  simulate?: (op: Action, data: Payload) => void;
}) {
  const router = useRouter(),
    t = team;
  const [tab, setTab] = useState<Tab>("People"),
    [query, search] = useState(""),
    [filter, change] = useState(""),
    [focus, open] = useState<Focus | "invite" | null>(null),
    [error, fail] = useState(""),
    [notice, say] = useState(""),
    [busy, start] = useTransition();
  useEffect(() => {
    if (simulate) return;
    const refresh = () => {
      if (!document.hidden) router.refresh();
    };
    const timer = setInterval(refresh, 30000);
    window.addEventListener("focus", refresh);
    return () => {
      clearInterval(timer);
      window.removeEventListener("focus", refresh);
    };
  }, [router, simulate]);
  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => say(""), 3800);
    return () => clearTimeout(timer);
  }, [notice]);
  const people = [
    ...t.members,
    ...t.seats.filter(
      (s) => s.member && s.state !== "declined" && s.state !== "revoked",
    ),
  ];
  const invitations = t.seats.filter(
    (s) => !s.member && !["revoked", "review"].includes(s.state),
  );
  const requests = [
    ...t.requests,
    ...t.seats.filter((s) => s.state === "review"),
  ];
  const source = tab === "Invitations" ? invitations : people;
  const visible = findPeople(source, query, filter);
  const rows: Focus[] = tab === "Approvals" ? requests : visible;
  const active =
    focus === "invite"
      ? focus
      : focus
        ? [...t.members, ...t.seats, ...t.requests].find(
            (p) => p.id === focus.id,
          )
        : undefined;
  function switchTab(v: Tab) {
    setTab(v);
    change("");
    search("");
  }
  function close() {
    open(null);
    fail("");
  }
  const send: Send = (op, data) =>
    start(async () => {
      try {
        if (simulate) simulate(op, data);
        else {
          const err = await updateTeam(t.id, op, data);
          if (err) {
            fail(err);
            return;
          }
          router.refresh();
        }
        close();
        if (op === "invite")
          switchTab(data.review ? "Approvals" : "Invitations");
        say(
          op === "invite"
            ? data.review
              ? "Approval requested"
              : "Invitation ready in Teams"
            : "Changes saved",
        );
      } catch {
        fail("Unable to save. Please try again.");
      }
    });
  return (
    <main className="tm">
      <div className="tm-crumb">
        {simulate ? (
          <span>Development preview · Illustrative team</span>
        ) : (
          <Link href="/team">
            <ArrowLeft />
            Teams
          </Link>
        )}
        <ChevronRight />
        <strong>{t.name}</strong>
      </div>
      <header className="tm-top">
        <div>
          <h1>
            Team <i>&</i> access
          </h1>
          <p>
            {t.manager
              ? "Manage who can work on what."
              : "Your workspace and assigned work."}
          </p>
        </div>
        {t.manager && (
          <button className="tm-primary" onClick={() => open("invite")}>
            <UserPlus />
            Invite people
          </button>
        )}
      </header>
      <nav aria-label="Team sections">
        {(Object.keys(tabs) as Tab[])
          .filter(
            (key) =>
              t.manager ||
              key === "People" ||
              key === "Approvals" ||
              key === "Roles",
          )
          .map((key) => {
            const Icon = tabs[key];
            return (
              <button
                key={key}
                aria-pressed={tab === key}
                onClick={() => switchTab(key)}
              >
                <Icon />
                {key === "People" && !t.manager ? "My access" : key}
                {key === "Approvals" && requests.length > 0 && (
                  <b>{requests.length}</b>
                )}
              </button>
            );
          })}
      </nav>
      {t.manager && !t.strong && (
        <p className="tm-grant">
          <LockKeyhole />
          Changes require an authenticator.{" "}
          <Link href="/mfa">Verify identity</Link>
        </p>
      )}
      {tab === "People" || tab === "Invitations" ? (
        <div className="tm-controls">
          <label>
            <Search />
            <input
              type="search"
              aria-label="Search team"
              placeholder="Search team"
              value={query}
              onChange={(e) => search(e.target.value)}
            />
          </label>
          <select
            aria-label="Filter by role"
            value={filter}
            onChange={(e) => change(e.target.value)}
          >
            <option value="">All roles</option>
            {Array.from(new Set(source.map((p) => p.role))).map((r) => (
              <option key={r} value={r}>
                {labels[r]}
              </option>
            ))}
          </select>
        </div>
      ) : null}
      {tab === "Roles" ? (
        <section className="tm-roles">
          <h2>Workspace roles</h2>
          {Object.entries({
            owner: "Ownership, membership and sensitive access",
            admin: "Administration within the workspace",
            member: "Base access and explicit grants",
          }).map(([k, v]) => (
            <div key={k}>
              <strong>{labels[k]}</strong>
              <span>{v}</span>
            </div>
          ))}
          <h2>Assignment roles</h2>
          {t.catalog.map((c) => (
            <div key={c.code}>
              <strong>{labels[c.code]}</strong>
              <span>{c.resources.join(" · ")}</span>
              <span>
                {c.actions
                  .filter((a) => a !== "suggest" || t.kind === "creator")
                  .join(" · ")}
              </span>
            </div>
          ))}
        </section>
      ) : tab === "Activity" ? (
        <section className="tm-log">
          <h2>Recent activity</h2>
          {t.history.map((h) => (
            <details key={h.id}>
              <summary>
                <Clock3 />
                <span>
                  {h.name} · {caption(h.action)}
                </span>
                <time>{displayDate(h.at)}</time>
              </summary>
              <p>
                {[
                  h.subject,
                  h.details.role && labels[h.details.role],
                  h.details.caps?.join(", "),
                  h.reason || "No note",
                ]
                  .filter(Boolean)
                  .join(" · ")}
              </p>
            </details>
          ))}
          {!t.history.length && <p>No changes recorded yet.</p>}
        </section>
      ) : (
        <section className="tm-list">
          <div className="tm-head">
            <span>
              {tab === "Approvals" ? "Requested by" : "Name"} · {rows.length}
            </span>
            <span>Role</span>
            <span>Access to</span>
            <span>Status</span>
          </div>
          {rows.map((p) => {
            const seat = isSeat(p),
              request = "author" in p,
              state = request ? "pending" : seat ? p.state : "active";
            return (
              <button key={p.id} className="tm-row" onClick={() => open(p)}>
                <span className="tm-id">
                  <Avatar name={p.name} />
                  <span>
                    <strong>
                      {p.name}
                      {p.id === t.me && <em> You</em>}
                    </strong>
                    <small>
                      {seat
                        ? p.department || p.kind
                        : request
                          ? "Approval"
                          : "Workspace"}
                    </small>
                  </span>
                </span>
                <span className="tm-role">
                  {request
                    ? p.kind === "transfer"
                      ? "Ownership"
                      : "Caption"
                    : labels[p.role]}
                </span>
                <span className="tm-scope">
                  {seat || request ? p.title : t.name}
                  {seat && p.state === "invited" && (
                    <small>Until {displayDate(p.deadline)}</small>
                  )}
                </span>
                <span className="tm-status" data-state={state}>
                  {state}
                </span>
                <ChevronRight />
              </button>
            );
          })}
          {!rows.length && (
            <div className="tm-empty">
              <Check />
              <h2>
                {query || filter
                  ? "No matches"
                  : tab === "Approvals"
                    ? "All caught up"
                    : "Nothing here yet"}
              </h2>
              {(query || filter) && (
                <button onClick={() => switchTab(tab)}>Clear filters</button>
              )}
            </div>
          )}
        </section>
      )}
      {active && (
        <Drawer
          title={
            active === "invite"
              ? "Invite people"
              : "author" in active
                ? "Review request"
                : "Access details"
          }
          close={close}
        >
          {active === "invite" ? (
            <Invite team={t} send={send} busy={busy} />
          ) : (
            <Details t={t} send={send} p={active} busy={busy} />
          )}
          <ErrorNote value={error} />
        </Drawer>
      )}
      <div className="tm-toast" role="status">
        {notice}
      </div>
    </main>
  );
}
