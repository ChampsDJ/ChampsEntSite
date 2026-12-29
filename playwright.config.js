// Browser tests (tests/browser/). They run against the built _site/ in the
// installed Google Chrome, so there's no separate browser to download
// (GitHub's Ubuntu runners include Chrome too).
import { defineConfig } from "@playwright/test";

const port = 8099;
const base = { channel: "chrome", baseURL: `http://127.0.0.1:${port}` };

export default defineConfig({
	testDir: "tests/browser",
	outputDir: "node_modules/.cache/playwright",
	fullyParallel: true,
	forbidOnly: !!process.env.CI,
	retries: process.env.CI ? 1 : 0, // one retry, so a hiccup on the build machine doesn't block a deploy
	reporter: process.env.CI ? [["list"], ["github"]] : "list",
	projects: [
		{ name: "phone", use: { ...base, viewport: { width: 375, height: 812 }, isMobile: true, hasTouch: true } },
		{ name: "desktop", use: { ...base, viewport: { width: 1280, height: 800 } } },
	],
	webServer: {
		command: "node tests/serve.js",
		url: `http://127.0.0.1:${port}/`,
		env: { PORT: String(port) },
		reuseExistingServer: false,
	},
});
