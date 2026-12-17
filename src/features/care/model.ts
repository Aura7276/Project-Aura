export type Input = Record<string, string>;
export const rights: Record<string, string> = {
  access: "Access my data",
  correction: "Correct my data",
  portability: "Request a portable copy",
  restriction: "Restrict processing",
  objection: "Object to processing",
  erasure: "Erase specific data",
  grievance: "Raise a grievance",
};
export const help: Record<string, string> = {
  account: "Account access",
  verification: "Verification",
  social: "Social connections",
  ai: "AI tools",
  campaign: "Campaigns",
  billing: "Billing",
  privacy: "Privacy",
  security: "Security",
  technical: "Technical issue",
};
export const closing: Record<string, string> = {
  deactivate: "Deactivate my account",
  delete: "Delete my account",
  close: "Close a workspace",
};
export const subjects = { ...help, ...rights, ...closing } as Record<
  string,
  string
>;
export const purposes: Record<string, string> = {
  creator_ai: "Creator AI assistance",
  brand_ai: "Brand AI assistance",
  marketing: "Product emails",
  privacy: "Privacy notice",
  terms: "Terms of service",
  cookies: "Cookie notice",
  acceptable_use: "Acceptable use",
  subscriptions: "Subscription terms",
};
export const optional = ["creator_ai", "brand_ai", "marketing"];
export const grants: Record<string, string> = {
  social: "Revoke",
  audience: "Revoke",
  kit: "Revoke",
  disconnect: "Disconnect",
  unpublish: "Unpublish",
  memory: "Clear memory",
};
export type Choice = { purpose: string; version: string; enabled: boolean };
export type Grant = {
  id: string;
  workspace: string;
  label: string;
  detail: string;
  op: string;
};
export type Case = {
  id: string;
  category: string;
  status: string;
  priority: string;
  area: string;
  revision: number;
  created: string;
  due: string | null;
};
export type Thread = Case & {
  title: string;
  updated: string;
  workspace: string | null;
  rating: number | null;
  messages: { staff: boolean; body: string; at: string }[];
};
export type Account = {
  name: string;
  spaces: {
    id: string;
    name: string;
    kind: string;
    owner: boolean;
    open: boolean;
  }[];
  choices: (Choice & { body: string; effective: string })[];
  history: (Choice & { at: string })[];
  tickets: Thread[];
  grants: Grant[];
};
export type Result = Account | { download: unknown };
export type Entry = {
  id: string;
  revision: number;
  kind: string;
  title: string;
  responsible: string;
  classification: string;
  state: string;
  body: string;
  evidence: string | null;
  review: string | null;
  at: string;
};
export type Queue = { areas: string[]; queue: Case[]; records: Entry[] };
export type DeskResult = Queue | { thread: Thread };
export const stamp = (s: string) =>
  new Date(s).toLocaleString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Asia/Kolkata",
  }) + " IST";
export function destinations(a: Account, category: string) {
  return a.spaces.filter((s) =>
    category === "close" ? s.owner && s.kind !== "creator" : category in help,
  );
}
export const inventory: Record<string, string> = {
  processing: "Data inventory",
  vendor: "Provider",
  incident: "Incident",
  risk: "Risk",
  control: "Control",
  recovery: "Recovery drill",
  retention: "Retention schedule",
  hold: "Legal hold",
  obligation: "Obligation",
  finding: "Finding",
  policy: "Policy review",
};
export const guidance: Record<string, string> = {
  processing:
    "Data, purpose, processing basis, recipients and storage locations",
  vendor:
    "Services, permissions, subprocessors, processing regions, review and exit plan",
  incident:
    "Impact, urgency, containment, reporting assessment and recovery timeline",
  risk: "Likelihood, impact and mitigation",
  control: "Scope, test and implementation status",
  recovery:
    "Recovery objectives, backup reference and measured restoration results",
  retention: "Category, purpose, approved interval and disposal method",
  hold: "Scope, basis, preservation owner and release criteria",
  obligation: "Applicable market, basis, scope and validation",
  finding: "Impact, remediation, exceptions and verification",
  policy: "Document version, review status, effective date and owner",
};
