const PATHS = {
  back: "M15 5l-7 7 7 7",
  close: "M6 6l12 12M18 6L6 18",
  user: "M12 12a3.8 3.8 0 1 0 0-7.6a3.8 3.8 0 0 0 0 7.6zM5 20c1-3.6 3.8-5.2 7-5.2s6 1.6 7 5.2",
  search: "M11 17.5a6.5 6.5 0 1 0 0-13a6.5 6.5 0 0 0 0 13zM16 16l4.5 4.5",
  pin: "M12 21s-6.5-5.8-6.5-10.5a6.5 6.5 0 0 1 13 0C18.5 15.2 12 21 12 21z",
  send: "M3 11 21 4l-5.5 16-3.5-7zM12 13 21 4",
  bell: "M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15zM10 20.5a2.2 2.2 0 0 0 4 0",
  qr: "M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14.5 14.5h2v2h-2zM18 18h2v2h-2z",
  more: "M5.5 12h.01M12 12h.01M18.5 12h.01",
  keyboard: "M3 6.5h18v11H3zM7 10h.01M11 10h.01M15 10h.01M8 14h8",
  pen: "M4 20l1-4.5L16.5 4l3.5 3.5L8.5 19zM14 6.5l3.5 3.5",
  eraser: "M9 19l-5-5a1.5 1.5 0 0 1 0-2l7.5-7.5a1.5 1.5 0 0 1 2 0l5.5 5.5a1.5 1.5 0 0 1 0 2L12 19zM8 8.5l7 7M9 19h11",
  undo: "M8 5L4 9l4 4M4 9h10a5.5 5.5 0 0 1 0 11h-3",
  check: "M5 12.5l4.5 4.5L19 7.5",
};

type IconProps = { name: keyof typeof PATHS; size?: number; strokeWidth?: number; className?: string };

/** 글자색을 따라가는 선 아이콘. 뜻은 감싸는 버튼이나 링크의 이름으로 알린다. */
export function Icon({ name, size = 22, strokeWidth = 2, className }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d={PATHS[name]} />
    </svg>
  );
}
