import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { providerConfig } from "@/config/environment";

// Invoke only after the source module has checked access and reserved its
// anti-abuse allowance. Service credentials are isolated to this RPC.
export async function beginCredits(
  client: Pick<SupabaseClient, "rpc">,
  workspace: string,
  operation: "creator.text" | "brand.text",
) {
  const { data, error } = await client.rpc("aura_metering_enabled");
  // Existing installations without the billing migration have no credit ledger.
  if (error?.code === "PGRST202" || (!error && data === false))
    return { finish: async () => true };
  const key = process.env.AURA_BILLING_SUPABASE_SECRET;
  if (error || data !== true || !key?.startsWith("sb_secret_")) return null;
  const worker = createClient(providerConfig().url, key, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });
  const id = crypto.randomUUID();
  async function event(action: "hold" | "success" | "failure") {
    const response = await worker.rpc("aura_credit_event", {
      p_workspace: workspace,
      p_request: id,
      p_operation: operation,
      p_action: action,
    });
    return response.error ? null : response.data;
  }
  if ((await event("hold")) !== "held") return null;
  return {
    finish: async (usable: boolean) => {
      const expected = usable ? "used" : "released";
      for (let i = 0; i < 2; i++) {
        if ((await event(usable ? "success" : "failure")) === expected)
          return true;
      }
      return false;
    },
  };
}
