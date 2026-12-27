import Link from "next/link";
import { Suspense } from "react";
import { Circle, NightSky } from "@/components/backdrop";
import { PaperPlane } from "@/components/paper-plane";
import { Screen } from "@/components/screen";
import { LoginError } from "./login-error";
import { SocialButton } from "./social-button";

// 모서리 12px은 카카오 로그인 디자인 가이드의 값이다. 나란히 놓이는 버튼도 같이 맞춘다.
const BUTTON = "relative flex h-[58px] items-center justify-center rounded-xl text-[17px] font-bold";
const TEXT_LINK = "flex h-11 items-center";

export default function LoginPage() {
  return (
    <Screen place="study-cafe" sky>
      <Circle cx={300} cy={190} className="fill-circle night:hidden" />
      <NightSky moonY={91} />
      <div
        aria-hidden="true"
        className="absolute top-0 left-1/2 h-[400px] w-[390px] origin-top -translate-x-1/2 [@media(max-height:800px)]:scale-80"
      >
        <svg width="390" height="400" viewBox="0 0 390 400" className="absolute inset-0 overflow-visible">
          <path
            d="M-10 350C70 390 130 330 98 288C70 254 32 300 76 322C130 346 190 290 206 246"
            fill="none"
            strokeWidth="3"
            strokeLinecap="round"
            strokeDasharray="2 11"
            className="stroke-trail"
          />
        </svg>
        <div className="absolute top-[100px] left-[182px] animate-bob">
          <PaperPlane color="sky" size={156} rotate={-8} />
        </div>
        <div className="absolute top-[116px] left-[34px] animate-bob [animation-delay:-1.4s]">
          <PaperPlane color="pink" pattern="stripes" size={84} rotate={10} />
        </div>
        <div className="absolute top-[262px] left-[296px] animate-bob [animation-delay:-2.6s]">
          <PaperPlane color="butter" pattern="dots" size={72} rotate={-12} />
        </div>
      </div>
      <header className="relative px-6 pt-6">
        <span className="text-lg font-extrabold tracking-[-0.02em]">휘릭</span>
      </header>
      <div className="relative mt-auto flex flex-col gap-2 px-6 pt-[340px] [@media(max-height:800px)]:pt-[265px]">
        <h1 className="text-4xl leading-[1.2] font-extrabold tracking-[-0.045em]">
          이 자리에
          <br />한 대 남겨 볼까요?
        </h1>
        <p className="text-[15px] leading-normal font-medium text-muted">로그인해도 비행기에는 이름이 안 보여요.</p>
      </div>
      {/* 이메일은 아직 연결하지 않았다. 심볼은 공개 전에 각 회사의 공식 리소스로 바꾼다. */}
      <div className="relative flex flex-col gap-2.5 px-5 pt-6">
        <Suspense>
          <LoginError />
        </Suspense>
        <SocialButton provider="kakao" className={`${BUTTON} bg-kakao text-black/85`}>
          <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true" className="absolute left-5 fill-black">
            <path d="M12 3C6.5 3 2 6.5 2 10.8c0 2.8 1.9 5.2 4.7 6.6l-1 3.7c-.1.4.3.7.6.4l4.3-2.9c.5.1.9.1 1.4.1 5.5 0 10-3.5 10-7.9S17.5 3 12 3z" />
          </svg>
          카카오 로그인
        </SocialButton>
        <SocialButton provider="naver" className={`${BUTTON} bg-naver text-white`}>
          <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true" className="absolute left-[22px] fill-white">
            <path d="M1.5 1.5h5l5 7.3V1.5h5v15h-5l-5-7.3v7.3h-5z" />
          </svg>
          네이버 로그인
        </SocialButton>
        <Link href="/login/email" className={`${BUTTON} bg-white text-coal inset-ring-[1.5px] inset-ring-line`}>
          이메일로 로그인
        </Link>
      </div>
      <div className="relative flex flex-col items-center px-5 pt-2 pb-[18px]">
        <Link href="/signup" className={`${TEXT_LINK} gap-1 text-[15px] font-medium`}>
          처음이에요?
          <span className="font-extrabold underline underline-offset-4">이메일로 회원가입</span>
        </Link>
        <Link href="/" className={`${TEXT_LINK} text-sm font-semibold text-muted`}>
          로그인 없이 둘러보기
        </Link>
      </div>
    </Screen>
  );
}
