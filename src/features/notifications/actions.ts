"use server";
import { eligible } from "@/server/auth/session";
import { operation, type Operation, type Feed } from "./model";
import { z } from "zod";
export async function notifications(
  workspace: string,
  input: Operation,
): Promise<Feed | null> {
  const parsed = operation.safeParse(input);
  if (!z.uuid().safeParse(workspace).success || !parsed.success) return null;
  const { client } = await eligible();
  const op = parsed.data;
  const { data, error } = await client.rpc("aura_notifications", {
    p_workspace: workspace,
    p_action: op.action,
    p_payload: op.action === "settings" ? op.settings : op,
  });
  if (
    error ||
    !data ||
    (data.destination &&
      data.destination !== "/account/support" &&
      !/^\/(creator|brand|agency|collaborations|security|workspaces|team|billing|trust)(?:[/?][a-z0-9/=?-]*)?$/.test(
        data.destination,
      ))
  )
    return null;
  return data as Feed;
}
