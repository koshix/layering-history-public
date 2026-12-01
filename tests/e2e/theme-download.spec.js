import { test, expect } from "@playwright/test";
import fs from "node:fs/promises";
import { THREADS } from "../../src/threads.js";
import { parsePublicEventsTsv } from "../../src/public-events-tsv.js";
import { buildDynamicThread } from "../../src/thread-model.js";
import { PUBLIC_EVENT_TSV_HEADER } from "../../src/event-schema.js";

for (const dynamic of [false, true]) {
  test(`theme download: ${dynamic ? "dynamic" : "fixed"}`, async ({ page }) => {
    const query = "1947 || 1948";
    const events = parsePublicEventsTsv(
      await fs.readFile("public/events.tsv", "utf8")
    );
    const ids = dynamic
      ? buildDynamicThread({ query, events }).thread.events.map(e => e.id)
      : THREADS[0].items.map(e => e.id);

    await page.goto(dynamic
      ? "/?threads=1&q=" + encodeURIComponent(query) + "&play=1"
      : "/?t=" + THREADS[0].key);

    const dialog = page.getByRole("dialog", { name: /テーマ閲覧:/ });
    await expect(dialog).toBeVisible();
    await expect(dialog.locator("[data-i]")).toHaveCount(ids.length);

    const pending = page.waitForEvent("download");
    await dialog.getByRole("button", { name: "表示項目のＤＬ" }).click();
    const file = await pending;

    expect(file.suggestedFilename()).toMatch(
      /^layering-history-theme-public-\d{8}\.txt$/
    );
    const bytes = await fs.readFile(await file.path());
    expect([...bytes.subarray(0, 2)]).toEqual([255, 254]);
    const [header, ...rows] = bytes.subarray(2)
      .toString("utf16le").replace(/\r\n$/, "").split("\r\n")
      .map(line => line.split("\t"));

    expect(header).toEqual([...PUBLIC_EVENT_TSV_HEADER, "age", "grade"]);
    expect(rows.map(row => row[0])).toEqual(ids);
    for (const row of rows) {
      expect(row.length, `columns: ${row[0]}`).toBe(16);
      expect(row[5], `primary: ${row[0]}`).not.toBe("me");
    }
    await expect(dialog.getByRole("status")).toContainText(
      `${ids.length}件のダウンロードを開始しました`
    );
  });
}
