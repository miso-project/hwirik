import Link from "next/link";
import { Circle } from "@/components/backdrop";
import { primaryButton, roundButton, secondaryButton } from "@/components/button-styles";
import { Icon } from "@/components/icon";
import { NotePaper } from "@/components/note-paper";
import { PlaneOutline } from "@/components/paper-plane";
import { PLACE_ART, PlaceShapes } from "@/components/place-art";
import { ReactionIcon } from "@/components/reaction-icon";
import { Screen } from "@/components/screen";
import { OPEN_RADIUS, type Place, PLACE_TYPE_NAMES } from "@/lib/places";

/** 반경 밖에서는 미리보기만 된다. */
export function PreviewScreen({ place }: { place: Place }) {
  const { floorY } = PLACE_ART[place.type];
  const { preview } = place;
  const openAt = `${Math.round((OPEN_RADIUS / place.distance) * 100)}%`;
  return (
    <Screen place={place.type}>
      <Circle />
      <div aria-hidden="true" className="absolute inset-x-0 top-[330px] bottom-0 -z-10 bg-floor">
        <svg viewBox={`0 600 390 ${floorY - 600}`} className="absolute bottom-full w-full">
          <PlaceShapes type={place.type} />
        </svg>
      </div>
      <PlaneOutline size={66} className="top-[92px] left-[30px] -rotate-8" />
      <PlaneOutline size={60} className="top-[104px] right-[34px] rotate-12" />
      <PlaneOutline size={64} className="top-[214px] right-10 -rotate-12" />
      <header className="flex items-center gap-2.5 px-4 pt-4">
        <Link href="/" aria-label="장소 목록으로" className={roundButton}>
          <Icon name="back" strokeWidth={2.2} />
        </Link>
        <div className="flex min-w-0 flex-1 flex-col gap-[3px]">
          <h1 className="text-xl leading-6 font-extrabold tracking-[-0.03em]">{place.name}</h1>
          <span className="text-[13px] leading-4 font-bold text-muted">
            {PLACE_TYPE_NAMES[place.type]} · {place.distance} m 떨어져 있어요
          </span>
        </div>
      </header>
      <div className="relative mb-[130px] flex h-[190px] flex-none flex-col items-center justify-center gap-0.5">
        <p className="text-[64px] leading-none font-extrabold tracking-[-0.05em] tabular-nums">
          {place.planeCount}
          <span className="text-[28px] tracking-[-0.02em]">대</span>
        </p>
        <p className="mt-1.5 font-bold text-muted">가까이 가면 잡을 수 있어요</p>
      </div>
      <div className="mt-auto flex flex-col gap-[18px] rounded-t-[34px] bg-white px-5 pt-6 pb-5">
        <h2 className="text-[19px] leading-6 font-extrabold tracking-[-0.02em]">오늘의 비행기 한 대만 살짝</h2>
        <NotePaper color={preview.color} line={44} className="mx-1.5 mt-1 -rotate-1 px-[22px] pt-[26px] pb-3.5">
          <p className="font-hand text-[25px] leading-[44px] font-bold tracking-normal">
            {"text" in preview.content && preview.content.text}
          </p>
          <div className="mt-2.5 flex items-center gap-1.5 text-[13px] font-bold">
            <ReactionIcon kind="like" size={20} />
            좋아요 {preview.reactions.like} · 익명
          </div>
        </NotePaper>
        <div className="flex flex-col gap-2.5 px-0.5 pt-1">
          <p className="font-extrabold tracking-[-0.02em]">{place.distance - OPEN_RADIUS} m만 더 가면 열려요</p>
          <div
            role="img"
            aria-label={`지금 ${place.distance} m, ${OPEN_RADIUS} m 안에서 열림`}
            className="relative h-2.5 rounded-full bg-sand"
          >
            <div className="h-full rounded-full bg-coal" style={{ width: openAt }} />
            <div className="absolute -top-1.5 right-0 size-[22px] rounded-full border-3 border-coal bg-accent" />
          </div>
          <div className="relative flex h-[18px] justify-between text-xs font-bold text-muted">
            <span>장소</span>
            <span className="absolute -translate-x-1/2 text-coal" style={{ left: openAt }}>
              {OPEN_RADIUS} m 안
            </span>
            <span>나 · {place.distance} m</span>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-2">
          {/* 위치 확인은 API와 함께 붙인다. */}
          <button type="button" disabled className={secondaryButton}>
            위치 다시 확인
          </button>
          <Link href="/" className={primaryButton}>
            내 근처 찾기
          </Link>
        </div>
      </div>
    </Screen>
  );
}
