import { execFileSync } from "node:child_process";
import { describe, it, beforeAll, afterAll } from "vitest";
const enabled = process.env.AURA_TEST_DB === "1";
const db = "aura_m22_" + process.pid + "_" + Date.now();
const migrations = [
  "tests/db/fixtures/auth_stub.sql",
  "supabase/migrations/20261125000100_m02_identity.sql",
  "supabase/migrations/20261126000100_m03_creator_onboarding.sql",
  "supabase/migrations/20261127000100_m04_creator_dashboard.sql",
  "tests/db/fixtures/storage_stub.sql",
  "supabase/migrations/20261128000100_m05_social_accounts.sql",
  "supabase/migrations/20261129000100_m06_creator_analytics.sql",
  "supabase/migrations/20261130000100_m07_growth_studio.sql",
  "supabase/migrations/20261130000200_m08_content_studio.sql",
  "supabase/migrations/20261201000100_m09_creator_profile.sql",
  "supabase/migrations/20261202000100_m10_campaign_marketplace.sql",
  "supabase/migrations/20261203000100_m11_applications.sql",
  "supabase/migrations/20261204000100_reserve_m07_m08_routes.sql",
  "supabase/migrations/20261205000100_m12_collaboration_workspace.sql",
  "supabase/migrations/20261206000100_m13_commercial_workspace.sql",
  "supabase/migrations/20261207000100_m14_brand_onboarding.sql",
  "supabase/migrations/20261207000200_reserve_m12_m13_routes.sql",
  "supabase/migrations/20261208000100_m15_brand_dashboard.sql",
  "supabase/migrations/20261208000200_reserve_brand_studio_routes.sql",
  "supabase/migrations/20261209000100_m17_campaign_management.sql",
  "supabase/migrations/20261210000100_m18_selection.sql",
  "supabase/migrations/20261211000100_m19_monitoring.sql",
  "supabase/migrations/20261212000100_m20_brand_ai.sql",
  "supabase/migrations/20261212000200_reserve_brand_assistant_route.sql",
  "supabase/migrations/20261214000100_m22_brand_finance.sql",
];
const run = (database: string, args: string[]) =>
  execFileSync(
    "psql",
    ["-X", "-q", "-v", "ON_ERROR_STOP=1", "-d", database, ...args],
    { encoding: "utf8", maxBuffer: 20_000_000 },
  );
describe.skipIf(!enabled)(
  "M22 disposable PostgreSQL authorization and accounting",
  () => {
    let created = false;
    beforeAll(() => {
      run("postgres", ["-c", "create database " + db]);
      created = true;
      for (const file of migrations) run(db, ["-f", file]);
    }, 120000);
    afterAll(() => {
      if (created)
        run("postgres", ["-c", "drop database " + db + " with (force)"]);
    });
    it("enforces tenant isolation, deny-by-default RLS, idempotency, budget limits, payment allocations and reversals", () => {
      run(db, ["-f", "tests/db/m22_rls.sql"]);
    });
  },
);
