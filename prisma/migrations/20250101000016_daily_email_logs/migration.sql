-- Throttle log for the daily-development email: one row per (employee, day)
-- emailed, so the daily runner never double-sends.
CREATE TABLE "daily_email_logs" (
    "id" TEXT NOT NULL,
    "tenantId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "day" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "daily_email_logs_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "daily_email_logs_userId_day_key" ON "daily_email_logs"("userId", "day");
CREATE INDEX "daily_email_logs_tenantId_idx" ON "daily_email_logs"("tenantId");

ALTER TABLE "daily_email_logs" ADD CONSTRAINT "daily_email_logs_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "tenants"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "daily_email_logs" ADD CONSTRAINT "daily_email_logs_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- RLS (tenant isolation), consistent with every other tenant-scoped table.
DO $$
BEGIN
  EXECUTE 'ALTER TABLE "daily_email_logs" ENABLE ROW LEVEL SECURITY';
  EXECUTE 'ALTER TABLE "daily_email_logs" FORCE ROW LEVEL SECURITY';
  EXECUTE 'DROP POLICY IF EXISTS tenant_isolation ON "daily_email_logs"';
  EXECUTE $p$
    CREATE POLICY tenant_isolation ON "daily_email_logs"
    USING ("tenantId" = current_tenant_id())
    WITH CHECK ("tenantId" = current_tenant_id());
  $p$;
END $$;
