import Link from "next/link";
import { redirect } from "next/navigation";
import { eligible } from "@/server/auth/session";
import { Centre } from "@/features/notifications/centre";
import { notifications } from "@/features/notifications/actions";
export const metadata = { title: "Notifications · AURA" };
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ w?: string }>;
}) {
  const { w } = await searchParams;
  if (!w) redirect("/workspaces");
  const { client } = await eligible();
  const { data } = await client.rpc("aura_workspaces");
  const workspace = data?.find((item: { id: string }) => item.id === w);
  if (!workspace) redirect("/workspaces");
  if (workspace.kind === "creator") redirect("/creator/notifications");
  return (
    <main className="shell">
      <Centre
        key={w}
        workspace={w}
        initial={await notifications(w, { action: "list" })}
        name={workspace.name}
        back={"/" + workspace.kind + "?w=" + w}
      />
      <Link href="/workspaces">Switch workspace</Link>
    </main>
  );
}
