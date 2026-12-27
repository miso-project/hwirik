"use client";

import { useSearchParams } from "next/navigation";

export function LoginError() {
  if (!useSearchParams().has("error")) return null;
  return (
    <p role="alert" className="text-center text-sm font-semibold">
      로그인하지 못했어요. 다시 시도해 주세요.
    </p>
  );
}
