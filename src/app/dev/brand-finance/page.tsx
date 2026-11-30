import { notFound } from "next/navigation";
import { FinancePreview } from "@/features/brand-finance/preview-client";
export const metadata = {
  title: "Finance preview · AURA",
  robots: { index: false, follow: false },
};
export default function Page() {
  if (process.env.NODE_ENV !== "development") notFound();
  return (
    <main>
      <FinancePreview />
    </main>
  );
}
