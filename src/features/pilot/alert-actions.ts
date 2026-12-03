"use server";
import { redirect } from "next/navigation";
import { z } from "zod";
import { studioContext } from "@/server/studio/service";
import { fresh } from "@/features/content-studio/model";
export async function setTrendPreferences(form: FormData) {
  const interval = z.coerce
    .number()
    .int()
    .min(1)
    .max(8760)
    .safeParse(form.get("interval"));
  if (!interval.success) redirect("/creator/trends?notice=input");
  const { client, workspaceId } = await studioContext();
  const { error } = await client.rpc("aura_pilot_alert_preferences", {
    p_workspace: workspaceId,
    p_opted_in: form.get("enabled") === "yes",
    p_interval: interval.data,
  });
  redirect("/creator/trends?notice=" + (error ? "failed" : "saved"));
}
export async function draftFromTrend(form: FormData) {
  const value = z
    .object({ alert: z.uuid(), angle: z.string().trim().min(1).max(180) })
    .safeParse(Object.fromEntries(form));
  if (!value.success) redirect("/creator/trends?notice=input");
  const { client, workspaceId } = await studioContext();
  const { data, error } = await client.rpc("aura_pilot_alert_inbox", {
    p_workspace: workspaceId,
  });
  const signal = data?.items?.find(
    (a: { id: string }) => a.id === value.data.alert,
  );
  if (error || !signal) redirect("/creator/trends?notice=expired");
  const item = {
    ...fresh(),
    id: signal.id,
    sourceAlert: signal.id,
    title: value.data.angle,
    stage: "Drafting",
    reference: signal.examples[0]?.url ?? "",
    body: `HOOK\n\nSCRIPT\n\nYOUR ANGLE\n${value.data.angle}`,
    production: "SHOT LIST\n\nOpening frame\nDemonstration\nPayoff",
    observation: `Source pattern: ${signal.title}\nLimitations: ${signal.limitations}`,
  };
  const existing = await client.rpc("aura_content_read", {
    p_workspace: workspaceId,
    p_item: item.id,
  });
  if (existing.error) redirect("/creator/trends?notice=failed");
  if (!existing.data?.length) {
    const saved = await client.rpc("aura_content_save", {
      p_workspace: workspaceId,
      p_item: item,
      p_expected: 0,
    });
    if (saved.error) redirect("/creator/trends?notice=failed");
  }
  redirect(`/creator/content?draft=${item.id}`);
}
