"use client";

import { useActionState, useState } from "react";
import { markDailyDoneAction, type DailyDoneState } from "./actions";

export interface DailyCheckOptionVM {
  text: string;
  correct: boolean;
}

export interface DailyClientLabels {
  check: string;
  correct: string;
  incorrect: string;
  markDone: string;
  marking: string;
  doneToday: string;
}

const initial: DailyDoneState = {};

export function DailyClient({
  tipId,
  question,
  options,
  alreadyDone,
  labels,
}: {
  tipId: string;
  question: string;
  options: DailyCheckOptionVM[];
  alreadyDone: boolean;
  labels: DailyClientLabels;
}) {
  const [selected, setSelected] = useState<number | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [state, formAction, pending] = useActionState(
    markDailyDoneAction,
    initial
  );
  const done = alreadyDone || state.ok;

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-slate-200 bg-white p-5">
        <p className="font-medium text-slate-900">{question}</p>
        <div className="mt-3 space-y-2">
          {options.map((o, i) => {
            const chosen = selected === i;
            let cls = "border-slate-200 hover:bg-slate-50";
            if (revealed) {
              if (o.correct) cls = "border-emerald-300 bg-emerald-50";
              else if (chosen) cls = "border-rose-300 bg-rose-50";
            } else if (chosen) {
              cls = "border-brand-400 bg-brand-50";
            }
            return (
              <label
                key={i}
                className={`flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-2 text-sm text-slate-700 ${cls}`}
              >
                <input
                  type="radio"
                  name="daily-check"
                  checked={chosen}
                  disabled={revealed}
                  onChange={() => setSelected(i)}
                  className="h-4 w-4 text-brand-600"
                />
                <span>{o.text}</span>
                {revealed && o.correct ? <span className="ms-auto">✓</span> : null}
              </label>
            );
          })}
        </div>
        {!revealed ? (
          <button
            type="button"
            disabled={selected === null}
            onClick={() => setRevealed(true)}
            className="mt-3 rounded-lg bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-700 disabled:opacity-50"
          >
            {labels.check}
          </button>
        ) : (
          <p
            className={`mt-3 text-sm font-medium ${
              selected !== null && options[selected]?.correct
                ? "text-emerald-700"
                : "text-rose-700"
            }`}
          >
            {selected !== null && options[selected]?.correct
              ? labels.correct
              : labels.incorrect}
          </p>
        )}
      </div>

      {done ? (
        <p className="inline-flex items-center gap-2 rounded-lg bg-emerald-50 px-3 py-2 text-sm font-medium text-emerald-800">
          ✓ {labels.doneToday}
        </p>
      ) : (
        <form action={formAction}>
          <input type="hidden" name="tipId" value={tipId} />
          <button
            type="submit"
            disabled={pending}
            className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-700 disabled:opacity-60"
          >
            {pending ? labels.marking : labels.markDone}
          </button>
        </form>
      )}
    </div>
  );
}
