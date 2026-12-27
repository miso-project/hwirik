import Link from "next/link";
import { Backdrop } from "@/components/backdrop";
import { roundButton } from "@/components/button-styles";
import { Icon } from "@/components/icon";
import { PaperPlane } from "@/components/paper-plane";
import { PLACE_ART, PlaceShapes } from "@/components/place-art";
import { Screen } from "@/components/screen";
import { type Place, PLACE_TYPE_NAMES } from "@/lib/places";
import { PLACES } from "@/lib/sample-data";

const NAV_ITEM = "flex h-12 items-center justify-center gap-1.5 rounded-full text-sm";
const SECTION_TITLE = "mx-[22px] mt-5 mb-2.5 text-[19px] leading-6 font-extrabold tracking-[-0.03em]";

export default function PlacesPage() {
  const open = PLACES.filter((place) => place.open);
  const far = PLACES.filter((place) => !place.open);
  return (
    <Screen>
      <Backdrop />
      <header className="flex items-center justify-between px-5 pt-[18px]">
        <span className="text-lg font-extrabold tracking-[-0.02em]">휘릭</span>
        <Link href="/login" aria-label="내 정보" className={roundButton}>
          <Icon name="user" />
        </Link>
      </header>
      <div className="relative flex flex-col gap-2 px-[22px] pt-3.5">
        <h1 className="text-[38px] leading-[1.18] font-extrabold tracking-[-0.045em]">
          지금 어디에
          <br />
          앉아 있어요?
        </h1>
        <p className="text-[15px] leading-normal font-medium text-muted">그 자리에 종이비행기가 떠 있어요.</p>
        <span className="absolute top-2 right-6">
          <PaperPlane color="pink" pattern="stripes" size={104} rotate={-6} />
        </span>
      </div>
      <div className="px-5 pt-4">
        <label className="flex h-[54px] items-center gap-2.5 rounded-full bg-surface px-[18px] focus-within:outline-2">
          <Icon name="search" size={20} strokeWidth={2.2} />
          <span className="sr-only">장소 검색</span>
          <input
            type="search"
            placeholder="독서실, 스터디카페, 도서관"
            className="min-w-0 flex-1 bg-transparent font-medium outline-none placeholder:text-placeholder"
          />
        </label>
      </div>
      <h2 className={SECTION_TITLE}>지금 들어갈 수 있어요</h2>
      <div className="grid grid-cols-2 gap-3 px-5">
        {open.map((place, i) => (
          <OpenPlaceCard key={place.id} place={place} color={i % 2 ? "butter" : "sky"} />
        ))}
      </div>
      <h2 className={SECTION_TITLE}>조금 걸어가면 열려요</h2>
      <div className="flex flex-col gap-2 px-5 pb-5">
        {far.map((place) => (
          <FarPlaceRow key={place.id} place={place} />
        ))}
      </div>
      <nav aria-label="주요 메뉴" className="mx-4 mt-auto mb-4 grid grid-cols-[1.1fr_1.3fr_1fr] rounded-[30px] bg-coal p-1.5">
        <Link href="/" aria-current="page" className={`${NAV_ITEM} bg-accent font-extrabold text-coal`}>
          <Icon name="pin" />
          장소
        </Link>
        {/* 내 비행기와 알림은 시안에 화면이 없다. */}
        <button type="button" disabled className={`${NAV_ITEM} font-bold text-cream`}>
          <Icon name="send" />내 비행기
        </button>
        <button type="button" disabled className={`${NAV_ITEM} font-bold text-cream`}>
          <Icon name="bell" />
          알림
        </button>
      </nav>
    </Screen>
  );
}

function OpenPlaceCard({ place, color }: { place: Place; color: "sky" | "butter" }) {
  const { floorY } = PLACE_ART[place.type];
  return (
    <Link
      href={`/places/${place.id}`}
      prefetch
      data-place={place.type}
      className="relative isolate flex h-[156px] flex-col justify-between overflow-hidden rounded-[28px] border-[1.5px] border-art bg-base p-[13px]"
    >
      <svg
        viewBox="96 590 214 187"
        preserveAspectRatio="xMidYMax slice"
        aria-hidden="true"
        className="absolute inset-0 -z-10 size-full"
      >
        <path d={`M0 ${floorY}h390v200H0z`} className="fill-floor" />
        <PlaceShapes type={place.type} />
      </svg>
      <span className="flex h-[30px] items-center self-start rounded-full bg-coal px-3 text-sm font-extrabold text-white">
        {place.planeCount}대
      </span>
      <span className="absolute top-[26px] right-2">
        <PaperPlane color={color} size={66} rotate={-8} />
      </span>
      <span className="flex flex-col gap-0.5">
        <span className="leading-tight font-extrabold">{place.name}</span>
        <span className="text-[13px] font-semibold">
          {PLACE_TYPE_NAMES[place.type]} · {place.distance} m
        </span>
      </span>
    </Link>
  );
}

function FarPlaceRow({ place }: { place: Place }) {
  return (
    <Link
      href={`/places/${place.id}`}
      prefetch
      className="flex h-[68px] items-center gap-3 rounded-3xl bg-surface pr-4 pl-3"
    >
      <PaperPlane color="idle" size={44} rotate={-8} />
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="leading-tight font-extrabold">{place.name}</span>
        <span className="text-[13px] font-semibold text-muted">{PLACE_TYPE_NAMES[place.type]}</span>
      </span>
      <span className="flex flex-col gap-0.5 text-right">
        <span className="text-[15px] font-extrabold">{place.planeCount}대</span>
        <span className="text-[13px] font-semibold text-muted">{place.distance} m</span>
      </span>
    </Link>
  );
}
