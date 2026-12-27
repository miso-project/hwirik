import assert from "node:assert/strict";
import { test } from "node:test";
import { findPlane, nextPlaneId, PLACES } from "./sample-data.ts";
import { planeName } from "./planes.ts";

test("비행장에는 6대가 떠 있고 모두 펼칠 수 있다", () => {
  for (const place of PLACES) {
    assert.equal(place.fieldPlanes.length, 6, place.name);
    for (const { planeId, color } of place.fieldPlanes) {
      assert.equal(findPlane(planeId)?.color, color, `${place.name} ${planeId}`);
    }
  }
});

test("다음 비행기를 계속 누르면 처음으로 돌아온다", () => {
  const seen = ["sky"];
  for (let id = nextPlaneId("sky"); id !== "sky"; id = nextPlaneId(id)) seen.push(id);
  assert.deepEqual(seen, ["sky", "pink", "olive", "butter"]);
  // 오늘의 비행기에서 펼친 뒤에는 비행장 비행기로 이어진다.
  assert.equal(nextPlaneId("today-1"), "sky");
});

test("색과 무늬로 비행기를 부른다", () => {
  assert.equal(planeName({ color: "sky", pattern: "plain" }), "하늘색 비행기");
  assert.equal(planeName({ color: "olive", pattern: "dots" }), "올리브색 물방울무늬 비행기");
});
