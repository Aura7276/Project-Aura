"use client";
import { FinanceStudio } from "./studio";
import { financeFixture } from "./fixtures";
import { previewCommand } from "./preview";
export function FinancePreview() {
  return (
    <FinanceStudio
      initial={financeFixture}
      workspace={{
        id: "15000000-0000-4000-8000-000000000001",
        name: "Studio North",
      }}
      preview
      previewRun={previewCommand}
    />
  );
}
