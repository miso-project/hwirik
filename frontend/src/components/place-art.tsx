import type { ReactNode } from "react";
import type { PlaceType } from "@/lib/places";

const BOOKS = [
  [6, 638, 24], [33, 656, 18], [54, 626, 30], [87, 646, 20], [110, 664, 26], [139, 632, 18], [160, 650, 32],
  [195, 622, 22], [220, 658, 18], [241, 638, 28], [272, 652, 24], [299, 628, 20], [322, 660, 30], [355, 640, 22],
];

/** 좌표는 시안의 390x844 화면 기준이다. floorY는 바닥이 시작하는 높이다. */
export const PLACE_ART: Record<PlaceType, { floorY: number; shapes: ReactNode }> = {
  "study-cafe": {
    floorY: 716,
    shapes: (
      <>
        <path
          d="M46 716v-62l34-26"
          fill="none"
          strokeWidth="7"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="stroke-art"
        />
        <path d="M66 622l30-18 20 32-34 14z" className="fill-lamp" />
        <g className="fill-art">
          <rect x="28" y="708" width="38" height="8" rx="4" />
          <rect x="150" y="652" width="96" height="60" rx="8" />
          <rect x="134" y="708" width="128" height="9" rx="4.5" />
          <path d="M306 676h42v28a12 12 0 0 1-12 12h-18a12 12 0 0 1-12-12z" />
        </g>
        <path d="M348 684h7a8 8 0 0 1 0 16h-7" fill="none" strokeWidth="5" className="stroke-art" />
      </>
    ),
  },
  "reading-room": {
    floorY: 720,
    shapes: [-8, 96, 200, 304].map((x) => (
      <g key={x}>
        <rect x={x} y="618" width="94" height="102" rx="10" className="fill-art-soft" />
        <rect x={x + 22} y="634" width="50" height="8" rx="4" className="fill-lamp" />
        <rect x={x + 16} y="690" width="62" height="30" rx="4" className="fill-art" />
      </g>
    )),
  },
  library: {
    floorY: 730,
    shapes: BOOKS.map(([x, y, width], i) => (
      <g key={x}>
        <rect x={x} y={y} width={width} height={730 - y} rx="4" className={i % 2 ? "fill-art-soft" : "fill-art"} />
        <rect
          x={x + 5}
          y={y + 12}
          width={width - 10}
          height="5"
          rx="2.5"
          className={i % 2 ? "fill-art" : "fill-art-soft"}
        />
      </g>
    )),
  },
  // 북카페 그림은 아직 정하지 않았다.
  "book-cafe": { floorY: 720, shapes: null },
};

export function PlaceShapes({ type }: { type: PlaceType }) {
  return PLACE_ART[type].shapes;
}
