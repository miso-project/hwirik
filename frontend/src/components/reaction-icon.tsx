import type { ReactionKind } from "@/lib/planes";

const PATHS: Record<ReactionKind, string> = {
  like: "M9.5 12.5v6.5H7.5v-6.5zM9.5 12.5l2.7-5c1.2 0 1.8.9 1.6 2l-.4 2h3.4c.9 0 1.6.9 1.4 1.8l-1 4.2c-.2.9-.9 1.5-1.8 1.5H9.5",
  heart: "M13 19s-5.5-3.6-5.5-7.8a3.1 3.1 0 0 1 5.5-2A3.1 3.1 0 0 1 18.5 11.2C18.5 15.4 13 19 13 19z",
  glad: "M9.5 10.5v1.5M16.5 10.5v1.5M8.5 15c1.2 2 2.8 2.8 4.5 2.8s3.3-.8 4.5-2.8",
  sad: "M9.5 10.5v1.5M16.5 10.5v1.5M9 18c1.1-1.5 2.5-2.2 4-2.2s2.9.7 4 2.2",
  wow: "M9.5 10v1.5M16.5 10v1.5M13 14.5a2 2 0 1 0 0 4a2 2 0 0 0 0-4z",
};

type ReactionIconProps = { kind: ReactionKind; size: number; dotClassName?: string };

export function ReactionIcon({ kind, size, dotClassName }: ReactionIconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 26 26"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {dotClassName && <circle cx="13" cy="13" r="12" stroke="none" className={dotClassName} />}
      <path d={PATHS[kind]} />
    </svg>
  );
}
