"use client";

import type { ReactNode } from "react";
import { rememberNext } from "@/lib/auth";

function rememberWhereToReturn() {
  const params = new URLSearchParams(window.location.search);
  // 실패하고 돌아온 것이면 처음에 기억한 화면을 그대로 둔다.
  if (!params.has("error")) rememberNext(params.get("next"));
}

type Props = { provider: "kakao" | "naver"; className: string; children: ReactNode };

export function SocialButton({ provider, className, children }: Props) {
  return (
    // 백엔드를 거쳐 카카오나 네이버로 나가는 주소라 Link를 쓰지 않는다.
    <a href={`/api/oauth2/authorization/${provider}`} onClick={rememberWhereToReturn} className={className}>
      {children}
    </a>
  );
}
