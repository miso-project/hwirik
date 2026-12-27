import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Backdrop } from "@/components/backdrop";
import { primaryButton, roundButton, secondaryButton } from "@/components/button-styles";
import { Icon } from "@/components/icon";
import { NotePaper } from "@/components/note-paper";
import { PaperPlane } from "@/components/paper-plane";
import { Screen } from "@/components/screen";
import { findPlane, nextPlaneId, PLANE_IDS } from "@/lib/sample-data";
import { getOpenPlace } from "../../place";
import { Reactions } from "./reactions";

export function generateStaticParams() {
  return PLANE_IDS.map((planeId) => ({ planeId }));
}

type Props = PageProps<"/places/[placeId]/planes/[planeId]">;

export default function PlanePage({ params }: Props) {
  return (
    <Suspense fallback={<Screen>{null}</Screen>}>
      <PlaneContent params={params} />
    </Suspense>
  );
}

async function PlaneContent({ params }: Pick<Props, "params">) {
  const place = await getOpenPlace(params);
  const plane = findPlane((await params).planeId) ?? notFound();
  const { content } = plane;
  const long = "text" in content && content.text.length > 60;
  return (
    <Screen>
      <Backdrop />
      <header className="flex items-center gap-2.5 px-4 pt-4">
        <Link href={`/places/${place.id}`} prefetch aria-label="비행장으로 돌아가기" className={roundButton}>
          <Icon name="close" strokeWidth={2.2} />
        </Link>
        <div className="min-w-0 flex-1 text-center font-extrabold">{place.name}</div>
        {/* 신고와 차단은 시안에 화면이 없다. */}
        <button type="button" disabled aria-label="신고 또는 차단" className={roundButton}>
          <Icon name="more" strokeWidth={3.6} />
        </button>
      </header>
      <NotePaper
        color={plane.color}
        line={long ? 34 : 44}
        className="mx-[26px] mt-11 mb-12 -rotate-[1.5deg] animate-unfold px-[26px] pt-[34px] pb-5"
      >
        {"text" in content ? (
          <h1
            className={`font-hand font-bold tracking-normal ${long ? "text-[23px] leading-[34px]" : "text-[31px] leading-[44px]"}`}
          >
            {content.text}
          </h1>
        ) : (
          <svg
            viewBox="20 36 280 170"
            role="img"
            aria-label={content.label}
            fill="none"
            strokeWidth="5"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="w-full stroke-coal"
          >
            <path d={content.drawing} />
          </svg>
        )}
        <div className="mt-5 flex items-center justify-between gap-2.5 text-[13px]">
          <span className="font-semibold">익명 · {plane.openedCount}명이 펼침</span>
          <span className="rounded-full bg-white px-2.5 py-[5px] leading-4 font-bold">
            {plane.timeLeft} 뒤 사라져요
          </span>
        </div>
        <span className="absolute -right-3.5 -bottom-8">
          <PaperPlane color={plane.color} size={60} rotate={14} />
        </span>
      </NotePaper>
      <div className="mx-3.5 mt-auto mb-3.5 flex flex-col gap-3 rounded-[30px] bg-white px-3.5 pt-5 pb-4">
        <Reactions counts={plane.reactions} />
        <div className="grid grid-cols-2 gap-2 px-1">
          <Link href={`/places/${place.id}/write`} className={secondaryButton}>
            나도 날리기
          </Link>
          <Link href={`/places/${place.id}/planes/${nextPlaneId(plane.id)}`} replace className={primaryButton}>
            <Icon name="send" size={20} strokeWidth={2.2} className="text-accent" />
            다음 비행기
          </Link>
        </div>
      </div>
    </Screen>
  );
}
