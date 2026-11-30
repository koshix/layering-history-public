import { test, expect } from "@playwright/test";

const cases = [
  {
    query: "1008-1m26vb5",
    id: "1008-1m26vb5",
  },
  {
    query: "1947-core75-12",
    id: "1947-transistor",
  },
];

for (const { query, id } of cases) {
  test(`shared event opens: ${query}`, async ({ page }) => {
    await page.goto(`/?e=${encodeURIComponent(query)}`);

    const row = page.locator(`li[id="ev-${id}"]`);

    await expect(row).toHaveCount(1);
    await expect(row).toBeVisible();

    await expect(
      row.locator(":scope > button[aria-expanded]")
    ).toHaveAttribute("aria-expanded", "true");

    await expect(
      row.locator("[data-event-date-detail]")
    ).toBeVisible();

    if (id.startsWith("1008-")) {
      await expect(
        page.getByRole("button", {
          name: /^11〜19世紀/,
        })
      ).toHaveAttribute("aria-expanded", "true");
    }
  });
}
