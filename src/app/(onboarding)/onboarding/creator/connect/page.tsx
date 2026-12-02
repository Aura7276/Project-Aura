import Link from "next/link";
import { Instagram, ArrowUpRight } from "lucide-react";
import { loadState } from "@/server/creator/service";
import { startPilot } from "@/features/pilot/onboarding-actions";

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ notice?: string }>;
}) {
  await loadState();
  const notice = (await searchParams).notice;
  return (
    <>
      <p className="ob-note">Your first useful insight starts here</p>
      <h1>
        Start with what
        <br />
        you already make.
      </h1>
      <p className="ob-lede">
        Connect Instagram to bring your Reels into focus. You can also start
        without it.
      </p>
      <div className="ob-box">
        {notice === "setup" && (
          <p role="alert">
            We couldn’t open your workspace. Please retry, or complete the
            guided setup below.
          </p>
        )}
        <Instagram size={32} aria-hidden="true" />
        <h2>Instagram</h2>
        <p role="status">
          Connection is not available yet. Your account has not been connected.
        </p>
        <details>
          <summary>What happens to my content?</summary>
          <p>
            Your workspace stays private. Connecting an account never publishes
            your AURA profile or posts on your behalf.
          </p>
        </details>
        <div className="ob-actions">
          <form action={startPilot}>
            <button className="ob-btn primary">
              Skip for now <ArrowUpRight size={16} />
            </button>
          </form>
        </div>
      </div>
      <p>
        <Link href="/onboarding/creator?skip=1">
          Prefer a guided profile setup?
        </Link>
      </p>
      <Link href="/workspaces">Switch workspace</Link>
    </>
  );
}
