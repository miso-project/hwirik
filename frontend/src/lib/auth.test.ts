import assert from "node:assert/strict";
import { test } from "node:test";
import { loginPath, safeNext } from "./auth.ts";

test("로그인 주소에 돌아갈 화면을 담는다", () => {
  const next = "/places/hanbit/write";
  const url = new URL(loginPath(next), "http://localhost");
  assert.equal(url.pathname, "/login");
  assert.equal(safeNext(url.searchParams.get("next")), next);
});

test("다른 사이트로는 돌려보내지 않는다", () => {
  for (const next of [null, "", "https://evil.test", "//evil.test", "/\\evil.test", "/\t/evil.test", "javascript:alert(1)"]) {
    assert.equal(safeNext(next), "/");
  }
});
