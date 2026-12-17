export type Metric = { label: string; total: number };
export type Ticket = {
  id: string;
  title: string;
  status: string;
  area: string;
  priority: string;
  version: number;
  mine: boolean;
  updated_at: string;
  created_at: string;
};
export type Proposal = {
  id: string;
  kind: string;
  target: string;
  previous: string;
  desired: string;
  reason: string;
  mine: boolean;
  status: string;
  name: string;
  created_at: string;
};
export type RecordRow = {
  id: string;
  name: string;
  kind: string;
  status: string;
};
export type Note = { body: string; name: string; at: string };
export type Snapshot = {
  environment: string;
  name: string;
  areas: string[];
  roles: string[];
  recent: boolean;
  metrics: Metric[];
  series: { day: string; audits: number; applications: number }[];
  queue: (Metric & { area: string; href: string })[];
  finance: Metric[];
  jobs: Metric[];
  usage: Metric[];
  tickets: Ticket[];
  proposals: Proposal[];
  switches: { code: string; enabled: boolean }[];
  pilot?: {
    enabled: boolean;
    niche: string | null;
    active_application_cap: number | null;
    active_outreach_cap: number | null;
    choices: { code: string; label: string }[];
  } | null;
  receipts?: {
    provider: string;
    model: string;
    currency: string | null;
    amount: string | null;
    tokens: number | null;
    latency: number | null;
    requests: number;
    failures: number;
  }[];
  revenue?: { kind: string; currency: string; amount: string }[];
  services: { service: string; state: string; observed_at: string }[];
  access: {
    name: string;
    role: string;
    expires_at: string | null;
    revoked_at: string | null;
  }[];
  audit: {
    id: number;
    action: string;
    target: string;
    outcome: string;
    at: string;
    name: string;
  }[];
};
export type Input = Record<string, string>;
export type ResponseData =
  | Snapshot
  | { review: string }
  | { results: RecordRow[] }
  | { notes: Note[] }
  | null;
export const flags: Record<string, string> = {
  creator_ai: "Creator assistant",
  brand_ai: "Brand assistant",
  pilot_trends: "Trend delivery",
};
export const pretty = (s: string) => flags[s] ?? s.replaceAll("_", " ");
export function exportActivity(series: Snapshot["series"]) {
  return [
    "Date (IST),Reel audits,Applications",
    ...series
      .filter(
        (r) =>
          /^\d{4}-\d{2}-\d{2}$/.test(r.day) &&
          Number.isSafeInteger(r.audits) &&
          Number.isSafeInteger(r.applications),
      )
      .map((r) => [r.day, r.audits, r.applications].join(",")),
  ].join("\r\n");
}
