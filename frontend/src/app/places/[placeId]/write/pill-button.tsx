import type { ReactNode } from "react";

type PillButtonProps = { on: boolean; onClick: () => void; className: string; children: ReactNode };

/** 쪽지 아래의 작은 선택 버튼. 보이는 높이는 34px이고 누르는 높이는 44px이다. */
export function PillButton({ on, onClick, className, children }: PillButtonProps) {
  return (
    <button type="button" aria-pressed={on} onClick={onClick} className="flex h-11 items-center">
      <span
        className={`flex h-[34px] items-center gap-[5px] rounded-full px-3 font-bold ${on ? "bg-coal text-white" : ""} ${className}`}
      >
        {children}
      </span>
    </button>
  );
}
