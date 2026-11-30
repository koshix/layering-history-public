import { test, expect } from "@playwright/test";
import { readFile } from "node:fs/promises";

test("SF filter scope and life settings numbering", async ({ page }) => {
  await page.goto("/");

  const sf = page.getByRole("button", {
    name: "作品分野をSFに限定",
    exact: true,
  });

  await expect(sf).toHaveAttribute(
    "title",
    /他分野は維持します/
  );

  await sf.click();

  await expect(
    page.getByRole("button", {
      name: "作品分野のSF限定を解除",
      exact: true,
    })
  ).toHaveAttribute("aria-pressed", "true");

  await page.getByRole("button", {
    name: /^①あなたの設定/,
  }).click();

  await page.getByText("詳しく設定する", {
    exact: true,
  }).click();

  await expect(
    page.getByText("5. 成人期", { exact: true })
  ).toBeVisible();

  await expect(
    page.getByText("6. 人生設定", { exact: true })
  ).toBeVisible();
});

test("download status matches exported records", async ({ page }) => {
  await page.goto("/");

  const rows = page.locator('li[id^="ev-"]');
  const shown = page.locator(".timeline-shown-count strong");

  await expect(rows.first()).toBeVisible();

  const count = await rows.count();
  await expect(shown).toHaveText(String(count));

  const button = page.getByRole("button", {
    name: "表示項目のＤＬ",
    exact: true,
  });

  const status = page.locator("#timeline-view")
    .getByRole("status");

  const pending = page.waitForEvent("download");
  await button.click();

  const download = await pending;
  const tsv = (await readFile(await download.path()))
    .toString("utf16le")
    .replace(/^\uFEFF/, "");

  const records = tsv.trimEnd().split(/\r?\n/);

  expect(records.length - 1).toBe(count);

  await expect(status).toHaveText(
    `共通年表 ${count}件のダウンロードを開始しました。`
  );

  await page.getByRole("group", {
    name: "分野の一括表示切替",
  }).getByRole("button", {
    name: "全て隠す",
    exact: true,
  }).click();

  await expect(rows).toHaveCount(0);
  await button.click();

  await expect(status).toHaveText(
    "ダウンロード対象の項目がありません。"
  );
});
