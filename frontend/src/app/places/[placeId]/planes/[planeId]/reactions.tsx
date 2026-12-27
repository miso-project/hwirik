"use client";

import { useState } from "react";
import { ReactionIcon } from "@/components/reaction-icon";
import { type ReactionKind, REACTIONS } from "@/lib/planes";

/** 한 비행기에 하나만 고르고, 다시 누르면 취소된다. 아직 저장하지 않는다. */
export function Reactions({ counts }: { counts: Record<ReactionKind, number> }) {
  const [picked, setPicked] = useState<ReactionKind | null>(null);
  return (
    <>
      <div className="flex items-baseline justify-between px-2">
        <h2 className="text-lg font-extrabold tracking-[-0.02em]">어땠어요?</h2>
        <span className="text-[13px] font-medium text-muted">다시 누르면 취소돼요</span>
      </div>
      <div className="grid grid-cols-5 gap-1">
        {REACTIONS.map(({ kind, name }) => {
          const on = picked === kind;
          return (
            <button
              key={kind}
              type="button"
              aria-pressed={on}
              onClick={() => setPicked(on ? null : kind)}
              className={`flex flex-col items-center gap-1 rounded-[20px] pt-2.5 pb-2 ${on ? "bg-accent" : ""}`}
            >
              <ReactionIcon kind={kind} size={36} dotClassName={on ? "fill-white" : "fill-dot"} />
              <span className="text-xs font-semibold">{name}</span>
              <span className="text-sm font-extrabold tabular-nums">{counts[kind] + (on ? 1 : 0)}</span>
            </button>
          );
        })}
      </div>
    </>
  );
}
