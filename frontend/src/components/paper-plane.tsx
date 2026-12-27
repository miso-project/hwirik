import type { PaperColor, PaperPattern } from "@/lib/planes";

const FILLS: Record<PaperColor | "idle", { light: string; base: string; fold: string }> = {
  sky: { light: "fill-paper-sky-light", base: "fill-paper-sky", fold: "fill-paper-sky-fold" },
  pink: { light: "fill-paper-pink-light", base: "fill-paper-pink", fold: "fill-paper-pink-fold" },
  butter: { light: "fill-paper-butter-light", base: "fill-paper-butter", fold: "fill-paper-butter-fold" },
  olive: { light: "fill-paper-olive-light", base: "fill-paper-olive", fold: "fill-paper-olive-fold" },
  idle: { light: "fill-paper-idle-light", base: "fill-paper-idle", fold: "fill-paper-idle-fold" },
};

type PaperPlaneProps = {
  /** idle은 아직 잡을 수 없는 장소의 잠든 비행기다. */
  color: PaperColor | "idle";
  pattern?: PaperPattern;
  size: number;
  rotate?: number;
  label?: string;
};

export function PaperPlane({ color, pattern = "plain", size, rotate = 0, label }: PaperPlaneProps) {
  const fill = FILLS[color];
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      style={{ transform: `rotate(${rotate}deg)` }}
      {...(label ? { role: "img", "aria-label": label } : { "aria-hidden": true })}
    >
      <polygon points="6,26 58,8 26,36" className={fill.light} />
      <polygon points="26,36 58,8 36,56" className={fill.base} />
      <polygon points="26,36 29,50 35,43" className={fill.fold} />
      {pattern === "dots" && (
        <g className="fill-white/90">
          <circle cx="40" cy="32" r="1.9" />
          <circle cx="47" cy="24" r="1.9" />
          <circle cx="38" cy="43" r="1.9" />
          <circle cx="45" cy="35" r="1.9" />
          <circle cx="51" cy="18" r="1.9" />
        </g>
      )}
      {pattern === "stripes" && (
        <path
          d="M34 35l12-11M35.5 44l11-10M37.5 51l5-4.5"
          strokeWidth="2.2"
          strokeLinecap="round"
          className="stroke-white/90"
        />
      )}
      {color === "idle" ? (
        <path
          d="M23 24.6q1.8 1.4 3.6-.5M31.6 21.8q1.8 1.4 3.6-.5"
          fill="none"
          strokeWidth="1.4"
          strokeLinecap="round"
          className="stroke-coal"
        />
      ) : (
        <>
          <circle cx="25" cy="24.3" r="1.7" className="fill-coal" />
          <circle cx="33.5" cy="21.5" r="1.7" className="fill-coal" />
          <path
            d="M28.3 26.8q1.9 1.1 3.4-.9"
            fill="none"
            strokeWidth="1.4"
            strokeLinecap="round"
            className="stroke-coal"
          />
        </>
      )}
    </svg>
  );
}

/** 멀리 있어 윤곽만 보이는 비행기 */
export function PlaneOutline({ size, className }: { size: number; className: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      strokeWidth="1.8"
      strokeLinejoin="round"
      strokeDasharray="3 4"
      aria-hidden="true"
      className={`absolute stroke-outline ${className}`}
    >
      <path d="M6 26 58 8 36 56 26 36zM26 36 58 8" />
    </svg>
  );
}
