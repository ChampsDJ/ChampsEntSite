// The contact form, with Web3Forms faked: nothing is ever really sent.
import { test, expect, FORM_API } from "./fixtures.js";

const nextYear = new Date().getFullYear() + 1;

// Answers the form's requests with `reply` and records what was sent.
async function fakeFormService(page, reply) {
	const sent = [];
	await page.route(FORM_API, async (route) => {
		sent.push(route.request().postData() || "");
		await reply(route);
	});
	return sent;
}

async function fillIn(page, changes = {}) {
	await page.goto("/contact.html");
	await page.locator("#event-type").selectOption("Wedding/Reception");
	await page.locator("#contact-reason").selectOption("Book DJ Services");
	await page.locator("#name").fill("Test Person");
	await page.locator("#email").fill("test@example.com");
	await page.locator("#date").fill(changes.date || `${nextYear}-06-12`);
	await page.locator("#venue").fill("Test Hall, Pittsburgh");
	await page.locator("#message").fill(changes.message || "Reception only.");
}

const submit = (page) => page.locator("#submit-button").click();
const succeed = (route) => route.fulfill({ json: { success: true } });

test("a successful message goes to the thank-you page", async ({ page }) => {
	const sent = await fakeFormService(page, succeed);
	await fillIn(page);
	await submit(page);
	await expect(page).toHaveURL(/thankyou\.html$/);
	expect(sent).toHaveLength(1);
	expect(sent[0]).toContain('name="access_key"');
	expect(sent[0]).toContain("test@example.com");
	expect(sent[0]).toContain(`Wedding inquiry – Test Person – Jun 12, ${nextYear}`);
});

const failures = {
	"the service rejects it": (route) => route.fulfill({ status: 400, json: { success: false, message: "No" } }),
	"the service replies OK but not success": (route) => route.fulfill({ json: { success: false } }),
	"the connection drops": (route) => route.abort(),
};
for (const [name, reply] of Object.entries(failures)) {
	test(`an error with other ways to reach us shows when ${name}`, async ({ page }) => {
		await fakeFormService(page, reply);
		await fillIn(page);
		await submit(page);
		const status = page.locator("#form-status");
		await expect(status).toContainText("didn't go through");
		await expect(status.locator('a[href^="tel:"]')).toBeVisible();
		await expect(status.locator('a[href^="mailto:"]')).toBeVisible();
		await expect(page.locator("#submit-button")).toBeEnabled();
		await expect(page.locator("#name")).toHaveValue("Test Person"); // nothing they typed is lost
		await expect(page).toHaveURL(/contact\.html$/);
	});
}

test("web links in the message are refused", async ({ page }) => {
	const sent = await fakeFormService(page, succeed);
	await fillIn(page, { message: "See https://spam.example" });
	await submit(page);
	await expect(page.locator("#form-status")).toContainText("remove any web links");
	expect(sent).toHaveLength(0);
});

test("past event dates are refused", async ({ page }) => {
	const sent = await fakeFormService(page, succeed);
	await fillIn(page, { date: "2020-01-01" });
	await submit(page); // the browser's own date check stops it
	expect(await page.locator("#date").evaluate((el) => el.validity.rangeUnderflow)).toBe(true);
	await page.locator("#contact-form").evaluate((form) => { form.noValidate = true; });
	await submit(page); // and so does the script, for browsers that don't check
	await expect(page.locator("#form-status")).toContainText("already passed");
	expect(sent).toHaveLength(0);
});

test("required fields can't be skipped", async ({ page }) => {
	const sent = await fakeFormService(page, succeed);
	await page.goto("/contact.html");
	await submit(page);
	for (const id of ["event-type", "contact-reason", "name", "email", "date", "venue"]) {
		expect(await page.locator(`#${id}`).evaluate((el) => el.validity.valueMissing), id).toBe(true);
	}
	expect(sent).toHaveLength(0);
});
