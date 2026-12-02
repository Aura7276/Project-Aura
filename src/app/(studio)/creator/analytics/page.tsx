import { OverviewView } from "@/features/creator-analytics/views";
import Link from "next/link";
export const metadata = { title: "Analytics" };
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return (
    <>
      <p>
        <Link className="st-btn" href="/creator/analytics/reels">
          Review a Reel →
        </Link>
      </p>
      <OverviewView sp={await searchParams} />
    </>
  );
}
