import { test, expect } from "@playwright/test";
import { readFile } from "node:fs/promises";

test("closing the early-history parent closes its children and excludes them from download", async ({ page }) => {
  await page.goto("/");
  const parent = page.getByRole("button", { name: /^11〜19世紀/ });
  const shown = page.locator(".timeline-shown-count strong");
  const rows = page.locator('li[id^="ev-"]');
  const childHeaders = page.getByRole("button", {
    name: /^(?:1[1-8]世紀|19世紀(?:前半|後半))/,
  });
  const earlyYears = async () =>
    (await rows.locator("[data-event-start-year]").allTextContents())
      .map(Number).filter((year) => year >= 1001 && year <= 1900);

  await expect(parent).toHaveAttribute("aria-expanded", "false");
  await page.getByRole("button", {
    name: "全期間枠を閉じる",
    exact: true,
  }).click();

  await page.getByRole("button", { name: "全期間枠を開く" }).click();
  await expect(parent).toHaveAttribute("aria-expanded", "true");
  await expect.poll(async () => (await earlyYears()).length).toBeGreaterThan(0);
  const before = await rows.count();
  const early = (await earlyYears()).length;
  expect(before).toBeGreaterThan(early);
  await expect(shown).toHaveText(String(before));

  await parent.click();
  await expect(parent).toHaveAttribute("aria-expanded", "false");
  await expect(rows).toHaveCount(before - early);
  await expect(shown).toHaveText(String(before - early));
  expect(await earlyYears()).toEqual([]);

  const downloadPromise = page.waitForEvent("download");
  await page.getByRole("button", { name: "表示項目のＤＬ" }).click();
  const publicChoice = page.getByRole("button", { name: "共通年表", exact: true });
  if (await publicChoice.isVisible()) await publicChoice.click();
  const download = await downloadPromise;
  const tsv = (await readFile(await download.path())).toString("utf16le").replace(/^\uFEFF/, "");
  const [header, ...records] = tsv.trimEnd().split(/\r?\n/);
  expect(header.split("\t")[1]).toBe("date");
  expect(records.length).toBe(before - early);
  for (const record of records) {
    expect(Number(record.split("\t")[1].slice(0, 4))).toBeGreaterThan(1900);
  }

  await parent.click();
  await expect(parent).toHaveAttribute("aria-expanded", "true");
  await expect(childHeaders.first()).toBeVisible();
  for (const header of await childHeaders.all()) {
    await expect(header).toHaveAttribute("aria-expanded", "false");
  }
  await expect(shown).toHaveText(String(before - early));
  await expect(rows).toHaveCount(before - early);
  await childHeaders.first().click();
  await expect.poll(async () => (await earlyYears()).length).toBeGreaterThan(0);
  await expect.poll(async () => Number(await shown.innerText())).toBeGreaterThan(before - early);
});
