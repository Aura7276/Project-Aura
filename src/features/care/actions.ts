"use server";
import { z } from "zod";
import { eligible } from "@/server/auth/session";
import type { Input, Result, DeskResult } from "./model";
const fields = z.partialRecord(
  z.enum([
    "id",
    "workspace",
    "revision",
    "category",
    "confirm",
    "title",
    "body",
    "rating",
    "purpose",
    "version",
    "enabled",
    "reason",
    "kind",
    "area",
    "due",
    "review",
    "evidence",
    "classification",
    "responsible",
    "state",
  ]),
  z.string().trim().max(2000),
);
export async function accountAction(
  action: string,
  input: Input,
): Promise<Result | null> {
  const parsed = fields.safeParse(input);
  if (
    !parsed.success ||
    ![
      "read",
      "export",
      "choice",
      "social",
      "kit",
      "audience",
      "unpublish",
      "disconnect",
      "memory",
      "create",
      "rate",
      "reply",
      "escalate",
    ].includes(action)
  )
    return null;
  const { client } = await eligible();
  const { data, error } = await client.rpc("aura_privacy", {
    p_action: action,
    p_data: parsed.data,
  });
  return error ? null : data;
}
export async function staffAction(
  action: string,
  input: Input,
): Promise<DeskResult | null> {
  const env = process.env.AURA_CONTROL_ENVIRONMENT;
  const parsed = fields.safeParse(input);
  if (
    !(process.env.NODE_ENV === "development"
      ? env === "development"
      : env === "staging" || env === "production") ||
    !parsed.success ||
    ![
      "read",
      "claim",
      "respond",
      "schedule",
      "resolve",
      "route",
      "record",
    ].includes(action)
  )
    return null;
  const { client } = await eligible();
  const { data, error } = await client.rpc("aura_care_desk", {
    p_environment: env,
    p_action: action,
    p_data: parsed.data,
  });
  return error ? null : data;
}
