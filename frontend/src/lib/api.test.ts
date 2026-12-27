import assert from "node:assert/strict";
import { test, type TestContext } from "node:test";
import { api, ApiError } from "./api.ts";

function respondWith(t: TestContext, response: Response) {
  t.mock.method(globalThis, "fetch", async () => response);
}

test("성공하면 JSON 본문을 돌려준다", async (t) => {
  respondWith(t, Response.json({ id: 1 }));
  assert.deepEqual(await api("/api/test"), { id: 1 });
});

test("본문이 없으면 undefined를 돌려준다", async (t) => {
  respondWith(t, new Response(null, { status: 204 }));
  assert.equal(await api("/api/test"), undefined);
});

test("ProblemDetail을 ApiError로 바꾼다", async (t) => {
  const errors = [{ field: "name", message: "이름은 필수입니다" }];
  respondWith(
    t,
    new Response(JSON.stringify({ title: "Bad Request", status: 400, detail: "Invalid request content.", errors }), {
      status: 400,
      headers: { "Content-Type": "application/problem+json" },
    }),
  );
  await assert.rejects(api("/api/test"), (error) => {
    assert.ok(error instanceof ApiError);
    assert.equal(error.status, 400);
    assert.equal(error.message, "Invalid request content.");
    assert.deepEqual(error.errors, errors);
    return true;
  });
});

test("ProblemDetail이 아닌 실패도 ApiError로 바꾼다", async (t) => {
  respondWith(t, new Response("Internal Server Error", { status: 500 }));
  await assert.rejects(api("/api/test"), { name: "ApiError", status: 500, message: "HTTP 500", errors: [] });
});

test("값을 바꾸는 요청에만 CSRF 토큰을 헤더로 보낸다", async (t) => {
  const fetchMock = t.mock.method(globalThis, "fetch", async () => new Response(null, { status: 204 }));
  Object.defineProperty(globalThis, "document", {
    value: { cookie: "other=1; XSRF-TOKEN=token-1" },
    configurable: true,
  });
  t.after(() => Reflect.deleteProperty(globalThis, "document"));

  await api("/api/test");
  await api("/api/test", { method: "POST", headers: { "Content-Type": "application/json" } });

  const [get, post] = fetchMock.mock.calls.map((call) => new Headers(call.arguments[1]?.headers));
  assert.equal(get.get("X-XSRF-TOKEN"), null);
  assert.equal(post.get("X-XSRF-TOKEN"), "token-1");
  assert.equal(post.get("Content-Type"), "application/json");
});
