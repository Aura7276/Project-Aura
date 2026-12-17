import { notFound } from "next/navigation";
import { control } from "@/features/control/actions";
import { ControlCentre } from "@/features/control/centre";
export const metadata = { title: "Control Centre · AURA" };
export default async function Page() {
  const snapshot = await control("read", {});
  if (!snapshot || !("areas" in snapshot)) notFound();
  return <ControlCentre initial={snapshot} />;
}
