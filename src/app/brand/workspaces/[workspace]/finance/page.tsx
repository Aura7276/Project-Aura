import { z } from "zod";
import { notFound } from "next/navigation";
import { eligible } from "@/server/auth/session";
import { FinanceStudio } from "@/features/brand-finance/studio";
import { emptyFinance } from "@/features/brand-finance/model";
import {
  readFinance,
  saveFinance,
  exportFinance,
} from "@/features/brand-finance/actions";
export const metadata = {
  title: "Finance · Brand Studio",
  robots: { index: false, follow: false },
};
export default async function Page({
  params,
}: {
  params: Promise<{ workspace: string }>;
}) {
  const { workspace } = await params;
  if (!z.uuid().safeParse(workspace).success) notFound();
  const { client } = await eligible();
  const { data, error } = await client.rpc("aura_workspaces");
  const member = (
    data as { id: string; name: string; kind: string; status: string }[] | null
  )?.find(
    (w) => w.id === workspace && w.kind === "brand" && w.status !== "suspended",
  );
  if (error || !member) notFound();
  const result = await readFinance(workspace);
  return (
    <main>
      <FinanceStudio
        initial={result.finance ?? emptyFinance}
        workspace={member}
        offline={!result.finance}
        execute={saveFinance.bind(null, workspace)}
        refresh={readFinance.bind(null, workspace)}
        exportData={exportFinance.bind(null, workspace)}
      />
    </main>
  );
}
