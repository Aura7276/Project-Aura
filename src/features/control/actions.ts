"use server";
import { z } from "zod";
import { eligible } from "@/server/auth/session";
import type { ResponseData, Input } from "./model";
const command = z.enum([
  "read",
  "review",
  "search",
  "create",
  "claim",
  "note",
  "resolve",
  "escalate",
  "case",
  "propose",
  "approve",
  "decline",
  "cancel",
]);
const fields = z.partialRecord(
  z.enum([
    "area",
    "title",
    "priority",
    "id",
    "version",
    "query",
    "reason",
    "kind",
    "target",
    "value",
  ]),
  z.string().trim().max(500),
);
export async function control(
  action: string,
  input: Input,
): Promise<ResponseData> {
  const env = process.env.AURA_CONTROL_ENVIRONMENT;
  if (
    !env ||
    !(process.env.NODE_ENV === "development"
      ? env === "development"
      : env === "staging" || env === "production") ||
    !command.safeParse(action).success
  )
    return null;
  const payload = fields.safeParse(input);
  if (!payload.success) return null;
  const { client } = await eligible();
  const { data, error } = await client.rpc("aura_control_centre", {
    p_environment: env,
    p_action: action,
    p_data: payload.data,
  });
  return error ? null : data;
}
