import { describe, it, expect } from "vitest";
import {
  DAILY_TIPS,
  trackForCategory,
  tipPool,
  pickDailyTip,
  computeStreak,
  dayKey,
  type DailyTip,
} from "../daily";

describe("daily content integrity", () => {
  it("every tip is bilingual and has a check with exactly one correct option", () => {
    for (const tip of DAILY_TIPS) {
      expect(tip.titleAr.trim().length).toBeGreaterThan(0);
      expect(tip.bodyAr.trim().length).toBeGreaterThan(0);
      expect(tip.takeawayAr.trim().length).toBeGreaterThan(0);
      expect(tip.check.questionAr.trim().length).toBeGreaterThan(0);
      expect(tip.check.options.length).toBeGreaterThanOrEqual(2);
      expect(tip.check.options.filter((o) => o.correct).length).toBe(1);
      for (const o of tip.check.options) {
        expect(o.textAr.trim().length).toBeGreaterThan(0);
      }
    }
  });

  it("has unique tip ids", () => {
    const ids = DAILY_TIPS.map((t) => t.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("ships tips for each field", () => {
    for (const track of ["construction", "engineering", "logistics", "general"] as const) {
      expect(DAILY_TIPS.some((t) => t.track === track)).toBe(true);
    }
  });
});

describe("trackForCategory", () => {
  it("maps department tracks to daily fields", () => {
    expect(trackForCategory("Construction & Contracting")).toBe("construction");
    expect(trackForCategory("Engineering & Design")).toBe("engineering");
    expect(trackForCategory("Logistics & Transportation")).toBe("logistics");
    expect(trackForCategory("Accounting & Finance")).toBe("general");
    expect(trackForCategory(null)).toBe("general");
  });
});

describe("tipPool", () => {
  it("includes the field's tips plus general for a specific field", () => {
    const pool = tipPool("construction");
    expect(pool.some((t) => t.track === "construction")).toBe(true);
    expect(pool.some((t) => t.track === "general")).toBe(true);
    expect(pool.every((t) => t.track === "construction" || t.track === "general")).toBe(true);
  });

  it("is only general tips for the general field", () => {
    expect(tipPool("general").every((t) => t.track === "general")).toBe(true);
  });
});

describe("pickDailyTip", () => {
  it("is deterministic for the same field + day", () => {
    const d = new Date("2026-12-11T10:00:00Z");
    expect(pickDailyTip("logistics", d)?.id).toBe(pickDailyTip("logistics", d)?.id);
  });

  it("rotates day to day and comes from the field's pool", () => {
    const d1 = new Date("2026-12-11T00:00:00Z");
    const d2 = new Date("2026-12-12T00:00:00Z");
    const poolIds = new Set(tipPool("engineering").map((t) => t.id));
    const a = pickDailyTip("engineering", d1)!;
    const b = pickDailyTip("engineering", d2)!;
    expect(poolIds.has(a.id)).toBe(true);
    expect(poolIds.has(b.id)).toBe(true);
    expect(a.id).not.toBe(b.id); // adjacent days differ
  });
});

describe("computeStreak", () => {
  const today = new Date("2026-12-11T12:00:00Z");
  const k = (offset: number) => dayKey(new Date(today.getTime() + offset * 86_400_000));

  it("counts consecutive days ending today", () => {
    expect(computeStreak([k(0), k(-1), k(-2)], today)).toBe(3);
  });

  it("gives grace for today — a streak through yesterday still counts", () => {
    expect(computeStreak([k(-1), k(-2)], today)).toBe(2);
  });

  it("breaks when a day is missed", () => {
    // today + 2 days ago, but yesterday missing → only today counts
    expect(computeStreak([k(0), k(-2), k(-3)], today)).toBe(1);
  });

  it("is zero with no recent completions", () => {
    expect(computeStreak([k(-3), k(-4)], today)).toBe(0);
  });

  it("handles an empty history", () => {
    const tips: DailyTip[] = DAILY_TIPS;
    expect(tips.length).toBeGreaterThan(0);
    expect(computeStreak([], today)).toBe(0);
  });
});
