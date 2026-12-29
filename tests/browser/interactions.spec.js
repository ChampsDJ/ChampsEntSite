// The nav menu and the FAQ accordion (js/site.js).
import { test, expect } from "./fixtures.js";

test("the menu and Services submenu work", async ({ page }, testInfo) => {
	await page.goto("/about.html");
	const toggle = page.locator(".menu-toggle");
	const nav = page.locator("#site-nav");
	const services = page.locator(".services-link");
	const weddings = nav.locator('.submenu a[href="/weddings.html"]');

	if (testInfo.project.name === "phone") {
		await expect(nav).toBeHidden();
		await toggle.click();
		await expect(nav).toBeVisible();
		await expect(toggle).toHaveAttribute("aria-expanded", "true");

		await expect(weddings).toBeHidden();
		await services.click();
		await expect(weddings).toBeVisible();
		await expect(page).toHaveURL(/about\.html$/); // the tap opens the submenu instead of leaving the page

		await toggle.click();
		await expect(nav).toBeHidden();
		await expect(toggle).toHaveAttribute("aria-expanded", "false");
		await toggle.click();
	} else {
		await expect(toggle).toBeHidden();
		await expect(nav).toBeVisible();
		await expect(weddings).toBeHidden();
		await services.hover();
	}
	await weddings.click();
	await expect(page).toHaveURL(/weddings\.html$/);
});

for (const url of ["/faq.html", "/"]) {
	test(`FAQ answers open and close on ${url}`, async ({ page }) => {
		await page.goto(url);
		const item = page.locator(".faq-item").first();
		const question = item.locator(".faq-question");
		const answerHeight = () => item.locator(".faq-answer").evaluate((el) => el.offsetHeight);

		await expect.poll(answerHeight).toBe(0);
		await question.click();
		await expect(question).toHaveAttribute("aria-expanded", "true");
		await expect.poll(answerHeight).toBeGreaterThan(30);
		await question.click();
		await expect(question).toHaveAttribute("aria-expanded", "false");
		await expect.poll(answerHeight).toBe(0);
	});
}
