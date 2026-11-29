import fs from "node:fs";

import {
  parsePublicEventsTsv,
} from "../src/public-events-tsv.js";

const INPUT = "public/events.tsv";

function fail(message) {
  console.error(`ERROR: ${message}`);
  process.exit(1);
}

if (!fs.existsSync(INPUT)) {
  fail(`${INPUT} がありません`);
}

const text =
  fs.readFileSync(INPUT, "utf8");

let events;

try {
  events = parsePublicEventsTsv(
    text,
    {
      requireSourceOrder: true,
    }
  );
} catch (error) {
  fail(error.message);
}

console.log(
  `OK: ${events.length}件を検査しました`
);


// Public note editorial warnings
const noteWarningPatterns = [
  ["原台帳参照", /原台帳/],
  ["旧版規約", /DATA-GUIDE\s*v1\./],
  ["フィールド代入",
    /(?:date|end_date|importance|primary|subs|wiki_query)\s*=/],
  ["収録規則", /一人一作品|一作家一作品/],
  ["内部編集メモ", /TODO|要照合|差し替え/],
];

for (const [label, pattern] of noteWarningPatterns) {
  const count = events.filter(
    event => pattern.test(event.note ?? "")
  ).length;

  if (count > 0) {
    console.warn(
      `WARNING: 公開note ${label}: ${count}件（要判断）`
    );
  }
}
