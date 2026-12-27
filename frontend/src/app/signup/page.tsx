"use client";

import { useRouter } from "next/navigation";
import { type FormEvent, useState } from "react";
import { primaryButton } from "@/components/button-styles";
import { FormScreen, TextField } from "@/components/form-screen";
import { canContinue, codeHint, confirmHint, looksLikeEmail, passwordHint } from "@/lib/signup-form";

export default function SignupPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [codeSent, setCodeSent] = useState(false);
  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [visible, setVisible] = useState(false);
  const passwordType = visible ? "text" : "password";

  // 인증 메일과 가입 API가 아직 없어 화면만 이어진다.
  function submit(e: FormEvent) {
    e.preventDefault();
    setPassword("");
    setConfirm("");
    router.push("/signup/terms");
  }

  return (
    <FormScreen back="/login" title="이메일로 회원가입" description="이름이나 별명은 받지 않아요. 모두 익명이에요.">
      <form onSubmit={submit} className="flex flex-1 flex-col px-5 pt-6 pb-6">
        <div className="flex flex-col gap-3 pb-6">
          <TextField
            id="signup-email"
            label="이메일"
            type="email"
            autoComplete="email"
            placeholder="name@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            action={{
              name: codeSent ? "다시 받기" : "인증번호 받기",
              onClick: () => looksLikeEmail(email) && setCodeSent(true),
            }}
          />
          {codeSent && (
            <TextField
              id="signup-code"
              label="인증번호 6자리"
              inputMode="numeric"
              autoComplete="one-time-code"
              placeholder="메일로 온 숫자"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              hint={codeHint(code)}
            />
          )}
          <TextField
            id="signup-password"
            label="비밀번호"
            type={passwordType}
            autoComplete="new-password"
            placeholder="8자 이상"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            action={{ name: visible ? "숨기기" : "보기", onClick: () => setVisible(!visible) }}
            hint={passwordHint(password)}
          />
          <TextField
            id="signup-confirm"
            label="비밀번호 한 번 더"
            type={passwordType}
            autoComplete="new-password"
            placeholder="같은 비밀번호"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            hint={confirmHint(password, confirm)}
          />
        </div>
        <button
          type="submit"
          disabled={!canContinue({ email, codeSent, code, password, confirm })}
          className={`mt-auto ${primaryButton}`}
        >
          다음
        </button>
        <p className="mt-3 text-center text-[13px] leading-normal text-muted">
          카카오나 네이버로 시작하면 이 단계는 없어요.
        </p>
      </form>
    </FormScreen>
  );
}
