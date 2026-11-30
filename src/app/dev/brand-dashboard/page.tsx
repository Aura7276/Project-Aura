import { notFound } from "next/navigation";
import { BrandDashboard } from "@/features/brand-dashboard/dashboard";
import { previewHome } from "@/features/brand-dashboard/fixtures";
import { brandSections } from "@/features/brand-dashboard/model";
export const metadata = { title: "Brand dashboard preview" };
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ section?: string }>;
}) {
  if (process.env.NODE_ENV !== "development") notFound();
  const requested = (await searchParams).section;
  return (
    <main>
      <BrandDashboard
        initial={previewHome}
        preview
        initialSection={brandSections.find((s) => s === requested) ?? "Home"}
      />
    </main>
  );
}
