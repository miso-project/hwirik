import { api } from "./api.ts";

/** GUEST는 로그인하지 않은 상태, MEMBER는 가입까지 마친 회원이다. SIGNUP은 소셜 로그인은 했지만 아직 약관에 동의하지 않은 상태다. */
type LoginStatus = "GUEST" | "SIGNUP" | "MEMBER";

/** 세션 쿠키는 자바스크립트로 읽을 수 없어서 백엔드에 물어본다. */
export async function getLoginStatus(): Promise<LoginStatus> {
  return (await api<{ status: LoginStatus }>("/api/auth/status")).status;
}

/** 약관에 동의하고 가입한다. 값은 백엔드의 TermsType 이름과 같아야 한다. */
export function signUp(agreements: string[]): Promise<void> {
  return api("/api/signup", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ agreements }),
  });
}

/** 로그인한 뒤 next 화면으로 돌아오는 로그인 주소를 만든다. */
export function loginPath(next: string): string {
  return `/login?next=${encodeURIComponent(next)}`;
}

/** 돌아갈 주소가 우리 화면인지 확인한다. 주소창의 값은 누구나 바꿀 수 있어서, 다른 사이트면 첫 화면으로 보낸다. */
export function safeNext(next: string | null): string {
  if (!next?.startsWith("/")) return "/";
  const url = new URL(next, "http://localhost");
  return url.origin === "http://localhost" ? url.pathname + url.search : "/";
}

const NEXT_KEY = "login-next";

/** 카카오나 네이버에 다녀오는 동안 로그인한 뒤 돌아갈 화면을 기억한다. */
export function rememberNext(next: string | null) {
  sessionStorage.setItem(NEXT_KEY, safeNext(next));
}

/** 기억해 둔 화면을 꺼낸다. 없으면 첫 화면이다. */
export function recallNext(): string {
  return safeNext(sessionStorage.getItem(NEXT_KEY));
}
