import assert from "node:assert/strict";
import { test } from "node:test";
import { TIME_OF_DAY_SCRIPT } from "./time-of-day.ts";

function timeAt(hour: number) {
  const dataset: { time?: string } = {};
  class FakeDate {
    getHours() {
      return hour;
    }
  }
  new Function("Date", "document", TIME_OF_DAY_SCRIPT)(FakeDate, { documentElement: { dataset } });
  return dataset.time;
}

test("시간대 경계에서 낮, 노을, 밤이 바뀐다", () => {
  const expected = { 0: "night", 5: "night", 6: "day", 16: "day", 17: "sunset", 19: "sunset", 20: "night", 23: "night" };
  for (const [hour, time] of Object.entries(expected)) {
    assert.equal(timeAt(Number(hour)), time, `${hour}시`);
  }
});
