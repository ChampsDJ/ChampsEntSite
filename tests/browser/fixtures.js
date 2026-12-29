// Shared setup: every test gets a page that can't reach the internet.
// Fonts, YouTube thumbnails etc. get an empty reply, so results don't depend
// on other sites, and the contact form can never send a real email.
import { test as base, expect } from "@playwright/test";

export const FORM_API = "https://api.web3forms.com/submit";

export const test = base.extend({
	page: async ({ page, baseURL }, use) => {
		await page.route((url) => url.origin !== baseURL, (route) => route.fulfill({ status: 200, body: "" }));
		await use(page);
	},
});
export { expect };
