import { notFound } from "next/navigation";
import { reviewAction } from "@/features/trust/actions";
import { Desk } from "@/features/trust/desk";
import "@/features/trust/trust.css";
export const metadata = { title: "Safety reviews · AURA" };
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ area?: string }>;
}) {
  const area = (await searchParams).area ?? "moderation";
  const result = await reviewAction(area, "read", {});
  if (!result || !("queue" in result)) notFound();
  return <Desk key={area} area={area} initial={result.queue} />;
}
