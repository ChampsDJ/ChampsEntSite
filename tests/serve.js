// Tiny static server for the browser tests: serves _site/ like GitHub Pages does.
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import path from "node:path";

const root = path.resolve("_site");
const port = Number(process.env.PORT || 8099);
const types = {
	".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript", ".xml": "application/xml",
	".webp": "image/webp", ".png": "image/png", ".jpg": "image/jpeg", ".svg": "image/svg+xml",
	".mp4": "video/mp4", ".pdf": "application/pdf",
};

createServer(async (req, res) => {
	try {
		let pathname = decodeURIComponent(new URL(req.url, "http://localhost").pathname);
		if (pathname.endsWith("/")) pathname += "index.html";
		const file = path.join(root, pathname);
		if (!file.startsWith(root + path.sep)) throw new Error("outside _site");
		const body = await readFile(file);
		res.writeHead(200, { "Content-Type": types[path.extname(file).toLowerCase()] || "application/octet-stream" }).end(body);
	} catch {
		res.writeHead(404, { "Content-Type": types[".html"] }).end(await readFile(path.join(root, "404.html")).catch(() => "Not found"));
	}
}).listen(port, "127.0.0.1");
