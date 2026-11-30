"use server";
import { z } from "zod";
import { eligible } from "@/server/auth/session";
import { commandSchema, csv, type Command, type Finance } from "./model";
export async function readFinance(
  workspace: string,
): Promise<{ finance?: Finance; error?: string }> {
  if (!z.uuid().safeParse(workspace).success)
    return { error: "Choose a Brand workspace." };
  const { client } = await eligible();
  const { data, error } = await client.rpc("aura_finance_read", {
    p_workspace: workspace,
  });
  return error || !data
    ? {
        error:
          "Finance is unavailable. Your administrator needs to configure the Finance database and access.",
      }
    : { finance: data as Finance };
}
export async function saveFinance(
  workspace: string,
  command: Command,
  request: string,
  revision: number,
): Promise<{ finance?: Finance; error?: string }> {
  const parsed = commandSchema.safeParse(command);
  if (
    !parsed.success ||
    !z.uuid().safeParse(workspace).success ||
    !z.uuid().safeParse(request).success ||
    !Number.isSafeInteger(revision) ||
    revision < 0
  )
    return {
      error: parsed.success
        ? "Invalid request."
        : parsed.error.issues[0].message,
    };
  const { client } = await eligible();
  const { data, error } = await client.rpc("aura_finance_command", {
    p_workspace: workspace,
    p_request: request,
    p_expected: revision,
    p_command: parsed.data,
  });
  return error
    ? {
        error:
          error.code === "40001"
            ? "Finance changed in another session. Refresh before saving."
            : error.code === "23514"
              ? "This would exceed the available budget or obligation balance. Review the amounts."
              : "Could not save. Check your permissions, dates, references and current record status.",
      }
    : { finance: data as Finance };
}
export async function exportFinance(
  workspace: string,
  currency: string,
  start = "",
  end = "",
) {
  if (
    (start && !z.iso.date().safeParse(start).success) ||
    (end && !z.iso.date().safeParse(end).success) ||
    (start && end && start > end)
  )
    return { error: "Choose a valid report period." };
  if (
    !z.uuid().safeParse(workspace).success ||
    !z
      .string()
      .regex(/^[A-Z]{3}$/)
      .safeParse(currency).success
  )
    return { error: "Invalid export." };
  const { client } = await eligible();
  const { data, error } = await client.rpc("aura_finance_export", {
    p_workspace: workspace,
  });
  return error || !data
    ? { error: "Export is unavailable or you do not have export permission." }
    : { content: csv(data as Finance, currency, start, end) };
}
