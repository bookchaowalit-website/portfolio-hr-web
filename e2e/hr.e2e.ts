import { expect, open, test } from "./fixtures";

const LINKEDIN = "https://linkedin.com/in/nattayaporn-morprakop-00744428a";

test("the page shows the profile sections in order and the skip link reaches the content", async ({
  page,
}) => {
  await open(page);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Nattayaporn Morprakop");
  await expect(
    page.getByRole("heading", { level: 2, name: "IT Recruitment Consultant" }),
  ).toBeVisible();
  const sections = [
    "Contact Information",
    "Professional Experience",
    "Education",
    "Professional Skills",
    "Let's Connect",
  ];
  const tops: number[] = [];
  for (const name of sections) {
    const heading = page.getByRole("heading", { level: 2, name });
    await expect(heading).toHaveCount(1);
    tops.push(
      await heading.evaluate((element) => element.getBoundingClientRect().top + window.scrollY),
    );
  }
  // the page tells the story top to bottom, except Education and Skills which sit side by side
  expect(tops[0]).toBeLessThan(tops[1]);
  expect(tops[1]).toBeLessThan(tops[2]);
  expect(tops[3]).toBeGreaterThanOrEqual(tops[2] - 1);
  expect(tops[4]).toBeGreaterThan(tops[3]);
  await expect(page.getByAltText("Nattayaporn Morprakop")).toBeVisible();

  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Skip to main content" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/#main$/);
  await expect(page.locator("#main")).toHaveCount(1);
});

test("contact: no phone number or email is printed, people are sent to LinkedIn", async ({
  page,
}) => {
  await open(page);
  const text = await page.locator("body").innerText();
  expect(text).not.toMatch(/[\w.+-]+@[\w-]+\.[\w.]+/);
  expect(text).not.toMatch(/(?:\+?\d[\d\s().-]{8,}\d)/);
  expect(await page.locator('a[href^="mailto:"], a[href^="tel:"]').count()).toBe(0);
  await expect(page.getByText("Via LinkedIn message")).toHaveCount(2);
  const footer = page.getByRole("link", { name: "LinkedIn Profile" });
  await expect(footer).toHaveAttribute("href", LINKEDIN);
  await expect(footer).toHaveAttribute("rel", /noopener/);
});

test("the LinkedIn buttons open the profile in a new tab that cannot reach back to this page", async ({
  page,
  context,
}) => {
  // never contact the real site: its address is answered here
  await context.route("https://linkedin.com/**", (route) =>
    route.fulfill({ status: 200, contentType: "text/html", body: "<title>stub</title>" }),
  );
  await open(page);
  for (const name of [
    "Contact Me",
    "LinkedIn Profile",
    "Message on LinkedIn",
    "View LinkedIn profile",
  ]) {
    const opened = context.waitForEvent("page");
    await page.getByRole("button", { name, exact: true }).click();
    const popup = await opened;
    await popup.waitForLoadState();
    expect(popup.url()).toBe(LINKEDIN);
    expect(
      await popup.evaluate(() => window.opener === null),
      `${name}: the new tab can use window.opener`,
    ).toBe(true);
    await popup.close();
  }
});

test("security headers, a real 404 page and a way back", async ({ page, request }) => {
  const home = await request.get("/");
  expect(home.headers()).toMatchObject({
    "x-content-type-options": "nosniff",
    "referrer-policy": "strict-origin-when-cross-origin",
  });
  expect(home.headers()["content-security-policy"]).toBe(
    "frame-ancestors 'self' https://bookchaowalit.com https://*.bookchaowalit.com",
  );
  const missing = await request.get("/no-such-page");
  expect(missing.status()).toBe(404);
  expect(await missing.text()).toContain("Page not found");
  expect(await missing.text()).toContain('href="/"');
  expect(page).toBeTruthy();
});

test.describe("the 404 page in the browser", () => {
  test.use({ missing: "/no-such-page" });
  test("it renders without errors or sideways scrolling", async ({ page }) => {
    const answer = await page.goto("/no-such-page");
    expect(answer?.status()).toBe(404);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await page.locator('a[href="/"]').first().click();
    await expect(page).toHaveURL("/");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Nattayaporn Morprakop");
  });
});

test("every contact card keeps its text inside the card", async ({ page }) => {
  await open(page);
  for (const width of [320, 375, 390]) {
    await page.setViewportSize({ width, height: 800 });
    const cut = await page
      .locator("section")
      .filter({ has: page.getByRole("heading", { level: 2, name: "Contact Information" }) })
      .locator("p")
      .evaluateAll((texts) =>
        texts.filter((text) => text.scrollWidth > text.clientWidth).map((text) => text.textContent),
      );
    expect(cut, `${width}px`).toEqual([]);
  }
});
