import { z } from "zod";
export const categories = [
  "Opportunities",
  "Collaborations",
  "Payments",
  "Growth",
  "Trends",
  "Milestones",
  "Clients",
  "Security",
] as const;
export type Category = (typeof categories)[number];
export type Notice = {
  id: string;
  category: Category;
  priority: "critical" | "high" | "normal";
  title: string;
  stamp: string;
  thread: string | null;
  seen: boolean;
  saved: boolean;
};
export const preferences = z
  .object({
    zone: z.string().min(1).max(100),
    cadence: z.enum(["instant", "daily", "weekly"]),
    start: z.string().regex(/^$|^([01]\d|2[0-3]):[0-5]\d$/),
    end: z.string().regex(/^$|^([01]\d|2[0-3]):[0-5]\d$/),
    disabled: z
      .array(
        z.enum([
          "Growth",
          "Milestones",
          "Opportunities",
          "Collaborations",
          "Clients",
        ]),
      )
      .max(5),
  })
  .refine(
    (p) => (!p.start && !p.end) || (!!p.start && !!p.end && p.start !== p.end),
  );
export type Settings = z.infer<typeof preferences> & { muted: string[] };
export type Feed = {
  items: Notice[];
  kind: "creator" | "agency" | "brand";
  settings: Settings;
  destination: string | null;
};
const key = z.string().min(1).max(250);
export const operation = z.discriminatedUnion("action", [
  z.object({ action: z.literal("list") }),
  z.object({
    action: z.enum(["read", "unread", "save", "unsave", "open", "mute"]),
    ids: z.array(key).min(1).max(500),
  }),
  z.object({ action: z.literal("settings"), settings: preferences }),
  z.object({ action: z.literal("unmute"), thread: key }),
]);
export type Operation = z.infer<typeof operation>;
export function filterFeed(
  items: Notice[],
  view: string,
  category: string,
  query: string,
) {
  const term = query.trim().toLowerCase();
  return items.filter(
    (i) =>
      (view === "Inbox" ||
        (view === "Unread" && !i.seen) ||
        (view === "Saved" && i.saved) ||
        (view === "Priority" && i.priority !== "normal")) &&
      (!category || i.category === category) &&
      (i.title + " " + i.category).toLowerCase().includes(term),
  );
}
