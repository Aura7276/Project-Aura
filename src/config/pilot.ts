import "server-only";

/** Keep the full product available when the pilot is disabled. */
export const pilotEnabled = process.env.AURA_PILOT_ENABLED !== "false";
