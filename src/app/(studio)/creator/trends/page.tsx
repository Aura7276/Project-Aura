import { studioContext } from "@/server/studio/service";
import {
  setTrendPreferences,
  draftFromTrend,
} from "@/features/pilot/alert-actions";
type Alert = {
  id: string;
  title: string;
  observed_at: string;
  expires_at: string;
  confidence: number;
  examples: { account: string; url: string }[];
  limitations: string;
  latency_seconds: number;
};
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ notice?: string }>;
}) {
  const { client, workspaceId } = await studioContext();
  const { data, error } = await client.rpc("aura_pilot_alert_inbox", {
    p_workspace: workspaceId,
  });
  const { notice } = await searchParams;
  return (
    <>
      <header className="studio-opening">
        <p className="st-hint">A signal, not another feed</p>
        <h1>Worth a closer look.</h1>
        <p>
          Fresh creative patterns from permitted sources in the pilot niche.
        </p>
      </header>
      {error && (
        <p role="alert">
          Trend preferences and signals are unavailable. No alert settings were
          changed.
        </p>
      )}
      {data?.paused && (
        <p role="status">
          Trend delivery is paused. Your preferences are saved.
        </p>
      )}
      {notice && (
        <p role="status">
          {notice === "saved"
            ? "Preferences saved."
            : "Could not save. Check the interval and retry."}
        </p>
      )}
      <details className="workspace-drawer" open={!data?.opted_in}>
        <summary>Choose when to hear from us</summary>
        <form action={setTrendPreferences} className="st-card">
          <label>
            <input
              name="enabled"
              type="checkbox"
              value="yes"
              defaultChecked={data?.opted_in ?? false}
              disabled={!!error}
            />{" "}
            Send me in-app trend alerts
          </label>
          <label>
            Minimum hours between alerts
            <input
              name="interval"
              type="number"
              min={1}
              max={8760}
              required
              defaultValue={data?.interval_hours ?? 24}
            />
          </label>
          <p className="st-hint">
            Off by default. New alerts arrive when you open this inbox, subject
            to source availability and the pilot frequency limit.
          </p>
          <button className="st-btn primary" disabled={!!error}>
            Save preferences
          </button>
        </form>
      </details>
      {!error && !data?.items?.length && (
        <section className="st-card">
          <h2>No fresh signals to show.</h2>
          <p>
            {data?.opted_in
              ? "Your preferences are saved. We’ll only surface a signal with supporting examples."
              : "Opt in when you want a fresh starting point."}
          </p>
        </section>
      )}
      {(data?.items as Alert[] | undefined)?.map((a) => (
        <section className="st-card" key={a.id}>
          <p className="st-hint">
            Observed {new Date(a.observed_at).toLocaleString("en-IN")}
          </p>
          <h2>{a.title}</h2>
          <p>{a.limitations}</p>
          <details>
            <summary>Supporting examples</summary>
            <p>
              Signal confidence:{" "}
              {Number(a.confidence).toLocaleString("en-IN", {
                style: "percent",
              })}
              . This does not predict your performance.
            </p>
            <ul>
              {a.examples.map((e, i) => (
                <li key={i}>
                  <a href={e.url} target="_blank" rel="noopener noreferrer">
                    {e.account} · original Reel ↗
                  </a>
                </li>
              ))}
            </ul>
            <p>Expires {new Date(a.expires_at).toLocaleString("en-IN")}.</p>
          </details>
          <form action={draftFromTrend}>
            <input type="hidden" name="alert" value={a.id} />
            <label>
              Your angle
              <input
                name="angle"
                required
                maxLength={180}
                placeholder="How would you make this your own?"
              />
            </label>
            <button className="st-btn primary">Open a Reel draft →</button>
          </form>
        </section>
      ))}
    </>
  );
}
