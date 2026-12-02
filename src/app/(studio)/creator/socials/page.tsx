import { ListView } from "@/features/creator-social/views";
import Link from "next/link";
import { pilotEnabled } from "@/config/pilot";
export const metadata = { title: "Social accounts" };
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return (
    <>
      {pilotEnabled && (
        <p>
          <Link className="st-btn" href="/creator/socials/original">
            Have the original Reel? Upload it privately
          </Link>
        </p>
      )}
      <ListView sp={await searchParams} />
    </>
  );
}
