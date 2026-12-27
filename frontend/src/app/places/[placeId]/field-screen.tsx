"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Circle, NightSky, PlaceGround } from "@/components/backdrop";
import { roundButton } from "@/components/button-styles";
import { Icon } from "@/components/icon";
import { PaperPlane } from "@/components/paper-plane";
import { Screen } from "@/components/screen";
import type { Place, PlaceType } from "@/lib/places";
import { planeName } from "@/lib/planes";
import { useThrownPlane } from "@/lib/thrown-plane";

type Slot = { x: number; y: number; box: number; size: number; rotate: number };

// 시안의 하늘(390x496) 안에서 비행기가 떠 있는 자리
const SKY = { width: 390, height: 496 };
const STUDY_CAFE_SLOTS: Slot[] = [
  { x: 18, y: 10, box: 120, size: 108, rotate: -10 },
  { x: 252, y: 2, box: 100, size: 88, rotate: 12 },
  { x: 126, y: 108, box: 142, size: 130, rotate: -3 },
  { x: 8, y: 250, box: 110, size: 98, rotate: 9 },
  { x: 252, y: 226, box: 116, size: 104, rotate: -13 },
];
const READING_ROOM_SLOTS: Slot[] = [
  { x: 24, y: 24, box: 112, size: 100, rotate: 8 },
  { x: 246, y: 0, box: 104, size: 92, rotate: -10 },
  { x: 134, y: 118, box: 136, size: 124, rotate: 4 },
  { x: 14, y: 240, box: 108, size: 96, rotate: -8 },
  { x: 256, y: 222, box: 116, size: 104, rotate: 10 },
];
const LIBRARY_SLOTS: Slot[] = [
  { x: 20, y: 4, box: 116, size: 104, rotate: 6 },
  { x: 246, y: 16, box: 108, size: 96, rotate: -12 },
  { x: 120, y: 116, box: 140, size: 128, rotate: -6 },
  { x: 10, y: 248, box: 112, size: 100, rotate: 10 },
  { x: 254, y: 230, box: 112, size: 100, rotate: -4 },
];
const SLOTS: Record<PlaceType, Slot[]> = {
  "study-cafe": STUDY_CAFE_SLOTS,
  "reading-room": READING_ROOM_SLOTS,
  library: LIBRARY_SLOTS,
  "book-cafe": STUDY_CAFE_SLOTS,
};
const BOB_DELAYS = ["0s", "-1.1s", "-2.1s", "-0.6s", "-1.7s"];

const ARRIVED = "flex w-[116px] animate-arrive flex-col items-center";
const ARRIVED_LABEL = "-mt-2 flex h-[26px] items-center rounded-full px-[11px] text-xs font-extrabold";

/** 비행장. 잠시 뒤 한 대가 날아든다. 화면 연출일 뿐 실시간 연결은 없다. */
export function FieldScreen({ place }: { place: Place }) {
  const [arrived, setArrived] = useState(false);
  const mine = useThrownPlane(place.id);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timer = setTimeout(() => setArrived(true), reduced ? 0 : 1500);
    return () => clearTimeout(timer);
  }, []);

  const floating = place.fieldPlanes.slice(0, 5);
  const arriving = place.fieldPlanes[5];
  return (
    <Screen place={place.type} sky>
      <Circle className="fill-circle night:hidden" />
      <NightSky />
      <PlaceGround type={place.type} />
      <header className="flex items-center justify-between px-4 pt-4">
        <Link href="/" aria-label="장소 목록으로" className={roundButton}>
          <Icon name="back" strokeWidth={2.2} />
        </Link>
        <span className="flex h-9 items-center gap-1.5 rounded-full bg-surface px-3.5 text-[13px] font-bold">
          <span className="size-2 rounded-full bg-located" />
          위치 확인됨 · {place.distance} m
        </span>
        {/* 시안에 QR 화면이 없다. */}
        <button type="button" disabled aria-label="QR로 친구에게 권하기" className={roundButton}>
          <Icon name="qr" />
        </button>
      </header>
      <div className="flex flex-col items-center px-[22px] pt-[18px] text-center">
        <h1 className="text-[17px] font-bold tracking-[-0.02em]">{place.name}에 지금</h1>
        <p className="text-[96px] leading-none font-extrabold tracking-[-0.06em] tabular-nums">
          {place.planeCount + (arrived ? 1 : 0)}
          <span className="text-3xl tracking-[-0.03em]">대</span>
        </p>
        <p className="mt-0.5 text-sm font-medium text-muted">
          {mine ? "내 비행기도 같이 떠 있어요" : "하나 잡아서 펼쳐 보세요"}
        </p>
        <span className="mt-3 flex h-[38px] items-center gap-2 rounded-full bg-dock px-4 text-sm font-bold text-cream">
          <span className="font-medium opacity-80">오늘의 주제</span>
          {place.topic}
        </span>
      </div>
      <div className="relative min-h-[430px] flex-1">
        {floating.map((plane, i) => {
          const slot = SLOTS[place.type][i];
          return (
            <Link
              key={i}
              href={`/places/${place.id}/planes/${plane.planeId}`}
              aria-label={`${planeName(plane)} 잡기`}
              className="absolute flex animate-bob items-center justify-center"
              style={{
                left: `${(slot.x / SKY.width) * 100}%`,
                top: `${(slot.y / SKY.height) * 100}%`,
                width: slot.box,
                height: slot.box,
                animationDelay: BOB_DELAYS[i],
              }}
            >
              <PaperPlane color={plane.color} pattern={plane.pattern} size={slot.size} rotate={slot.rotate} />
            </Link>
          );
        })}
        {arrived && (
          <div className="absolute top-[65.7%] left-[33.8%]">
            {mine ? (
              <div className={ARRIVED}>
                <PaperPlane color={mine.color} pattern={mine.pattern} size={100} rotate={6} />
                <span className={`${ARRIVED_LABEL} bg-accent text-coal`}>내 비행기</span>
              </div>
            ) : (
              <Link href={`/places/${place.id}/planes/${arriving.planeId}`} className={ARRIVED}>
                <PaperPlane
                  color={arriving.color}
                  pattern={arriving.pattern}
                  size={100}
                  rotate={6}
                  label={`${planeName(arriving)} 잡기`}
                />
                <span className={`${ARRIVED_LABEL} bg-dock text-cream`}>방금 도착</span>
              </Link>
            )}
          </div>
        )}
      </div>
      <nav
        aria-label="비행장 메뉴"
        className="mx-4 mb-4 grid grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)] gap-1 rounded-[34px] bg-dock p-1.5"
      >
        <Link
          href={`/places/${place.id}/today`}
          className="flex h-14 items-center justify-center rounded-full text-[15px] font-bold text-cream"
        >
          오늘의 비행기
        </Link>
        <Link
          href={`/places/${place.id}/write`}
          className="flex h-14 items-center justify-center gap-2 rounded-full bg-accent font-extrabold text-coal"
        >
          <Icon name="send" size={20} strokeWidth={2.2} />한 대 날리기
        </Link>
      </nav>
    </Screen>
  );
}
