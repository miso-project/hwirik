/** 입력하는 동안 보여 줄 안내. 실제 검증은 백엔드가 한다. */
export type Hint = { text: string; tone: "muted" | "good" | "bad" };

export function looksLikeEmail(value: string): boolean {
  return /.+@.+\..+/.test(value);
}

export function isCode(value: string): boolean {
  return /^[0-9]{6}$/.test(value);
}

export function codeHint(code: string): Hint {
  return isCode(code)
    ? { text: "여섯 자리를 다 넣었어요.", tone: "good" }
    : { text: "메일로 보냈어요. 5분 안에 넣어 주세요.", tone: "muted" };
}

export function passwordHint(password: string): Hint {
  if (!password) return { text: "8자 이상으로 정해 주세요.", tone: "muted" };
  return password.length >= 8
    ? { text: "쓸 수 있어요.", tone: "good" }
    : { text: "조금 더 길게 정해 주세요.", tone: "bad" };
}

export function confirmHint(password: string, confirm: string): Hint {
  if (!confirm) return { text: "", tone: "muted" };
  return password === confirm
    ? { text: "비밀번호가 같아요.", tone: "good" }
    : { text: "비밀번호가 서로 달라요.", tone: "bad" };
}

type SignupForm = { email: string; codeSent: boolean; code: string; password: string; confirm: string };

export function canContinue({ email, codeSent, code, password, confirm }: SignupForm): boolean {
  return looksLikeEmail(email) && codeSent && isCode(code) && password.length >= 8 && password === confirm;
}
