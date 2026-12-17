import Link from "next/link";
import { Centre } from "@/features/notifications/centre";
import { notifications } from "@/features/notifications/actions";
import { describeEvent } from "@/features/creator-studio/events";
import { studio, studioContext } from "@/server/studio/service";
import { Card } from "@/features/creator-studio/views";
export const metadata = { title: "Notifications" };
export default async function Page() {
  const ctx = await studioContext();
  if (ctx.acting)
    return <p>Notifications are private to the workspace owner.</p>;
  const r = await studio.events(ctx.client, ctx.workspaceId);
  const items = r.ok
    ? r.value
        .map((e) => ({ at: e.at, text: describeEvent(e.event) }))
        .filter((e): e is { at: string; text: string } => !!e.text)
    : [];
  return (
    <>
      <Centre
        key={ctx.workspaceId}
        workspace={ctx.workspaceId}
        name="Creator studio"
        initial={await notifications(ctx.workspaceId, { action: "list" })}
      />
      <details>
        <summary>Account activity</summary>
        <Card id="n" title="Recent activity">
          {!r.ok ? (
            <p className="st-hint">
              We could not load your activity right now.
            </p>
          ) : items.length ? (
            <ul className="st-list">
              {items.map((i) => (
                <li
                  key={i.at + i.text}
                  className="st-item"
                  style={{ gridTemplateColumns: "1fr" }}
                >
                  <strong>{i.text}</strong>
                  <span className="st-hint">
                    {new Date(i.at).toLocaleString("en-IN", {
                      dateStyle: "medium",
                      timeStyle: "short",
                    })}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="st-hint">Nothing yet.</p>
          )}
          <p>
            <Link href="/security">Sign-in activity and devices</Link>
          </p>
        </Card>
      </details>
    </>
  );
}
