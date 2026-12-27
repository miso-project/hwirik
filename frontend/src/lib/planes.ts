export type PaperColor = "sky" | "pink" | "butter" | "olive";
export type PaperPattern = "plain" | "dots" | "stripes";
export type ReactionKind = "like" | "heart" | "glad" | "sad" | "wow";

export const PAPER_COLORS: { id: PaperColor; name: string }[] = [
  { id: "sky", name: "하늘" },
  { id: "pink", name: "분홍" },
  { id: "butter", name: "버터" },
  { id: "olive", name: "올리브" },
];

export const PAPER_PATTERNS: { id: PaperPattern; name: string }[] = [
  { id: "plain", name: "민무늬" },
  { id: "dots", name: "물방울" },
  { id: "stripes", name: "줄무늬" },
];

export const REACTIONS: { kind: ReactionKind; name: string }[] = [
  { kind: "like", name: "좋아요" },
  { kind: "heart", name: "하트" },
  { kind: "glad", name: "기뻐요" },
  { kind: "sad", name: "슬퍼요" },
  { kind: "wow", name: "놀랐어요" },
];

export type Plane = {
  id: string;
  color: PaperColor;
  /** 글자로 쓴 글이거나, 직접 쓴 그림의 SVG path와 설명이다. */
  content: { text: string } | { drawing: string; label: string };
  openedCount: number;
  /** "18시간"처럼 사라질 때까지 남은 시간 */
  timeLeft: string;
  reactions: Record<ReactionKind, number>;
};

export type FieldPlane = { planeId: string; color: PaperColor; pattern: PaperPattern };

export type RankedPlane = { plane: Plane & { content: { text: string } }; tag?: string; mine?: boolean };

/** "하늘색 줄무늬 비행기"처럼 색과 무늬로 부르는 이름 */
export function planeName({ color, pattern }: Pick<FieldPlane, "color" | "pattern">): string {
  const colorName = PAPER_COLORS.find((c) => c.id === color)?.name;
  const patternName = { plain: "", dots: " 물방울무늬", stripes: " 줄무늬" }[pattern];
  return `${colorName}색${patternName} 비행기`;
}
