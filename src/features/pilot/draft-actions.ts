"use server";
import { redirect } from "next/navigation";
import { z } from "zod";
import { studioContext } from "@/server/studio/service";
import { fresh } from "@/features/content-studio/model";
import type { ReelReview } from "./reviews";
export async function draftFromReview(form: FormData) {
  const id = z.uuid().safeParse(form.get("review"));
  if (!id.success) redirect("/creator/analytics/reels");
  const { client, workspaceId } = await studioContext();
  const { data, error } = await client.rpc("aura_pilot_reviews", {
    p_workspace: workspaceId,
  });
  const r = (data as ReelReview[] | null)?.find((r) => r.id === id.data);
  if (error || !r) redirect("/creator/analytics/reels?notice=failed");
  const item = {
    ...fresh(),
    id: r.id,
    sourceReview: r.id,
    title: r.next_test.slice(0, 180),
    stage: "Drafting",
    reference: r.source,
    body: `HOOK\n\nSCRIPT\n\nNEXT TEST\n${r.next_test}`,
    production: "SHOT LIST\n\n1. Opening frame\n2. Demonstration\n3. Payoff",
    observation: `Hypothesis: ${r.hypothesis}\nLimitations: ${r.limitations}`,
  };
  const existing = await client.rpc("aura_content_read", {
    p_workspace: workspaceId,
    p_item: item.id,
  });
  if (existing.error) redirect("/creator/content?notice=failed");
  if (!existing.data?.length) {
    const saved = await client.rpc("aura_content_save", {
      p_workspace: workspaceId,
      p_item: item,
      p_expected: 0,
    });
    if (saved.error) redirect("/creator/content?notice=failed");
  }
  redirect(`/creator/content?draft=${item.id}`);
}
