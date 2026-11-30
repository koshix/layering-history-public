import assert from "node:assert/strict";
import { buildLifeModel } from "../src/life-stages.js";
import { buildTimelineGroups } from "../src/timeline-model.js";
import {
  buildFixedTimelineVisibility,
} from "../src/fixed-timeline-model.js";

const birth = 1970;

const life = buildLifeModel({
  birth,
  month: 4,
  education: [],
});

const adultPeriods = [
  { start: 1995, end: 2003, label: "期間A" },
  { start: 2019, end: 2023, label: "期間B" },
  { start: 2024, end: null, label: "期間C" },
];

const events = [
  { id: "a", date: "2000", primary: "me" },
  { id: "b", date: "2001", primary: "me" },
  { id: "c", date: "2023", primary: "me" },
  { id: "d", date: "2027", primary: "me" },
  { id: "e", date: "2051", primary: "me" },
];

function build(
  input = events,
  currentYear = 2026,
  closedStages = new Set()
) {
  return buildFixedTimelineVisibility({
    groups: buildTimelineGroups({
      events: input,
      life,
      adultPeriods,
      birth,
    }),
    birthConfigured: true,
    life,
    adultPeriods,
    currentYear,
    closedStages,
  });
}

const frame = (model, key) =>
  model.frames.find((f) => f.key === key);

const child = (model, key, label) =>
  frame(model, key).groups.find(
    (g) => g.stage.label === label
  );

const first = "frame-21-first";
const second = "frame-21-second";

const model = build();

assert.equal(model.frames.length, 6);

const a1 = child(model, "frame-20-second", "期間A");
const a2 = child(model, first, "期間A");

assert.equal(a1.rangeFrom, 1995);
assert.equal(a1.rangeTo, 2000);
assert.equal(a2.rangeFrom, 2001);
assert.equal(a2.rangeTo, 2003);

const c = child(model, first, "期間C");
assert.equal(c.rangeFrom, 2024);
assert.equal(c.rangeTo, 2026);
assert.equal(c.items.length, 0);

const future = child(model, first, "未到期");
assert.equal(future.rangeFrom, 2027);
assert.equal(future.rangeTo, 2050);
assert.equal(future.items.length, 1);

for (const key of [second, "frame-22-onward"]) {
  assert.ok(
    frame(model, key).groups.every((g) => g.direct)
  );
}

assert.equal(frame(model, second).count, 1);

assert.equal(model.filtered, events.length);
assert.equal(model.myShown, events.length);

assert.equal(
  new Set(model.visibleItems.map((e) => e.id)).size,
  events.length
);

const empty = build([]);
assert.equal(empty.frames.length, 6);
assert.equal(empty.visibleItems.length, 0);
assert.ok(child(empty, first, "期間C"));
assert.ok(child(empty, first, "未到期"));

const nextYear = build(events, 2027);

assert.equal(
  child(nextYear, first, "期間C").rangeTo,
  2027
);
assert.equal(
  child(nextYear, first, "期間C").items.length,
  1
);
assert.equal(
  child(nextYear, first, "未到期").rangeFrom,
  2028
);

const closed = build(
  events, 2026, new Set([first])
);

assert.ok(
  frame(closed, first).groups.every((g) => g.closed)
);
assert.equal(closed.myShown, 2);

console.log("OK: 人生段階枠の独立生成");
console.log("OK: 世紀境界での期間分割");
console.log("OK: 0件枠の維持");
console.log("OK: 未到期と年越し");
console.log("OK: 2051年以降の直接表示");
console.log("OK: 件数・重複・親枠の開閉");
