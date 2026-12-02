import { NextRequest, NextResponse } from "next/server";
import { creatorContext } from "@/server/creator/service";
import { requestClient } from "@/server/database/client";

export async function POST(request: NextRequest) {
  const respond = (notice: string) =>
    NextResponse.redirect(
      new URL(`/creator/socials/original?notice=${notice}`, request.url),
      303,
    );
  if (request.headers.get("origin") !== request.nextUrl.origin)
    return new Response(null, { status: 403 });
  if (process.env.AURA_REEL_UPLOADS !== "enabled") return respond("disabled");
  const { client, workspaceId } = await creatorContext();
  if (Number(request.headers.get("content-length") ?? 0) > 53_000_000)
    return respond("invalid");
  const form = await request.formData();
  const file = form.get("file");
  if (
    !(file instanceof File) ||
    file.type !== "video/mp4" ||
    file.size < 12 ||
    file.size > 52_428_800 ||
    form.get("owned") !== "yes"
  )
    return respond("invalid");
  const head = new Uint8Array(await file.slice(0, 12).arrayBuffer());
  if (String.fromCharCode(...head.slice(4, 8)) !== "ftyp")
    return respond("invalid");
  const { data: path, error } = await client.rpc("aura_pilot_reserve_upload", {
    p_workspace: workspaceId,
  });
  if (error || typeof path !== "string") return respond("failed");
  const storage = await requestClient();
  const result = await storage.storage
    .from("creator-reel-originals")
    .upload(path, file, { contentType: "video/mp4", upsert: false });
  return respond(result.error ? "failed" : "pending");
}
