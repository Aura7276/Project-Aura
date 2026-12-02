import Link from "next/link";
const notices: Record<string, string> = {
  disabled: "Uploads are not enabled yet.",
  invalid: "Choose your own MP4 video, up to 50 MB, and confirm ownership.",
  failed: "The upload could not finish. Please retry later.",
  pending:
    "Your original is stored privately and awaiting a security scan. No audit has been generated.",
};
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ notice?: string }>;
}) {
  const { notice } = await searchParams;
  const enabled = process.env.AURA_REEL_UPLOADS === "enabled";
  return (
    <>
      <Link href="/creator/socials">← Social accounts</Link>
      <header className="studio-opening">
        <h1>Start with your original.</h1>
        <p>No Instagram media access? Bring the Reel you made.</p>
      </header>
      {notice && notices[notice] && <p role="status">{notices[notice]}</p>}
      <section className="st-card">
        <h2>Your Reel, kept private</h2>
        <p>
          Uploads don’t include Instagram performance data. Files wait for
          security scanning before they can be used.
        </p>
        {enabled ? (
          <form
            action="/api/creator/reel-original"
            method="post"
            encType="multipart/form-data"
          >
            <label>
              Original MP4 · up to 50 MB
              <input type="file" name="file" accept="video/mp4" required />
            </label>
            <label>
              <input type="checkbox" name="owned" value="yes" required /> I own
              this video and can share it for analysis.
            </label>
            <button className="st-btn primary">Upload original</button>
          </form>
        ) : (
          <p role="status">
            Original uploads are being prepared. You can still add manual
            observations.
          </p>
        )}
      </section>
    </>
  );
}
