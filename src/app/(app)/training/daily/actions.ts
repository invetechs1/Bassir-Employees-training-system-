"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireSession } from "@/lib/auth";
import { withTenant } from "@/lib/tenant-db";
import { dayKey } from "@/lib/daily";

const Schema = z.object({ tipId: z.string().min(1).max(80) });

export interface DailyDoneState {
  ok?: boolean;
  error?: string;
}

/**
 * Record that the current employee completed today's development micro-lesson.
 * Idempotent per (user, day) via the unique constraint, so clicking twice is
 * harmless.
 */
export async function markDailyDoneAction(
  _prev: DailyDoneState,
  formData: FormData
): Promise<DailyDoneState> {
  const session = await requireSession();
  const parsed = Schema.safeParse({ tipId: formData.get("tipId") });
  if (!parsed.success) return { error: "Invalid request" };

  const day = dayKey(new Date());

  await withTenant(session.tenantId, async (tx) => {
    const existing = await tx.dailyCompletion.findFirst({
      where: { userId: session.userId, day },
      select: { id: true },
    });
    if (existing) return;
    await tx.dailyCompletion.create({
      data: {
        tenantId: session.tenantId,
        userId: session.userId,
        day,
        tipId: parsed.data.tipId,
      },
    });
  });

  revalidatePath("/training/daily");
  revalidatePath("/dashboard");
  return { ok: true };
}
