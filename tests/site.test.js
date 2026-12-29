// Checks the built site in _site/ (no browser): links and files, SEO tags,
// structured data, redirects and the sitemap. Run with `npm test`.
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { parse } from "node-html-parser";

const OUT = "_site";
const ORIGIN = JSON.parse(readFileSync("src/_data/site.json", "utf8")).url;
const TITLE_MAX = 60;
const DESCRIPTION_MAX = 160;

assert.ok(existsSync(OUT), "No _site/ folder. Run `npm run build` first.");

// Exact file names from disk: GitHub Pages is case-sensitive even though
// Windows isn't, so "Photo.JPG" vs "photo.jpg" has to count as broken.
const files = new Set(
	readdirSync(OUT, { recursive: true, withFileTypes: true })
		.filter((entry) => entry.isFile())
		.map((entry) => `${entry.parentPath}/${entry.name}`.replaceAll("\\", "/").slice(OUT.length)));

const read = (file) => readFileSync(OUT + file, "utf8");
const pages = [...files].filter((file) => file.endsWith(".html")).sort().map((file) => {
	const root = parse(read(file), { blockTextElements: { script: true, style: true, noscript: false } });
	return {
		file,
		url: ORIGIN + file.replace(/\/index\.html$/, "/"),
		root,
		ids: new Set(root.querySelectorAll("[id]").map((el) => el.id)),
		isRedirect: !!root.querySelector('meta[http-equiv="refresh"]'),
	};
});
const byFile = new Map(pages.map((page) => [page.file, page]));
const fullPages = pages.filter((page) => !page.isRedirect);
const redirects = pages.filter((page) => page.isRedirect);

const meta = (page, name) =>
	page.root.querySelector(`meta[name="${name}"], meta[property="${name}"]`)?.getAttribute("content")?.trim();
const canonical = (page) => page.root.querySelector('link[rel="canonical"]')?.getAttribute("href");
const isNoindex = (page) => /noindex/.test(meta(page, "robots") || "");

// Why `ref` (as written in `fromFile`) is broken, or null if it's fine.
// Other websites, tel: and mailto: aren't checked.
function problemWith(ref, fromFile) {
	let url;
	try {
		url = new URL(ref, ORIGIN + fromFile);
	} catch {
		return "is not a valid URL";
	}
	if (url.origin !== ORIGIN) return null;
	let file = decodeURIComponent(url.pathname);
	if (file.endsWith("/")) file += "index.html";
	if (!files.has(file)) return "doesn't exist (check spelling and upper/lower case)";
	const id = decodeURIComponent(url.hash.slice(1));
	if (id && byFile.has(file) && !byFile.get(file).ids.has(id)) return `has no element with id "${id}"`;
	return null;
}

function assertNone(problems) {
	assert.ok(problems.length === 0, "\n  " + [...new Set(problems)].join("\n  "));
}

test("the build produced the pages", () => {
	assert.ok(byFile.has("/index.html"), "homepage is missing");
	assert.ok(fullPages.length >= 10, `only ${fullPages.length} pages were built`);
});

test("every internal link, anchor, image, video, stylesheet and script exists", () => {
	const problems = [];
	for (const { file, root } of pages) {
		const refs = [];
		for (const attr of ["href", "src", "poster"]) {
			for (const el of root.querySelectorAll(`[${attr}]`)) refs.push(el.getAttribute(attr));
		}
		for (const el of root.querySelectorAll("[srcset]")) {
			refs.push(...el.getAttribute("srcset").split(",").map((part) => part.trim().split(/\s+/)[0]));
		}
		for (const el of root.querySelectorAll('[property="og:image"], [name="twitter:image"], [property="og:url"]')) {
			refs.push(el.getAttribute("content"));
		}
		for (const ref of refs) {
			const problem = ref ? problemWith(ref, file) : "is empty";
			if (problem) problems.push(`${file}: "${ref}" ${problem}`);
		}
	}
	for (const file of [...files].filter((name) => name.endsWith(".css"))) {
		for (const [, ref] of read(file).matchAll(/url\(\s*["']?([^"')]+)["']?\s*\)/g)) {
			const problem = problemWith(ref, file);
			if (problem) problems.push(`${file}: "${ref}" ${problem}`);
		}
	}
	assertNone(problems);
});

test("every page has a title, description, share image, canonical link and one h1", () => {
	const problems = [];
	const seen = new Map();
	for (const page of fullPages) {
		const add = (text) => problems.push(`${page.file}: ${text}`);
		const title = page.root.querySelector("title")?.text.trim();
		const description = meta(page, "description");

		if (!title) add("no title");
		else if (title.length > TITLE_MAX) add(`title is ${title.length} characters (max ${TITLE_MAX})`);
		if (!description) add("no description");
		else if (description.length > DESCRIPTION_MAX) add(`description is ${description.length} characters (max ${DESCRIPTION_MAX})`);

		for (const name of ["og:title", "og:description", "og:image", "og:url", "twitter:image"]) {
			if (!meta(page, name)) add(`no ${name}`);
		}
		if (!meta(page, "og:image")?.startsWith(ORIGIN + "/")) add("og:image must be a full URL on this site");

		const h1s = page.root.querySelectorAll("h1").length;
		if (h1s !== 1) add(`has ${h1s} h1 headings, expected 1`);
		for (const img of page.root.querySelectorAll("img")) {
			if (img.getAttribute("alt") === undefined) add(`image without alt text: ${img.getAttribute("src")}`);
		}

		if (isNoindex(page)) continue;
		if (canonical(page) !== page.url) add(`canonical is ${canonical(page)}, expected ${page.url}`);
		for (const [kind, value] of [["title", title], ["description", description]]) {
			if (!value) continue;
			const key = `${kind}:${value}`;
			if (seen.has(key)) add(`same ${kind} as ${seen.get(key)}`);
			else seen.set(key, page.file);
		}
	}
	assertNone(problems);
});

test("structured data is valid", () => {
	const problems = [];
	const required = {
		Article: ["headline", "author", "publisher", "datePublished", "description"],
		FAQPage: ["mainEntity"],
	};
	for (const page of fullPages) {
		const add = (text) => problems.push(`${page.file}: ${text}`);
		const blocks = page.root.querySelectorAll('script[type="application/ld+json"]');
		if (!blocks.length) add("no structured data");
		for (const block of blocks) {
			let data;
			try {
				data = JSON.parse(block.textContent);
			} catch (err) {
				add(`structured data isn't valid JSON (${err.message})`);
				continue;
			}
			if (!/^https?:\/\/schema\.org\/?$/.test(data["@context"])) add("structured data has no schema.org @context");
			if (!data["@type"]) add("structured data has no @type");
			for (const field of required[data["@type"]] || []) {
				if (!data[field]) add(`${data["@type"]} data has no ${field}`);
			}
			if (data["@type"] === "Article" && Number.isNaN(Date.parse(data.datePublished))) add("Article datePublished isn't a date");
			if (data["@type"] === "FAQPage") {
				if (!data.mainEntity?.length) add("FAQPage data has no questions");
				for (const q of data.mainEntity || []) {
					if (!q.name?.trim() || !q.acceptedAnswer?.text?.trim()) add(`FAQ entry without a question or answer: "${q.name}"`);
				}
			}
		}
	}
	const faqTypes = byFile.get("/faq.html")?.root.querySelectorAll('script[type="application/ld+json"]').map((el) => el.textContent).join() || "";
	if (!faqTypes.includes('"FAQPage"')) problems.push("/faq.html: no FAQPage structured data");
	assertNone(problems);
});

test("old-URL redirects point at real pages", () => {
	const problems = [];
	for (const page of redirects) {
		const target = page.root.querySelector('meta[http-equiv="refresh"]').getAttribute("content").match(/url=(.+)$/i)?.[1];
		const problem = target ? problemWith(target, page.file) : "has no url=";
		if (problem) problems.push(`${page.file}: redirect target "${target}" ${problem}`);
		if (!isNoindex(page)) problems.push(`${page.file}: redirect page should be noindex`);
		const full = new URL(target || "", page.url).href;
		if (![full, full.split("#")[0]].includes(canonical(page))) problems.push(`${page.file}: canonical should be the full URL of the redirect target`); // may be another site (champsdj.com)
	}
	assertNone(problems);
});

test("the sitemap and blog feed list real, indexable pages", () => {
	const problems = [];
	const urls = [...read("/sitemap.xml").matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
	for (const url of urls) {
		const page = pages.find((candidate) => candidate.url === url);
		if (!page) problems.push(`sitemap.xml: ${url} doesn't exist`);
		else if (page.isRedirect || isNoindex(page)) problems.push(`sitemap.xml: ${url} is noindex or a redirect`);
	}
	for (const page of fullPages) {
		if (!isNoindex(page) && !urls.includes(page.url)) problems.push(`${page.file}: missing from the sitemap`);
	}
	const links = [...read("/blog/feed.xml").matchAll(/<link[^>]*href="([^"]+)"/g)].map((match) => match[1]);
	if (!links.length) problems.push("feed.xml: no links");
	for (const link of links) {
		const problem = problemWith(link, "/blog/feed.xml");
		if (problem) problems.push(`feed.xml: ${link} ${problem}`);
	}
	assertNone(problems);
});
