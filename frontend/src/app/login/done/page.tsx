"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { Screen } from "@/components/screen";
import { getLoginStatus, recallNext } from "@/lib/auth";

/** 소셜 로그인을 마치면 백엔드가 여기로 보낸다. 상태에 맞는 화면으로 넘긴다. */
export default function LoginDonePage() {
  const router = useRouter();

  useEffect(() => {
    getLoginStatus().then(
      (status) => {
        // 회원이면 원래 보던 화면으로, 처음 온 사람이면 약관 화면으로 보낸다.
        if (status === "MEMBER") router.replace(recallNext());
        else router.replace(status === "SIGNUP" ? "/signup/terms" : "/login?error");
      },
      () => router.replace("/login?error"),
    );
  }, [router]);

  return (
    <Screen>
      <p role="status" className="m-auto font-medium text-muted">
        로그인하고 있어요.
      </p>
    </Screen>
  );
}
