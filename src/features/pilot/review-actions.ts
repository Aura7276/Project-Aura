"use server";
import { redirect } from "next/navigation";
import { studioContext } from "@/server/studio/service";
import { facets, reviewSchema } from "./reviews";
export async function saveReview(form: FormData) {
  const value = reviewSchema.safeParse({
    ...Object.fromEntries(form),
    observations: Object.fromEntries(facets.map((k) => [k, form.get(k) ?? ""])),
  });
  if (!value.success || !facets.some((k) => value.data.observations[k]))
    redirect("/creator/analytics/reels?notice=input");
  const { client, workspaceId } = await studioContext();
  const { source, observations, hypothesis, next_test, limitations } =
    value.data;
  const { error } = await client.rpc("aura_pilot_review_save", {
    p_workspace: workspaceId,
    p_source: source,
    p_observations: observations,
    p_hypothesis: hypothesis,
    p_next_test: next_test,
    p_limitations: limitations,
  });
  redirect("/creator/analytics/reels?notice=" + (error ? "failed" : "saved"));
}
