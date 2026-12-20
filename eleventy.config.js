// Eleventy config for champsentertainment.com
// Templates live in src/; static assets stay at the repo root and are copied as-is.
// Build: `npm run build` → _site/   Preview: `npm start` → http://localhost:8080

export default function (eleventyConfig) {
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
