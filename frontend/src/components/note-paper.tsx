import type { ReactNode } from "react";
import type { PaperColor } from "@/lib/planes";

const PAPER: Record<PaperColor, string> = {
  sky: "bg-paper-sky-light",
  pink: "bg-paper-pink-light",
  butter: "bg-paper-butter-light",
  olive: "bg-paper-olive-light",
};

type NotePaperProps = {
  color: PaperColor;
  /** 줄 간격(px). 없으면 줄을 긋지 않는다. */
  line?: number;
  className: string;
  children: ReactNode;
};

/** 테이프로 붙인 색종이 쪽지 */
export function NotePaper({ color, line, className, children }: NotePaperProps) {
  return (
    <div
      className={`relative flex flex-col rounded-[22px] text-coal ${PAPER[color]} ${line ? "paper-lines" : ""} ${className}`}
      style={line ? { ["--line" as string]: `${line}px` } : undefined}
    >
      <span
        aria-hidden="true"
        className="absolute -top-[13px] left-1/2 -ml-[46px] h-[26px] w-[92px] -rotate-3 rounded-[2px] bg-coal/20"
      />
      {children}
    </div>
  );
}
