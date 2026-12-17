"use server";
import { eligible } from "@/server/auth/session";
import { z } from "zod";
import type { Input, Trust, Review } from "./model";
const fields = z.partialRecord(
  z.enum([
    "id",
    "target",
    "category",
    "kind",
    "body",
    "reference",
    "revision",
    "notice",
    "reason",
    "decision",
  ]),
  z.string().trim().max(1200),
);
export async function trustAction(
  w: string,
  action: string,
  input: Input,
): Promise<Trust | null> {
  const params = fields.safeParse(input);
  if (
    !params.success ||
    !z.uuid().safeParse(w).success ||
    ![
      "read",
      "block",
      "unblock",
      "report",
      "reply",
      "request",
      "appeal",
      "feedback",
    ].includes(action)
  )
    return null;
  const { client } = await eligible();
  const { data, error } = await client.rpc("aura_trust_centre", {
    p_workspace: w,
    p_action: action,
    p_data: params.data,
  });
  return error ? null : data;
}
export async function reviewAction(
  area: string,
  action: string,
  input: Input,
): Promise<Review | null> {
  const env = process.env.AURA_CONTROL_ENVIRONMENT;
  const params = fields.safeParse(input);
  if (
    !(process.env.NODE_ENV === "development"
      ? env === "development"
      : env === "staging" || env === "production") ||
    !params.success ||
    !["moderation", "verification"].includes(area) ||
    !["read", "open", "ask", "decide", "resolve"].includes(action)
  )
    return null;
  const { client } = await eligible();
  const { data, error } = await client.rpc("aura_trust_review", {
    p_environment: env,
    p_area: area,
    p_action: action,
    p_data: params.data,
  });
  return error ? null : data;
}
