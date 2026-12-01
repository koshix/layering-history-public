import assert from "node:assert/strict";
import {
  isExternalEventSource,
  parseEventSourceItem,
  validateEventSources,
} from "../src/event-schema.js";

for (const target of [
  "https://example.com/article",
  "http://example.com/article",
]) {
  assert.equal(isExternalEventSource(target), true);
  validateEventSources(`${target}::出典`);
}

for (const target of [
  "相対性理論",
  "en:General relativity",
  "httpd",
  "https",
]) {
  assert.equal(isExternalEventSource(target), false);
  validateEventSources(`${target}::記事`);
}

assert.throws(
  () => validateEventSources("ftp://example.com::出典"),
  /対象形式が不正/
);

assert.deepEqual(
  parseEventSourceItem("https://example.com/a::b::出典"),
  {
    target: "https://example.com/a::b",
    label: "出典",
  }
);

console.log("OK: shared source URL classification");
