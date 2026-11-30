import { redirect } from "next/navigation";
import { brandContext } from "@/server/market/service";
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ w?: string }>;
}) {
  const { w } = await searchParams;
  const ctx = await brandContext(w);
  redirect("/brand/workspaces/" + ctx.workspaceId + "/finance");
}
