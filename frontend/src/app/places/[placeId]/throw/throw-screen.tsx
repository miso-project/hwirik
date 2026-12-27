"use client";

import Link from "next/link";
import { Circle, PlaceGround } from "@/components/backdrop";
import { primaryButton } from "@/components/button-styles";
import { Icon } from "@/components/icon";
import { PaperPlane } from "@/components/paper-plane";
import { Screen } from "@/components/screen";
import type { Place } from "@/lib/places";
import { useThrownPlane } from "@/lib/thrown-plane";

/** 쪽지가 접혀 비행기가 되어 날아가는 장면 */
export function ThrowScreen({ place }: { place: Place }) {
  const { color, pattern } = useThrownPlane(place.id) ?? { color: "sky", pattern: "plain" };
  return (
    <Screen place={place.type} sky>
      <Circle className="fill-circle night:fill-surface/70" />
      <PlaceGround type={place.type} />
      <div aria-hidden="true" className="absolute top-0 left-1/2 h-[600px] w-[390px] -translate-x-1/2">
        <svg width="390" height="600" viewBox="0 0 390 600" className="absolute inset-0 animate-appear">
          <path
            d="M70 560C150 600 220 520 168 470C126 432 84 486 130 508C196 540 262 420 250 330"
            fill="none"
            strokeWidth="3"
            strokeLinecap="round"
            strokeDasharray="2 11"
            className="stroke-trail"
          />
        </svg>
        <div
          className="absolute top-[300px] left-[75px] size-60 animate-fold opacity-0"
          style={{
            backgroundColor: `var(--color-paper-${color}-light)`,
            backgroundImage: `linear-gradient(90deg, transparent 119px, var(--color-paper-${color}) 119px 121px, transparent 121px)`,
          }}
        />
        <div className="absolute top-44 left-[178px] animate-launch">
          <PaperPlane color={color} pattern={pattern} size={170} rotate={-8} />
        </div>
      </div>
      <div className="relative mt-[84px] flex animate-appear flex-col gap-1.5 px-[26px]">
        <h1 className="text-[38px] leading-[1.18] font-extrabold tracking-[-0.045em]">날아갔어요!</h1>
        <p className="w-[170px] text-[15px] leading-normal font-medium text-muted">
          내일 이 시간까지 {place.name}에 떠 있어요.
        </p>
      </div>
      <div className="relative mx-4 mt-auto mb-4 animate-appear pt-[420px]">
        <Link
          href={`/places/${place.id}`}
          prefetch
          className={`${primaryButton} night:bg-accent night:text-coal`}
        >
          <Icon name="send" size={20} strokeWidth={2.2} className="text-accent night:text-coal" />
          비행장에서 보기
        </Link>
      </div>
    </Screen>
  );
}
