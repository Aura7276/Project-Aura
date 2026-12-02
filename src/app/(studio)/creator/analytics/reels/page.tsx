import Link from "next/link";
import { studioContext } from "@/server/studio/service";
import { facets, type ReelReview } from "@/features/pilot/reviews";
import { saveReview } from "@/features/pilot/review-actions";
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ notice?: string }>;
}) {
  const { client, workspaceId } = await studioContext();
  const { data, error } = await client.rpc("aura_pilot_reviews", {
    p_workspace: workspaceId,
  });
  const { notice } = await searchParams;
  return (
    <>
      <header className="studio-opening">
        <p className="st-hint">Observe → test → learn</p>
        <h1>A closer look at your Reel.</h1>
        <p>
          Your own creative review. Automated video analysis is not available
          yet.
        </p>
      </header>
      {notice && (
        <p role="status">
          {notice === "saved"
            ? "Review saved privately."
            : notice === "input"
              ? "Add a Reel link, at least one observation, a hypothesis, a next test and limitations."
              : "Could not save. Please try again."}
        </p>
      )}
      {error && (
        <p role="status">
          Saved reviews are unavailable. Please try again later.
        </p>
      )}
      <details className="workspace-drawer" open={!data?.length}>
        <summary>Review a Reel</summary>
        <form action={saveReview} className="st-card">
          <label>
            Original Instagram Reel
            <input
              name="source"
              type="url"
              required
              placeholder="https://www.instagram.com/reel/…"
            />
          </label>
          <p className="st-hint">
            Watch your original before recording observations. Leave anything
            you cannot observe blank.
          </p>
          {facets.map((k) => (
            <label key={k}>
              {k.replaceAll("_", " ")}
              <textarea name={k} maxLength={2000} rows={2} />
            </label>
          ))}
          <label>
            Your hypothesis
            <textarea name="hypothesis" required maxLength={2000} />
          </label>
          <label>
            One thing to try next
            <textarea name="next_test" required maxLength={2000} />
          </label>
          <label>
            What this review cannot tell you
            <textarea
              name="limitations"
              required
              maxLength={2000}
              placeholder="For example: retention data is unavailable."
            />
          </label>
          <button className="st-btn primary">Save private review</button>
        </form>
      </details>
      {(data as ReelReview[] | null)?.map((r) => (
        <section className="st-card" key={r.id}>
          <p className="st-hint">
            Creator observation ·{" "}
            {new Date(r.created_at).toLocaleDateString("en-IN")}
          </p>
          <h2>{r.next_test}</h2>
          <a href={r.source} target="_blank" rel="noopener noreferrer">
            Open original Reel ↗
          </a>
          <details>
            <summary>Evidence and limitations</summary>
            <dl>
              {facets
                .filter((k) => r.observations[k])
                .map((k) => (
                  <div key={k}>
                    <dt>{k.replaceAll("_", " ")}</dt>
                    <dd>{r.observations[k]}</dd>
                  </div>
                ))}
            </dl>
            <p>Hypothesis: {r.hypothesis}</p>
            <p>Limitations: {r.limitations}</p>
          </details>
          <Link
            className="st-btn"
            href={`/creator/recommendations?review=${r.id}`}
          >
            Work on this idea
          </Link>
        </section>
      ))}
    </>
  );
}
