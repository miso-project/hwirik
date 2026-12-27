import type { ReactNode } from "react";
import type { PlaceType } from "@/lib/places";

type ScreenProps = {
  children: ReactNode;
  /** 장소 종류에 맞는 색을 쓴다. 없으면 공통 색이다. */
  place?: PlaceType;
  /** 밤에 짙은 하늘을 쓴다. */
  sky?: boolean;
};

/** 모든 화면의 틀. 넓은 화면에서는 휴대폰 폭으로 가운데에 둔다. */
export function Screen({ children, place, sky }: ScreenProps) {
  return (
    <main
      data-place={place}
      data-sky={sky || undefined}
      className="relative isolate mx-auto flex min-h-dvh w-full max-w-[430px] flex-col overflow-hidden bg-base text-ink"
    >
      {children}
    </main>
  );
}
