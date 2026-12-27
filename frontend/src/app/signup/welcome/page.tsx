import Link from "next/link";
import { Circle } from "@/components/backdrop";
import { primaryButton } from "@/components/button-styles";
import { PaperPlane } from "@/components/paper-plane";
import { Screen } from "@/components/screen";

export default function WelcomePage() {
  return (
    <Screen>
      <Circle cx={300} cy={190} />
      <div className="mt-[170px] animate-land self-center">
        <PaperPlane color="butter" size={220} rotate={-8} />
      </div>
      <div className="mt-10 mb-6 flex flex-col gap-2.5 px-6 text-center">
        <h1 className="text-[34px] leading-[1.22] font-extrabold tracking-[-0.045em]">이제 날릴 수 있어요</h1>
        <p className="leading-[1.6] font-medium text-muted">
          지금 있는 자리를 찾아서
          <br />첫 비행기를 남겨 보세요.
        </p>
      </div>
      <div className="mt-auto px-5 pb-6">
        <Link href="/" className={primaryButton}>
          내 근처 찾기
        </Link>
      </div>
    </Screen>
  );
}
