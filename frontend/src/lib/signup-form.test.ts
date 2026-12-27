import assert from "node:assert/strict";
import { test } from "node:test";
import { canContinue, codeHint, confirmHint, passwordHint } from "./signup-form.ts";

const complete = {
  email: "name@example.com",
  codeSent: true,
  code: "123456",
  password: "12345678",
  confirm: "12345678",
};

test("모두 맞게 넣어야 다음으로 넘어간다", () => {
  assert.equal(canContinue(complete), true);
  const wrong = [
    { email: "name" },
    { codeSent: false },
    { code: "12345" },
    { code: "12345a" },
    { password: "1234567", confirm: "1234567" },
    { confirm: "12345679" },
  ];
  for (const change of wrong) {
    assert.equal(canContinue({ ...complete, ...change }), false, JSON.stringify(change));
  }
});

test("입력에 맞춰 안내가 바뀐다", () => {
  assert.equal(codeHint("123").tone, "muted");
  assert.equal(codeHint("123456").tone, "good");
  assert.equal(passwordHint("").tone, "muted");
  assert.equal(passwordHint("1234567").tone, "bad");
  assert.equal(passwordHint("12345678").tone, "good");
  assert.equal(confirmHint("12345678", "").text, "");
  assert.equal(confirmHint("12345678", "1234").tone, "bad");
  assert.equal(confirmHint("12345678", "12345678").tone, "good");
});
