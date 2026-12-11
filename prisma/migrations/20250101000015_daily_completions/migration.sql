-- Daily development ("يوميات التطوير") streak log: one row per (employee, day)
-- when the employee completes that day's micro-lesson.
CREATE TABLE "daily_completions" (
    "id" TEXT NOT NULL,
    "tenantId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "day" TEXT NOT NULL,
    "tipId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "daily_completions_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "daily_completions_userId_day_key" ON "daily_completions"("userId", "day");
CREATE INDEX "daily_completions_tenantId_idx" ON "daily_completions"("tenantId");
CREATE INDEX "daily_completions_userId_idx" ON "daily_completions"("userId");

ALTER TABLE "daily_completions" ADD CONSTRAINT "daily_completions_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "tenants"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "daily_completions" ADD CONSTRAINT "daily_completions_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- RLS (tenant isolation), consistent with every other tenant-scoped table.
DO $$
BEGIN
  EXECUTE 'ALTER TABLE "daily_completions" ENABLE ROW LEVEL SECURITY';
  EXECUTE 'ALTER TABLE "daily_completions" FORCE ROW LEVEL SECURITY';
  EXECUTE 'DROP POLICY IF EXISTS tenant_isolation ON "daily_completions"';
  EXECUTE $p$
    CREATE POLICY tenant_isolation ON "daily_completions"
    USING ("tenantId" = current_tenant_id())
    WITH CHECK ("tenantId" = current_tenant_id());
  $p$;
END $$;
