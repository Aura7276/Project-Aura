import { eligible } from "@/server/auth/session";
import { BillingSpace } from "@/features/billing/space";
import Link from "next/link";
import { ChevronRight, ArrowLeft } from "lucide-react";
import "@/features/billing/billing.css";
export const metadata = { title: "Plan & usage · AURA" };
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ w?: string; creator?: string }>;
}) {
  const { client } = await eligible();
  const { w, creator } = await searchParams;
  const { data, error } = await client.rpc("aura_workspaces");
  type Workspace = {
    id: string;
    kind: string;
    name: string;
    status: string;
    role: string;
  };
  const teams = ((data ?? []) as Workspace[]).filter(
    (x) =>
      x.status === "open" &&
      (x.role === "owner" || (x.kind !== "creator" && x.role === "admin")),
  );
  const selected = teams.find((t) =>
    creator === "1" ? t.kind === "creator" : t.id === w,
  );
  if (selected) {
    const r = await client.rpc("aura_billing_workspace", {
      p_workspace: selected.id,
    });
    if (!r.error && r.data)
      return <BillingSpace key={selected.id} initial={r.data} />;
  }
  return (
    <main className="bp bp-index">
      <Link href="/workspaces">
        <ArrowLeft />
        Workspaces
      </Link>
      <h1>Plan & usage</h1>
      {(error || w || creator) && (
        <p role="alert">Billing is unavailable for this workspace.</p>
      )}
      {!error && !teams.length && (
        <p>Ask your workspace owner about your plan.</p>
      )}
      {teams.map((t) => (
        <Link className="bp-team" key={t.id} href={"/billing?w=" + t.id}>
          {t.name}
          <small>{t.kind}</small>
          <ChevronRight />
        </Link>
      ))}
    </main>
  );
}
