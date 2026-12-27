"use client";

import { usePathname, useRouter } from "next/navigation";
import { type ReactNode, useEffect, useState } from "react";
import { getLoginStatus, loginPath, rememberNext } from "@/lib/auth";
import { Screen } from "./screen";

/** 회원만 쓰는 화면을 감싼다. 로그인하지 않았으면 로그인한 뒤 이 화면으로 돌아오게 한다. 실제로 막는 것은 백엔드다. */
export function MemberOnly({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [state, setState] = useState<"checking" | "member" | "failed">("checking");

  useEffect(() => {
    let ignore = false; // 확인하는 동안 화면을 떠났으면 결과를 무시한다.
    getLoginStatus().then(
      (status) => {
        if (ignore) return;
        if (status === "MEMBER") return setState("member");
        setState("checking");
        if (status === "GUEST") return router.replace(loginPath(pathname));
        // 로그인은 했지만 가입 전이면 약관 화면으로 바로 보낸다.
        rememberNext(pathname);
        router.replace("/signup/terms");
      },
      () => !ignore && setState("failed"),
    );
    return () => {
      ignore = true;
    };
  }, [router, pathname]);

  if (state === "member") return children;
  return (
    <Screen>
      {state === "failed" && (
        <p role="alert" className="m-auto px-6 text-center font-medium text-muted">
          로그인 상태를 확인하지 못했어요.
          <br />
          잠시 뒤 다시 들어와 주세요.
        </p>
      )}
    </Screen>
  );
}
