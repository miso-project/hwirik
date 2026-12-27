"use client";

import { type PointerEvent, useEffect, useRef, useState } from "react";
import { Icon } from "@/components/icon";
import { PillButton } from "./pill-button";

/** 좌표는 화면 폭과 상관없이 WIDTH x HEIGHT 안의 값이다. */
export type Stroke = { erase: boolean; points: [number, number][] };

const WIDTH = 302;
const HEIGHT = 270;

function draw(canvas: HTMLCanvasElement, strokes: Stroke[]) {
  const context = canvas.getContext("2d");
  if (!context) return;
  const scale = canvas.width / WIDTH;
  context.setTransform(scale, 0, 0, scale, 0, 0);
  context.clearRect(0, 0, WIDTH, HEIGHT);
  context.lineCap = "round";
  context.lineJoin = "round";
  context.strokeStyle = getComputedStyle(canvas).color;
  for (const { erase, points } of strokes) {
    context.globalCompositeOperation = erase ? "destination-out" : "source-over";
    context.lineWidth = erase ? 24 : 5;
    context.beginPath();
    context.moveTo(...points[0]);
    // 점만 찍어도 보이게 한다.
    if (points.length === 1) context.lineTo(points[0][0] + 0.1, points[0][1]);
    for (const point of points.slice(1)) context.lineTo(...point);
    context.stroke();
  }
}

type DrawingPadProps = { strokes: Stroke[]; onChange: (update: (strokes: Stroke[]) => Stroke[]) => void };

export function DrawingPad({ strokes, onChange }: DrawingPadProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const activePointer = useRef<number | null>(null);
  const [tool, setTool] = useState<"pen" | "eraser">("pen");

  useEffect(() => {
    if (canvasRef.current) draw(canvasRef.current, strokes);
  }, [strokes]);

  function pointOf(e: PointerEvent<HTMLCanvasElement>): [number, number] {
    // 쪽지가 기울어 있으므로 화면 좌표가 아니라 캔버스 안의 좌표를 쓴다.
    const scale = WIDTH / e.currentTarget.clientWidth;
    return [e.nativeEvent.offsetX * scale, e.nativeEvent.offsetY * scale];
  }

  function start(e: PointerEvent<HTMLCanvasElement>) {
    if (activePointer.current !== null) return;
    activePointer.current = e.pointerId;
    e.currentTarget.setPointerCapture(e.pointerId);
    const point = pointOf(e);
    onChange((all) => [...all, { erase: tool === "eraser", points: [point] }]);
  }

  function move(e: PointerEvent<HTMLCanvasElement>) {
    if (activePointer.current !== e.pointerId) return;
    const point = pointOf(e);
    onChange((all) => {
      const last = all.at(-1);
      return last ? [...all.slice(0, -1), { ...last, points: [...last.points, point] }] : all;
    });
  }

  function end(e: PointerEvent<HTMLCanvasElement>) {
    if (activePointer.current === e.pointerId) activePointer.current = null;
  }

  return (
    <>
      <div className="relative">
        <canvas
          ref={canvasRef}
          width={WIDTH * 2}
          height={HEIGHT * 2}
          role="img"
          aria-label="손가락으로 쓰는 자리"
          onPointerDown={start}
          onPointerMove={move}
          onPointerUp={end}
          onPointerCancel={end}
          className="block w-full cursor-crosshair touch-none"
        />
        {strokes.length === 0 && (
          <span className="pointer-events-none absolute inset-x-0 top-[112px] text-center text-[15px] font-bold text-coal/80">
            손가락으로 써 보세요
          </span>
        )}
      </div>
      <div className="flex items-center justify-between">
        <div role="group" aria-label="도구" className="-ml-1.5 flex gap-1">
          <PillButton on={tool === "pen"} onClick={() => setTool("pen")} className="text-sm">
            <Icon name="pen" size={17} strokeWidth={2.2} />펜
          </PillButton>
          <PillButton on={tool === "eraser"} onClick={() => setTool("eraser")} className="text-sm">
            <Icon name="eraser" size={17} strokeWidth={2.2} />
            지우개
          </PillButton>
        </div>
        <div className="-mr-2 flex items-center">
          <button
            type="button"
            aria-label="한 획 되돌리기"
            onClick={() => onChange((all) => all.slice(0, -1))}
            className="flex size-11 items-center justify-center"
          >
            <Icon name="undo" size={20} strokeWidth={2.2} />
          </button>
          <button type="button" onClick={() => onChange(() => [])} className="h-11 px-2 text-[13px] font-bold">
            모두 지우기
          </button>
        </div>
      </div>
    </>
  );
}
