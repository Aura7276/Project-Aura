"use server";
import { z } from "zod";
import { eligible } from "@/server/auth/session";
import { actions, input, type Action, type Payload } from "./model";
export async function updateTeam(w: string, action: Action, data: Payload) {
  const { client } = await eligible();
  const parsed = input.safeParse(data);
  if (
    !parsed.success ||
    !z.uuid().safeParse(w).success ||
    !Object.hasOwn(actions, action)
  )
    return "Check the fields and try again.";
  const { error } = await client.rpc("aura_team", {
    p_workspace: w,
    p_action: action,
    p_data: parsed.data,
  });
  if (!error) return null;
  if (error.message === "No second approver")
    return "Another administrator must be available to approve this invitation.";
  if (error.message === "Verify MFA")
    return "Verify your authenticator again before making this change.";
  if (error.message === "Recipient MFA required")
    return "This member needs an authenticator first.";
  if (error.code === "23505")
    return "This assignment or request already exists.";
  if (error.message.includes("Revision conflict"))
    return "This draft has changed. Decline the old suggestion and request a new one.";
  return "This change is unavailable. Refresh to check your access and the latest version.";
}
