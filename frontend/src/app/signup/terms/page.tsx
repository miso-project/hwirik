"use client";

import Link from "next/link";
import { type ReactNode, useState } from "react";
import { primaryButton } from "@/components/button-styles";
import { FormScreen } from "@/components/form-screen";
import { Icon } from "@/components/icon";

const TERMS = [
  { id: "age", name: "만 14세 이상이에요", required: true, hasDetail: false },
  { id: "service", name: "이용약관", required: true, hasDetail: true },
  { id: "privacy", name: "개인정보 수집과 이용", required: true, hasDetail: true },
  { id: "location", name: "위치정보 이용", required: true, hasDetail: true },
  { id: "news", name: "내 비행기 소식 알림", required: false, hasDetail: false },
];

export default function TermsPage() {
  const [agreed, setAgreed] = useState<string[]>([]);
  const all = agreed.length === TERMS.length;
  const ready = TERMS.every((term) => !term.required || agreed.includes(term.id));

  function toggle(id: string) {
    setAgreed(agreed.includes(id) ? agreed.filter((other) => other !== id) : [...agreed, id]);
  }

  return (
    <FormScreen
      back="/login"
      title={
        <>
          시작하기 전에
          <br />
          확인해 주세요
        </>
      }
      description="처음 한 번만 물어봐요."
    >
      <div className="mx-5 mt-[26px] flex flex-col rounded-[30px] bg-white p-2">
        <Checkbox
          on={all}
          onClick={() => setAgreed(all ? [] : TERMS.map((term) => term.id))}
          className="h-[60px] rounded-[22px] bg-sand px-3.5 text-[17px] font-extrabold"
        >
          모두 동의할게요
        </Checkbox>
        {TERMS.map((term) => (
          <div key={term.id} className="flex items-center">
            <Checkbox
              on={agreed.includes(term.id)}
              onClick={() => toggle(term.id)}
              className="min-h-14 min-w-0 flex-1 py-1 pl-3.5 text-[15px] leading-[1.35] font-semibold"
            >
              {term.name} <span className="font-medium text-muted">{term.required ? "(필수)" : "(선택)"}</span>
            </Checkbox>
            {/* 약관 본문이 아직 없다. */}
            {term.hasDetail && (
              <button
                type="button"
                disabled
                aria-label={`${term.name} 보기`}
                className="h-11 w-[60px] text-[13px] font-bold underline underline-offset-3"
              >
                보기
              </button>
            )}
          </div>
        ))}
      </div>
      <p className="mx-[26px] mt-3.5 mb-6 text-[13px] leading-[1.6] text-muted">
        위치는 근처 비행장을 찾을 때만 써요. 만 14세가 안 되면 아직 가입할 수 없어요.
      </p>
      <div className="mt-auto px-5 pb-6">
        {ready ? (
          <Link href="/signup/welcome" className={primaryButton}>
            동의하고 시작하기
          </Link>
        ) : (
          <button type="button" disabled className={`w-full ${primaryButton}`}>
            동의하고 시작하기
          </button>
        )}
      </div>
    </FormScreen>
  );
}

type CheckboxProps = { on: boolean; onClick: () => void; className: string; children: ReactNode };

function Checkbox({ on, onClick, className, children }: CheckboxProps) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={on}
      onClick={onClick}
      className={`flex items-center gap-3 text-left ${className}`}
    >
      <span
        className={`flex size-7 flex-none items-center justify-center rounded-full border-[1.5px] ${on ? "border-coal bg-coal text-accent" : "border-check-line bg-white text-check-off"}`}
      >
        <Icon name="check" size={16} strokeWidth={3.4} />
      </span>
      <span>{children}</span>
    </button>
  );
}
