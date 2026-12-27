"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Backdrop } from "@/components/backdrop";
import { primaryButton, roundButton } from "@/components/button-styles";
import { Icon } from "@/components/icon";
import { NotePaper } from "@/components/note-paper";
import { PaperPlane } from "@/components/paper-plane";
import { Screen } from "@/components/screen";
import type { Place } from "@/lib/places";
import { PAPER_COLORS, PAPER_PATTERNS, type PaperColor, type PaperPattern } from "@/lib/planes";
import { throwPlane } from "@/lib/thrown-plane";
import { DrawingPad, type Stroke } from "./drawing-pad";
import { PillButton } from "./pill-button";

const MAX_LENGTH = 100;
const MODES = [
  { id: "text", name: "글자로 쓰기", icon: "keyboard" },
  { id: "drawing", name: "직접 쓰기", icon: "pen" },
] as const;

export function WriteScreen({ place }: { place: Place }) {
  const router = useRouter();
  const [mode, setMode] = useState<"text" | "drawing">("text");
  const [text, setText] = useState("");
  const [font, setFont] = useState<"hand" | "plain">("hand");
  const [strokes, setStrokes] = useState<Stroke[]>([]);
  const [color, setColor] = useState<PaperColor>("sky");
  const [pattern, setPattern] = useState<PaperPattern>("plain");
  const typing = mode === "text";
  const empty = typing ? !text.trim() : !strokes.some((stroke) => !stroke.erase);

  function send() {
    throwPlane({ placeId: place.id, color, pattern });
    // 이 화면은 이동한 뒤에도 상태가 남으므로 다음에 쓸 때를 위해 비운다.
    setText("");
    setStrokes([]);
    router.push(`/places/${place.id}/throw`);
  }

  return (
    <Screen>
      <Backdrop />
      <header className="flex items-center gap-3 px-4 pt-4">
        <Link href={`/places/${place.id}`} prefetch aria-label="닫기" className={roundButton}>
          <Icon name="close" strokeWidth={2.2} />
        </Link>
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <h1 className="text-xl leading-6 font-extrabold tracking-[-0.03em]">한 대 접어 볼까요?</h1>
          <span className="text-[13px] leading-4 font-semibold text-muted">오늘의 주제 · {place.topic}</span>
        </div>
      </header>
      <div role="group" aria-label="쓰는 방법" className="mx-4 mt-3 grid grid-cols-2 gap-1 rounded-[22px] bg-surface p-1">
        {MODES.map(({ id, name, icon }) => (
          <button
            key={id}
            type="button"
            aria-pressed={mode === id}
            onClick={() => setMode(id)}
            className={`flex h-11 items-center justify-center gap-[7px] rounded-[18px] text-[15px] font-bold ${mode === id ? "bg-white" : ""}`}
          >
            <Icon name={icon} size={18} />
            {name}
          </button>
        ))}
      </div>
      <NotePaper color={color} line={typing ? 36 : undefined} className="mx-[22px] mt-6 rotate-[0.8deg] px-[22px] pt-[22px] pb-1.5">
        {typing ? (
          <>
            <textarea
              aria-label="비행기에 담을 글"
              maxLength={MAX_LENGTH}
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="이 자리의 누군가에게 한마디"
              className={`h-[140px] w-full resize-none leading-9 font-bold outline-none placeholder:text-coal/75 ${font === "hand" ? "font-hand text-[25px] tracking-normal" : "text-lg"}`}
            />
            <div className="flex items-center justify-between text-[13px] font-bold">
              <div role="group" aria-label="글씨체" className="-ml-1.5 flex gap-1">
                <PillButton on={font === "hand"} onClick={() => setFont("hand")} className="font-hand text-[17px]">
                  손글씨
                </PillButton>
                <PillButton on={font === "plain"} onClick={() => setFont("plain")} className="text-[13px]">
                  또박또박
                </PillButton>
              </div>
              <span className="tabular-nums">
                {text.length}/{MAX_LENGTH}
              </span>
            </div>
          </>
        ) : (
          <DrawingPad strokes={strokes} onChange={setStrokes} />
        )}
      </NotePaper>
      <div className="mx-4 mt-3.5 flex h-14 flex-none items-center justify-between rounded-full bg-white px-1.5">
        <div role="group" aria-label="색종이" className="flex">
          {PAPER_COLORS.map(({ id, name }) => (
            <Swatch key={id} name={name} on={color === id} onClick={() => setColor(id)} radius={9} background={`var(--color-paper-${id})`} />
          ))}
        </div>
        <span aria-hidden="true" className="h-[26px] w-[1.5px] bg-line" />
        <div role="group" aria-label="무늬" className="flex">
          {PAPER_PATTERNS.map(({ id, name }) => (
            <Swatch key={id} name={name} on={pattern === id} onClick={() => setPattern(id)} radius={14} background={patternFill(id, color)} />
          ))}
        </div>
      </div>
      <div className="flex flex-col gap-2 px-4 pt-3">
        <button type="button" disabled={empty} onClick={send} className={primaryButton}>
          <Icon name="send" size={20} strokeWidth={2.2} className={empty ? "" : "text-accent"} />
          접어서 날리기
        </button>
        <p className="text-center text-xs leading-[18px] text-muted">
          하루 뒤 사라져요. 오늘의 10대에 들면 일주일 남아요.
          <br />
          이름·연락처·인상착의는 쓸 수 없어요.
        </p>
      </div>
      <div className="flex flex-1 flex-col items-center justify-center gap-0.5 py-3">
        <PaperPlane color={color} pattern={pattern} size={typing ? 176 : 92} rotate={-6} label="내 비행기 미리보기" />
        <span className="text-sm font-bold text-muted">이렇게 날아가요</span>
      </div>
    </Screen>
  );
}

type SwatchProps = { name: string; on: boolean; onClick: () => void; radius: number; background: string };

function Swatch({ name, on, onClick, radius, background }: SwatchProps) {
  return (
    <button
      type="button"
      aria-label={name}
      aria-pressed={on}
      onClick={onClick}
      className="flex h-11 w-11 items-center justify-center"
    >
      <span
        className={`size-7 ${on ? "ring-[2.5px] ring-coal ring-offset-[2.5px] ring-offset-white" : ""}`}
        style={{ borderRadius: radius, background }}
      />
    </button>
  );
}

function patternFill(pattern: PaperPattern, color: PaperColor): string {
  const paper = `var(--color-paper-${color})`;
  if (pattern === "dots") return `radial-gradient(circle, white 2px, transparent 2.6px) 0 0 / 9px 9px ${paper}`;
  if (pattern === "stripes") return `repeating-linear-gradient(45deg, white 0 2.5px, ${paper} 2.5px 8px)`;
  return paper;
}
