"use server";
import { eligible } from "@/server/auth/session";
import { change, type Billing, type Change } from "./model";
export async function updateBilling(input: Change): Promise<Billing | null> {
  const parsed = change.safeParse(input);
  if (!parsed.success) return null;
  const { client } = await eligible();
  const { workspace, plan, cycle, action } = parsed.data;
  const r = await client.rpc("aura_billing_workspace", {
    p_workspace: workspace,
    p_action: action,
    p_plan: plan,
    p_cadence: cycle,
  });
  if (r.error) return null;
  return r.data;
}
