import { RecommendationsView } from "@/features/creator-studio/views";
import { studioContext } from "@/server/studio/service";
import Link from "next/link";
import { pilotEnabled } from "@/config/pilot";
import type { ReelReview } from "@/features/pilot/reviews";
export const metadata = { title: "Recommendations" };
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ review?: string }>;
}) {
  const ctx = await studioContext();
  if (!pilotEnabled) return <RecommendationsView state={ctx.state} />;
  const { data, error } = await ctx.client.rpc("aura_pilot_reviews", {
    p_workspace: ctx.workspaceId,
  });
  const id = (await searchParams).review;
  const reviews = (data ?? []) as ReelReview[];
  const review = id ? reviews.find((r) => r.id === id) : reviews[0];
  return (
    <>
      <header className="studio-opening">
        <p className="st-hint">From observation to action</p>
        <h1>One idea. Yours to make.</h1>
      </header>
      {review ? (
        <section className="st-card accent">
          <p className="st-hint">Based on your review · untested hypothesis</p>
          <h2>{review.next_test}</h2>
          <p>{review.hypothesis}</p>
          <a href={review.source} target="_blank" rel="noopener noreferrer">
            View source Reel ↗
          </a>
          <details>
            <summary>Evidence & confidence</summary>
            {Object.entries(review.observations)
              .filter(([, v]) => v)
              .map(([k, v]) => (
                <p key={k}>
                  <strong>{k.replaceAll("_", " ")}: </strong>
                  {v}
                </p>
              ))}
            <p>{review.limitations}</p>
            <p>
              No measured outcome or calibrated model confidence is available
              for this creator-written hypothesis.
            </p>
          </details>
          <Link
            className="st-btn primary"
            href={`/creator/content?review=${review.id}`}
          >
            Make an editable Reel draft →
          </Link>
        </section>
      ) : (
        <section className="st-card">
          <h2>
            {error
              ? "Your reviews couldn’t load."
              : "Start with something you’ve made."}
          </h2>
          <p>Review one Reel to give your next idea a clear starting point.</p>
          <Link className="st-btn primary" href="/creator/analytics/reels">
            Review a Reel
          </Link>
        </section>
      )}
      <details className="workspace-drawer">
        <summary>More growth recommendations</summary>
        <RecommendationsView state={ctx.state} />
      </details>
    </>
  );
}
