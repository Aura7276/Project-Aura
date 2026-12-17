import Link from "next/link";
import { eligible } from "@/server/auth/session";
import { trustAction } from "@/features/trust/actions";
import { TrustCentre } from "@/features/trust/centre";
import "@/features/trust/trust.css";
export const metadata = { title: "Trust Centre · AURA" };
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ w?: string; creator?: string }>;
}) {
  const { client } = await eligible();
  const { w, creator } = await searchParams;
  const { data, error } = await client.rpc("aura_workspaces");
  const rows = (data ?? []) as { id: string; name: string; kind: string }[];
  const selected =
    creator === "1" ? rows.find((x) => x.kind === "creator")?.id : w;
  const state = selected ? await trustAction(selected, "read", {}) : null;
  if (state) return <TrustCentre initial={state} key={state.id} />;
  return (
    <main className="trust">
      <Link href="/workspaces">← Workspaces</Link>
      <h1>Trust Centre</h1>
      {(error || selected || creator) && (
        <p role="alert">We can’t open that workspace right now.</p>
      )}
      {rows.map((x) => (
        <Link key={x.id} className="tr-row" href={"/trust?w=" + x.id}>
          {x.name}
          <small>{x.kind} →</small>
        </Link>
      ))}
    </main>
  );
}
