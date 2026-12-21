// Eleventy config for champsentertainment.com
// Templates live in src/; static assets stay at the repo root and are copied as-is.
// Build: `npm run build` → _site/   Preview: `npm start` → http://localhost:8080

import { existsSync, readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { createRequire } from "node:module";
import path from "node:path";
import { imageSize } from "image-size";
import rssPlugin from "@11ty/eleventy-plugin-rss";

const require = createRequire(import.meta.url);
const faDir = require.resolve("@fortawesome/fontawesome-free/package.json").replace(/package\.json$/, "svgs/");
const iconCache = new Map();

export default function (eleventyConfig) {
	// Filters for the blog feed (src/blog/feed.njk): absoluteUrl, dateToRfc3339, htmlToAbsoluteUrls...
	eleventyConfig.addPlugin(rssPlugin);

	// Static assets, copied untouched
	for (const dir of ["css", "js", "Images", "videos", "files"]) {
		eleventyConfig.addPassthroughCopy({ [dir]: dir });
	}
	// CNAME, robots.txt and the old-URL redirect stubs
	eleventyConfig.addPassthroughCopy({ "src/static": "/" });
	eleventyConfig.ignores.add("src/static/**"); // copied as-is above, never rendered as templates

	// Dates: front-matter dates are midnight UTC, so always format in UTC
	eleventyConfig.addFilter("readableDate", (d) =>
		new Date(d).toLocaleDateString("en-US", { timeZone: "UTC", month: "long", day: "numeric", year: "numeric" }));
	eleventyConfig.addFilter("isoDate", (d) => new Date(d).toISOString().slice(0, 10));
	eleventyConfig.addFilter("year", () => String(new Date().getFullYear()));
	eleventyConfig.addFilter("merge", (a, b) => ({ ...a, ...b }));

	// {% icon "star" %} / {% icon "instagram", "brands" %} / {% icon "star", "solid", "extra-class" %}
	// Inlines one Font Awesome Free SVG (CC BY 4.0, license comment kept in
	// the SVG) so pages don't load the whole Font Awesome stylesheet and font.
	// Icon names are Font Awesome 6 names without the "fa-" prefix.
	eleventyConfig.addShortcode("icon", (name, set = "solid", cls = "") => {
		const key = `${set}/${name}`;
		if (!iconCache.has(key)) {
			const svg = readFileSync(`${faDir}${key}.svg`, "utf8").trim(); // throws (fails the build) on a typo
			iconCache.set(key, svg);
		}
		return iconCache.get(key).replace("<svg ", `<svg class="icon${cls ? " " + cls : ""}" aria-hidden="true" focusable="false" `);
	});

	// {% youtube "VIDEO_ID", "Descriptive title" %}: a thumbnail that loads the
	// real YouTube player only when clicked (see js/site.js), so pages with
	// several videos don't download several players up front.
	eleventyConfig.addShortcode("youtube", (id, title) => {
		const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
		return `<div class="youtube-container"><button type="button" class="yt-facade" data-yt="${esc(id)}" data-title="${esc(title)}" aria-label="Play video: ${esc(title)}"><img src="https://i.ytimg.com/vi/${esc(id)}/hqdefault.jpg" alt="" loading="lazy" width="480" height="360"><span class="yt-play" aria-hidden="true"></span></button></div>`;
	});

	// Give every local <img> its real width/height (read from the file) so the
	// browser reserves the space and the page doesn't jump while images load.
	// CSS still controls the displayed size (height: auto keeps the ratio).
	const sizeCache = new Map();
	eleventyConfig.addTransform("img-dimensions", function (html) {
		if (!this.page.outputPath || !this.page.outputPath.endsWith(".html")) return html;
		const pageDir = path.posix.dirname(this.page.url.endsWith("/") ? this.page.url + "index.html" : this.page.url);
		return html.replace(/<img\b[^>]*>/g, (tag) => {
			if (/\swidth=/.test(tag)) return tag;
			const src = (tag.match(/\ssrc="([^"]+)"/) || [])[1];
			if (!src || /^(https?:)?\/\//.test(src) || src.startsWith("data:")) return tag;
			const urlPath = path.posix.resolve(pageDir, src.split(/[?#]/)[0]);
			if (!sizeCache.has(urlPath)) {
				try {
					sizeCache.set(urlPath, imageSize(readFileSync("." + decodeURI(urlPath))));
				} catch {
					sizeCache.set(urlPath, null);
				}
			}
			const dim = sizeCache.get(urlPath);
			return dim ? tag.replace(/^<img\b/, `<img width="${dim.width}" height="${dim.height}"`) : tag;
		});
	});

	// Hero photos: "/Images/web/name.webp" -> "/Images/web/name-phone.webp" if
	// that square center crop exists, else "". Used for the phone <source>.
	eleventyConfig.addFilter("phoneHero", (src) => {
		const phone = String(src || "").replace(/\.webp$/, "-phone.webp");
		return phone !== src && existsSync("." + phone) ? phone : "";
	});

	// Sitemap <lastmod>, worked out at build time so it never goes stale: the
	// newest of (a) the last git commit that touched the page's file or any
	// file listed in its `sitemap.tracks` (shared data it is built from), and
	// (b) for the blog index (`sitemap.latestPost`), every post. A file with
	// uncommitted edits counts as changed today. The deploy workflow checks out
	// full history (fetch-depth: 0) so git can see every commit.
	const today = new Date().toISOString().slice(0, 10);
	const fileDates = new Map();
	const fileDate = (file) => {
		const f = file.replace(/^\.\//, "");
		if (!fileDates.has(f)) {
			let date = "";
			try {
				const dirty = execFileSync("git", ["status", "--porcelain", "--", f], { encoding: "utf8" }).trim();
				date = dirty ? today : execFileSync("git", ["log", "-1", "--format=%cs", "--", f], { encoding: "utf8" }).trim();
			} catch {
				// git missing: fall through to the page date
			}
			fileDates.set(f, date);
		}
		return fileDates.get(f);
	};
	eleventyConfig.addFilter("lastmod", (p, posts = []) => {
		const files = [p.inputPath, ...(p.data.sitemap.tracks || [])];
		if (p.data.sitemap.latestPost) files.push(...posts.map((post) => post.inputPath));
		const dates = files.map(fileDate).filter(Boolean);
		return dates.length ? dates.sort().at(-1) : p.date.toISOString().slice(0, 10);
	});

	// Blog posts, newest first
	eleventyConfig.addCollection("posts", (api) =>
		api.getFilteredByGlob("src/blog/*.html").filter((p) => !p.data.draft).sort((a, b) => b.date - a.date));

	// Pages that belong in sitemap.xml (anything with a `sitemap` block in its front matter)
	eleventyConfig.addCollection("sitemapPages", (api) =>
		api.getAll().filter((p) => p.data.sitemap && !p.data.draft)
			.sort((a, b) => (a.data.sitemap.order ?? 99) - (b.data.sitemap.order ?? 99)));

	return {
		dir: { input: "src", includes: "_includes", data: "_data", output: "_site" },
		htmlTemplateEngine: "njk",
		markdownTemplateEngine: "njk",
		templateFormats: ["html", "njk", "md"],
	};
}
