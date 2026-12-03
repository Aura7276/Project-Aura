import { DashboardView } from "@/features/creator-studio/views";
import { studioContext, studioData } from "@/server/studio/service";
import { pilotEnabled } from "@/config/pilot";
import Link from "next/link";
export const metadata = { title: "Home" };
export default async function Page() {
  const d = await studioData(await studioContext());
  if (!pilotEnabled) return <DashboardView d={d} />;
  const connected = d.state.social_accounts.some(
    (a) =>
      a.platform === "instagram" &&
      a.connection === "connected" &&
      a.lifecycle === "active",
  );
  const next = d.today.find((a) => a.status === "pending");
  return (
    <>
      <header className="studio-opening">
        <p className="st-hint">Your next move</p>
        <h1>
          {connected
            ? "Turn one insight into your next Reel."
            : "Start with one Reel."}
        </h1>
      </header>
      <section className="st-card accent" aria-label="Recommended next action">
        <h2>
          {connected
            ? (next?.title ?? "Review your latest content")
            : "Bring your content into focus"}
        </h2>
        <p>
          {connected
            ? (next?.detail ??
              "Open your recorded content and choose a Reel to review.")
            : "There’s no connected Instagram evidence yet. Add your account to begin; manual records stay clearly labelled."}
        </p>
        <Link
          className="st-btn primary"
          href={connected ? "/creator/analytics" : "/creator/socials"}
        >
          {connected ? "Open insights" : "Add your account"}
        </Link>
        <p className="st-hint">
          {connected
            ? "Based on your recorded workspace activity. A content-specific audit requires available Reel evidence."
            : "No audit or performance estimate has been generated."}
        </p>
      </section>
      <details className="workspace-drawer">
        <summary>More from your workspace</summary>
        <p>
          <Link href="/creator/trends">Trend alerts & preferences →</Link>
        </p>
        <DashboardView d={d} />
      </details>
    </>
  );
}
