"use client";

import Link from "next/link";
import { useState } from "react";
import { Backdrop } from "@/components/backdrop";
import { roundButton } from "@/components/button-styles";
import { Icon } from "@/components/icon";
import { PaperPlane } from "@/components/paper-plane";
import { ReactionIcon } from "@/components/reaction-icon";
import { Screen } from "@/components/screen";
import type { Place } from "@/lib/places";
import { TODAY_PLANES, WEEK_PLANES } from "@/lib/sample-data";

const TABS = [
  { id: "today", name: "오늘 10대", title: "오늘 제일 멀리", planes: TODAY_PLANES },
  { id: "week", name: "이번 주", title: "이번 주 제일 멀리", planes: WEEK_PLANES },
];

export function TodayScreen({ place }: { place: Place }) {
  const [tab, setTab] = useState(TABS[0]);
  return (
    <Screen>
      <Backdrop />
      <header className="flex items-center gap-2.5 px-4 pt-4">
        <Link href={`/places/${place.id}`} prefetch aria-label="비행장으로" className={roundButton}>
          <Icon name="back" strokeWidth={2.2} />
        </Link>
        <span className="text-sm font-bold text-muted">{place.name}</span>
      </header>
      <h1 className="mx-[22px] mt-4 text-3xl leading-tight font-extrabold tracking-[-0.04em]">
        {tab.title}
        <br />
        날아간 비행기
      </h1>
      <div className="mt-5 flex flex-1 flex-col rounded-t-[34px] bg-white px-5 pt-[18px]">
        <div role="group" aria-label="목록 고르기" className="grid grid-cols-2 gap-1 rounded-[18px] bg-sand p-1">
          {TABS.map((item) => (
            <button
              key={item.id}
              type="button"
              aria-pressed={item === tab}
              onClick={() => setTab(item)}
              className={`h-11 rounded-[14px] text-[15px] font-bold ${item === tab ? "bg-white" : ""}`}
            >
              {item.name}
            </button>
          ))}
        </div>
        <p className="mx-0.5 mt-3 text-[13px] leading-normal font-medium text-muted">
          비행기는 하루 뒤 사라져요. 오늘의 10대는 일주일 남아요.
        </p>
        <ol className="mt-0.5">
          {tab.planes.map(({ plane, tag, mine }, i) => (
            <li key={plane.id} className="border-t-2 border-dashed border-dash first:border-t-0">
              <Link
                href={`/places/${place.id}/planes/${plane.id}`}
                className="grid grid-cols-[26px_46px_minmax(0,1fr)] items-start gap-2 py-[13px]"
              >
                <span className="text-2xl leading-[46px] font-extrabold tracking-[-0.04em] tabular-nums">{i + 1}</span>
                <PaperPlane color={plane.color} size={46} rotate={-6} />
                <span className="flex min-w-0 flex-col gap-1.5">
                  <span className="font-hand text-[21px] leading-[1.3] font-bold tracking-normal">
                    {plane.content.text}
                  </span>
                  <span className="flex items-center gap-1.5 text-[13px] font-bold text-muted">
                    <span className="text-coal">
                      <ReactionIcon kind="like" size={20} />
                    </span>
                    {plane.reactions.like}
                    {(mine || tag) && (
                      <span
                        className={`rounded-full px-[9px] py-1 text-xs leading-4 font-extrabold text-coal ${mine ? "bg-accent" : "bg-tag"}`}
                      >
                        {mine ? "내 비행기" : tag}
                      </span>
                    )}
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ol>
      </div>
    </Screen>
  );
}
