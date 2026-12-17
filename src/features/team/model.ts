import { z } from "zod";
export const labels: Record<string, string> = {
  owner: "Owner",
  admin: "Administrator",
  member: "Member",
  marketing: "Marketing manager",
  campaign: "Campaign manager",
  content: "Content editor",
  finance: "Finance manager",
  analyst: "Analyst",
  reviewer: "Reviewer",
  viewer: "Viewer",
  manager: "Account manager",
  assistant: "Assistant",
};
export const actions = {
  accept: "Accept",
  decline: "Decline",
  invite: "Create invitation",
  approveInvite: "Approve invitation",
  rejectInvite: "Decline invitation",
  cancel: "Cancel invitation",
  resend: "Renew invitation",
  suspend: "Suspend",
  resume: "Restore access",
  revoke: "Revoke access",
  remove: "Remove member",
  promote: "Make administrator",
  demote: "Make member",
  finance: "Update finance access",
  transfer: "Offer ownership",
  acceptTransfer: "Accept ownership",
  rejectTransfer: "Decline ownership",
  withdraw: "Withdraw offer",
  comment: "Add note",
  review: "Record review",
  suggest: "Suggest caption",
  approve: "Approve caption",
  reject: "Decline caption",
};
export type Action = keyof typeof actions;
export const capabilities = [
  "view",
  "create",
  "edit",
  "approve",
  "reconcile",
  "export",
] as const;
export const input = z.object({
  id: z.uuid(),
  revision: z.number().int().nonnegative().optional(),
  email: z.email().max(254).optional(),
  role: z.string().max(32).optional(),
  kind: z.string().max(32).optional(),
  department: z.string().trim().max(64).optional(),
  expires: z.iso.datetime().optional(),
  review: z.boolean().optional(),
  reason: z.string().trim().max(400).optional(),
  body: z.string().trim().max(2200).optional(),
  caps: z.array(z.enum(capabilities)).max(6).optional(),
});
export type Payload = z.infer<typeof input>;
export type Resource = {
  resource: string;
  kind: string;
  title: string;
  version: number;
};
export type Person = {
  id: string;
  name: string;
  role: string;
  caps?: string[];
};
export type Seat = Person & {
  email: string;
  department: string;
  kind: string;
  title: string;
  state: string;
  member: string | null;
  inviter: string;
  revision: number;
  deadline: string;
  expires: string | null;
  mine: boolean;
  canReview: boolean;
  summary: string | null;
  version: number;
};
export type Request = {
  id: string;
  name: string;
  kind: string;
  author: string;
  recipient: string | null;
  body: string | null;
  title: string;
  version: number;
};
export type Team = {
  id: string;
  name: string;
  kind: string;
  me: string;
  manager: boolean;
  owner: boolean;
  strong: boolean;
  recent: boolean;
  catalog: {
    code: string;
    actions: string[];
    resources: string[];
    version: number;
  }[];
  resources: Resource[];
  members: Person[];
  seats: Seat[];
  requests: Request[];
  history: {
    id: number;
    action: string;
    name: string;
    subject: string | null;
    reason: string | null;
    at: string;
    details: { role?: string; version?: number; caps?: string[] };
  }[];
};
export type Directory = {
  teams: { id: string; name: string; kind: string }[];
  invitations: {
    id: string;
    workspace: string;
    name: string;
    role: string;
    kind: string;
    deadline: string;
    expires: string | null;
  }[];
};
export function caption(a: string) {
  return actions[a as Action] ?? a;
}
export function findPeople<T extends Person>(
  people: T[],
  query: string,
  filter: string,
) {
  return people.filter((p) => {
    const s: Partial<Seat> = p;
    return (
      (!filter || filter === p.role) &&
      [p.name, labels[p.role], s.email, s.department, s.title]
        .join(" ")
        .toLowerCase()
        .includes(query.trim().toLowerCase())
    );
  });
}
export function displayDate(date: string) {
  return new Date(date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  });
}
