"use client";

import Link from "next/link";
import { type FormEvent, useState } from "react";
import { primaryButton } from "@/components/button-styles";
import { FormScreen, TextField } from "@/components/form-screen";
import { looksLikeEmail } from "@/lib/signup-form";

export default function ResetPasswordPage() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);

  // 메일 발송은 아직 없다.
  function submit(e: FormEvent) {
    e.preventDefault();
    setSent(true);
  }

  return (
    <FormScreen
      back="/login/email"
      title={
        <>
          비밀번호를
          <br />
          다시 정할게요
        </>
      }
      description="이메일로 링크를 보내 드려요. 30분 안에 눌러 주세요."
    >
      <form onSubmit={submit} className="flex flex-1 flex-col px-5 pt-7 pb-6">
        <TextField
          id="reset-email"
          label="이메일"
          type="email"
          autoComplete="email"
          placeholder="name@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <div role="status" className="pt-3.5 pb-6">
          {sent && (
            <p className="rounded-[20px] bg-white px-[18px] py-4 text-sm leading-[1.6] font-semibold">
              메일을 보냈어요. 가입된 이메일이면 곧 도착해요. 안 보이면 스팸함도 확인해 주세요.
            </p>
          )}
        </div>
        <button type="submit" disabled={!looksLikeEmail(email)} className={`mt-auto ${primaryButton}`}>
          {sent ? "다시 보내기" : "링크 보내기"}
        </button>
        <Link href="/login/email" className="mt-1.5 flex h-11 items-center justify-center text-sm font-bold">
          로그인으로 돌아가기
        </Link>
      </form>
    </FormScreen>
  );
}
