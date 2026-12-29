// Opens every page at phone and desktop width: no JavaScript errors, no
// missing files and no sideways scrolling.
import { readdirSync, readFileSync } from "node:fs";
import { test, expect } from "./fixtures.js";

const pages = readdirSync("_site", { recursive: true })
	.map((file) => "/" + file.replaceAll("\\", "/"))
	.filter((file) => file.endsWith(".html") && !readFileSync("_site" + file, "utf8").includes('http-equiv="refresh"'))
	.sort();

for (const url of pages) {
	test(`${url} loads cleanly and fits the screen`, async ({ page, baseURL }, testInfo) => {
		const problems = [];
		page.on("pageerror", (err) => problems.push(`JavaScript error: ${err.message}`));
		page.on("console", (msg) => {
			if (msg.type() === "error") problems.push(`Console error: ${msg.text()}`);
		});
		page.on("response", (res) => {
			if (res.url().startsWith(baseURL) && res.status() >= 400) problems.push(`${res.status()} for ${res.url()}`);
		});

		await page.goto(url);
		await expect(page.locator("h1")).toBeVisible();

		const widths = testInfo.project.name === "phone" ? [320, 375] : [800, 1280];
		for (const width of widths) {
			await page.setViewportSize({ width, height: 800 });
			const content = await page.evaluate(() => document.documentElement.scrollWidth);
			if (content > width) problems.push(`Scrolls sideways at ${width}px wide (content is ${content}px)`);
		}
		expect(problems).toEqual([]);
	});
}
