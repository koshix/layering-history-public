import assert from "node:assert/strict";
import {
  FIXED_PERIOD_FRAMES,
  DEFAULT_OPEN_PERIOD_FRAME,
  defaultClosedPeriodFrames,
  fixedPeriodFrameOf,
} from "../src/timeline-eras.js";

assert.equal(FIXED_PERIOD_FRAMES.length, 6);
assert.equal(fixedPeriodFrameOf(1000), null);

for (const frame of FIXED_PERIOD_FRAMES) {
  assert.equal(fixedPeriodFrameOf(frame.from), frame);
  assert.equal(fixedPeriodFrameOf(frame.to), frame);
}

for (let i = 1; i < FIXED_PERIOD_FRAMES.length; i++) {
  assert.equal(
    FIXED_PERIOD_FRAMES[i - 1].to + 1,
    FIXED_PERIOD_FRAMES[i].from
  );
}

assert.equal(DEFAULT_OPEN_PERIOD_FRAME, "frame-21-first");
assert.equal(defaultClosedPeriodFrames().length, 5);
assert.ok(
  !defaultClosedPeriodFrames().includes(DEFAULT_OPEN_PERIOD_FRAME)
);

assert.equal(fixedPeriodFrameOf(2050).key, "frame-21-first");
assert.equal(fixedPeriodFrameOf(2051).key, "frame-21-second");
assert.equal(fixedPeriodFrameOf(2100).key, "frame-21-second");
assert.equal(fixedPeriodFrameOf(2101).key, "frame-22-onward");

console.log("OK: 固定6期間枠・境界・標準開閉状態");
