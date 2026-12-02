"use server";
import { redirect } from "next/navigation";
import { pilotEnabled } from "@/config/pilot";
import { creatorContext } from "@/server/creator/service";

export async function startPilot() {
  if (!pilotEnabled) redirect("/onboarding/creator?skip=1");
  const { client, workspaceId } = await creatorContext();
  const { error } = await client.rpc("aura_creator_pilot_start", {
    p_workspace: workspaceId,
  });
  if (error) redirect("/onboarding/creator/connect?notice=setup");
  redirect("/creator/dashboard");
}
