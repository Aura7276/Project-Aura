export type Input = Record<string, string>;
export type Person = { id: string; name: string };
export type FileRow = {
  id: string;
  kind: string;
  category: string;
  state: string;
  updated_at: string;
  mine: boolean;
  decision: string | null;
  notice: string | null;
  next: "reply" | "appeal" | null;
};
export type Trust = {
  id: string;
  name: string;
  owner: boolean;
  kind: string;
  policy: string;
  restricted: boolean;
  checks: {
    label: string;
    status: string;
    detail: string;
    available: boolean;
  }[];
  contacts: (Person & { kind: string })[];
  blocked: Person[];
  cases: FileRow[];
  eligible: Person[];
  feedback: (Person & { mine: boolean; body: string })[];
};
export type Item = {
  id: string;
  kind: string;
  category: string;
  revision: number;
  state: string;
};
export type Review =
  | { queue: Item[] }
  | {
      detail: Item & {
        details: string;
        reference: string | null;
        decision: string | null;
        notice: string | null;
        appeal: string | null;
        policy: string;
        target: string | null;
        feedback: string | null;
        issuer: string | null;
        history: { action: string; text: string }[];
      };
    };
export const labels: Record<string, string> = {
  impersonation: "Impersonation",
  fees: "Upfront fees",
  harassment: "Harassment",
  deception: "Misleading claims",
  spam: "Spam",
  rights: "Rights violation",
  synthetic: "Misleading AI media",
  other: "Other",
};
export const decisions: Record<string, string> = {
  restrict: "New commercial activity restricted",
  warn: "Warning",
  dismiss: "No action",
  verify: "Verified",
  reject: "Request declined",
  hide: "Review removed",
  reversed: "Decision reversed",
  reviewed: "Reviewed",
};
export function reviewChoices(d: {
  kind: string;
  state: string;
  target: string | null;
  issuer: string | null;
}) {
  if (d.state === "appealed")
    return [
      ["affirm", "Uphold decision"],
      ["reverse", "Reverse decision"],
    ];
  if (["identity", "professional"].includes(d.kind))
    return d.issuer
      ? [
          ["verify", "Verify"],
          ["reject", "Decline"],
        ]
      : [["reject", "Decline"]];
  return [
    ["dismiss", "No action"],
    ...(d.target
      ? [
          ["warn", "Issue warning"],
          ["restrict", "Restrict new commercial activity"],
        ]
      : []),
    ...(d.kind === "review" ? [["hide", "Remove review"]] : []),
  ];
}
