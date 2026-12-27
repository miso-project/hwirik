import type { PlaceType } from "@/lib/places";
import { PLACE_ART, PlaceShapes } from "./place-art";

const STARS = [
  [70, 78, 1.2], [40, 97, 1.5], [78, 151, 2], [356, 197, 1.9], [30, 215, 1.5], [300, 263, 1.5],
  [196, 301, 1.9], [24, 421, 1.7], [366, 431, 2.1], [236, 441, 1.4], [120, 521, 1.5], [364, 561, 1.5],
];

/** 오른쪽 위의 큰 원 */
export function Circle({ cx = 322, cy = 246, className = "fill-circle" }: { cx?: number; cy?: number; className?: string }) {
  return (
    <svg width="390" height="400" viewBox="0 0 390 400" aria-hidden="true" className="absolute top-0 right-0 -z-10">
      <circle cx={cx} cy={cy} r="152" className={className} />
    </svg>
  );
}

/** 읽고 쓰는 화면의 바탕 */
export function Backdrop() {
  return (
    <>
      <Circle />
      <svg viewBox="0 590 390 254" aria-hidden="true" className="absolute inset-x-0 bottom-0 -z-10 w-full">
        <path
          d="M-40 844C-40 640 60 566 170 612C262 650 250 756 330 768C382 776 420 800 430 844Z"
          className="fill-wave"
        />
      </svg>
    </>
  );
}

/** 밤하늘의 달과 별. 밤에만 보인다. */
export function NightSky({ moonY = 112 }: { moonY?: number }) {
  return (
    <svg
      width="390"
      height="600"
      viewBox="0 0 390 600"
      aria-hidden="true"
      className="absolute top-0 left-1/2 -z-10 hidden -translate-x-1/2 night:block"
    >
      {STARS.map(([cx, cy, r]) => (
        <circle key={cx} cx={cx} cy={cy} r={r} className="fill-star/75" />
      ))}
      <path
        d="M328 -25.5A25.5 25.5 0 1 1 304 13A25.5 25.5 0 0 0 328 -25.5z"
        transform={`translate(0 ${moonY})`}
        className="fill-moon"
      />
    </svg>
  );
}

/** 비행장 바닥과 장소 그림 */
export function PlaceGround({ type }: { type: PlaceType }) {
  const { floorY } = PLACE_ART[type];
  return (
    <svg viewBox="0 600 390 244" aria-hidden="true" className="absolute inset-x-0 bottom-0 -z-10 w-full">
      <path d={`M0 ${floorY}h390v${844 - floorY}H0z`} className="fill-floor" />
      <PlaceShapes type={type} />
    </svg>
  );
}
