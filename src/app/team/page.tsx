import { eligible } from "@/server/auth/session";
import { TeamSpace, TeamIndex } from "@/features/team/space";
import type { Directory } from "@/features/team/model";
import Link from "next/link";
import { z } from "zod";
export const metadata = { title: "Team access · AURA" };
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ w?: string; creator?: string }>;
}) {
  const { client } = await eligible();
  const { w, creator } = await searchParams;
  const { data, error } = await client.rpc("aura_team_index");
  const directory = data as Directory | null;
  const id = creator
    ? (await client.rpc("aura_workspaces")).data?.find(
        (t: { kind: string; role: string }) =>
          t.kind === "creator" && t.role === "owner",
      )?.id
    : w;
  if (!error && directory) {
    if (!id) return <TeamIndex directory={directory} />;
    if (
      z.uuid().safeParse(id).success &&
      directory.teams.some((t) => t.id === id)
    ) {
      const r = await client.rpc("aura_team", { p_workspace: id });
      if (!r.error && r.data) return <TeamSpace key={id} team={r.data} />;
    }
  }
  return (
    <main className="shell" style={{ paddingBlock: 80 }}>
      <h1>Team access unavailable</h1>
      <p>Check your workspace or try again later.</p>
      <Link href="/workspaces">Back to workspaces</Link>
    </main>
  );
}
