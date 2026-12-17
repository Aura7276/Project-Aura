import { notFound } from "next/navigation";
import { eligible } from "@/server/auth/session";
import { Desk } from "@/features/care/desk";
export const metadata = { title: "Support & governance · AURA" };
export default async function Page() {
  const { client } = await eligible();
  if (!process.env.AURA_CONTROL_ENVIRONMENT) notFound();
  const { data, error } = await client.rpc("aura_control_centre", {
    p_environment: process.env.AURA_CONTROL_ENVIRONMENT,
  });
  if (
    error ||
    !data?.areas?.some((x: string) =>
      ["support", "finance", "security", "moderation", "verification"].includes(
        x,
      ),
    )
  )
    notFound();
  return <Desk />;
}
