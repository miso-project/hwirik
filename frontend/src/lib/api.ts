export type FieldError = { field: string; message: string };

/** 백엔드의 ProblemDetail 응답 */
type ProblemDetail = { title?: string; detail?: string; errors?: FieldError[] };

export class ApiError extends Error {
  readonly status: number;
  readonly errors: FieldError[];

  constructor(status: number, problem: ProblemDetail) {
    super(problem.detail ?? problem.title ?? `HTTP ${status}`);
    this.name = "ApiError";
    this.status = status;
    this.errors = problem.errors ?? [];
  }
}

/** 백엔드 API를 부른다. 본문이 없는 응답은 undefined를 돌려주고, 실패하면 ApiError를 던진다. */
export async function api<T>(path: `/api/${string}`, init?: RequestInit): Promise<T> {
  const response = await fetch(path, withCsrfToken(init));
  if (!response.ok) throw new ApiError(response.status, await readProblem(response));
  const text = await response.text();
  return (text ? JSON.parse(text) : undefined) as T;
}

/** 값을 바꾸는 요청에는 백엔드가 쿠키로 준 CSRF 토큰을 헤더로 돌려보낸다. */
function withCsrfToken(init: RequestInit = {}): RequestInit {
  if (["GET", "HEAD"].includes(init.method ?? "GET")) return init;
  const token = document.cookie.match(/(?:^|; )XSRF-TOKEN=([^;]*)/)?.[1];
  if (!token) return init;
  const headers = new Headers(init.headers);
  headers.set("X-XSRF-TOKEN", decodeURIComponent(token));
  return { ...init, headers };
}

async function readProblem(response: Response): Promise<ProblemDetail> {
  // 백엔드가 꺼져 있으면 프록시가 ProblemDetail이 아닌 응답을 준다.
  if (!response.headers.get("content-type")?.includes("application/problem+json")) return {};
  return response.json();
}
