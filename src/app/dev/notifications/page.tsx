import { notFound } from "next/navigation";
import { Centre } from "@/features/notifications/centre";
import type { Notice } from "@/features/notifications/model";
export default function Preview() {
  if (process.env.NODE_ENV !== "development") notFound();
  const rows: [Notice["category"], string, Notice["priority"]][] = [
    ["Collaborations", "Studio Mira requested a revision to your Reel", "high"],
    ["Opportunities", "Fieldwork invited you to a summer campaign", "normal"],
    ["Trends", "Behind the scenes · A day in three cuts", "normal"],
    ["Payments", "Payment confirmed for the April edit", "high"],
    ["Growth", "Two actions left today", "normal"],
    ["Security", "New sign-in to your account", "critical"],
    ["Milestones", "First idea saved", "normal"],
  ];
  return (
    <main style={{ maxWidth: 1120, margin: "auto", padding: "24px 4vw" }}>
      <p style={{ fontSize: 12 }}>
        AURA　/　Development preview · Illustrative notifications
      </p>
      <Centre
        preview
        workspace="preview"
        name="Creator studio"
        initial={{
          kind: "creator",
          destination: null,
          items: rows.map(([category, title, priority], index) => ({
            category,
            title,
            priority,
            id: String(index),
            seen: index > 2,
            saved: index === 1,
            thread: index === 1 ? "invitation" : null,
            stamp: new Date(
              new Date().getTime() -
                (index < 4 ? index * 1200000 : (index - 3) * 86400000),
            ).toISOString(),
          })),
          settings: {
            zone: "Asia/Kolkata",
            muted: [],
            disabled: [],
            cadence: "instant",
            start: "",
            end: "",
          },
        }}
      />
    </main>
  );
}
