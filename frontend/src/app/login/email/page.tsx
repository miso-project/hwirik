"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { type FormEvent, useState } from "react";
import { primaryButton } from "@/components/button-styles";
import { FormScreen, TextField } from "@/components/form-screen";
import { looksLikeEmail } from "@/lib/signup-form";

const TEXT_LINK = "flex h-11 items-center text-sm font-bold";

export default function EmailLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [visible, setVisible] = useState(false);

  // 아직 인증이 없어 화면만 이어진다.
  function submit(e: FormEvent) {
    e.preventDefault();
    setPassword("");
    router.push("/");
  }

  return (
    <FormScreen back="/login" title="이메일로 로그인" description="가입할 때 쓴 이메일을 넣어 주세요.">
      <form onSubmit={submit} className="flex flex-1 flex-col px-5 pt-7 pb-6">
        <div className="flex flex-col gap-[18px]">
          <TextField
            id="email"
            label="이메일"
            type="email"
            autoComplete="email"
            placeholder="name@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <TextField
            id="password"
            label="비밀번호"
            type={visible ? "text" : "password"}
            autoComplete="current-password"
            placeholder="비밀번호"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            action={{ name: visible ? "숨기기" : "보기", onClick: () => setVisible(!visible) }}
          />
        </div>
        <div className="flex justify-between pt-2 pb-6">
          <Link href="/login/reset" className={TEXT_LINK}>
            비밀번호를 잊었어요
          </Link>
          <Link href="/signup" className={TEXT_LINK}>
            회원가입
          </Link>
        </div>
        <button type="submit" disabled={!looksLikeEmail(email) || !password} className={`mt-auto ${primaryButton}`}>
          로그인
        </button>
      </form>
    </FormScreen>
  );
}
