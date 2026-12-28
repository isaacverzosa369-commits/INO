/* global __dirname */
const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const root = path.resolve(__dirname, "../" + (process.env.INO_DIST || "dist"));
const types = {
  ".html": "text/html",
  ".js": "text/javascript",
  ".css": "text/css",
  ".ttf": "font/ttf",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".mp4": "video/mp4",
  ".vtt": "text/vtt",
  ".ico": "image/x-icon",
  ".svg": "image/svg+xml",
  ".webmanifest": "application/manifest+json",
};
const securityHeaders = require("../vercel.json").headers;
http
  .createServer((req, res) => {
    for (const rule of securityHeaders) {
      if (rule.source === "/(.*)" || req.url.split("?")[0] === rule.source)
        for (const { key, value } of rule.headers) res.setHeader(key, value);
    }
    let file;
    try {
      file = path.resolve(
        root,
        "." + decodeURIComponent(req.url.split("?")[0]),
      );
    } catch {
      res.writeHead(400);
      return res.end("Invalid URL");
    }
    if (!file.startsWith(root + path.sep) && file !== root) {
      res.writeHead(403);
      return res.end();
    }
    if (!fs.existsSync(file) || fs.statSync(file).isDirectory())
      file = path.join(root, "index.html");
    res.setHeader(
      "Content-Type",
      types[path.extname(file)] || "application/octet-stream",
    );
    let range;
    if (path.extname(file) === ".mp4") {
      // Support seeking and iOS media probes in the local production preview.
      const size = fs.statSync(file).size;
      res.setHeader("Accept-Ranges", "bytes");
      const match = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range || "");
      if (match && (match[1] || match[2])) {
        const start = match[1]
          ? Number(match[1])
          : Math.max(0, size - Number(match[2]));
        const end =
          match[1] && match[2]
            ? Math.min(Number(match[2]), size - 1)
            : size - 1;
        if (start > end) {
          res.writeHead(416, { "Content-Range": `bytes */${size}` });
          return res.end();
        }
        range = { start, end };
        res.statusCode = 206;
        res.setHeader("Content-Range", `bytes ${start}-${end}/${size}`);
      }
      res.setHeader(
        "Content-Length",
        range ? range.end - range.start + 1 : size,
      );
    }
    fs.createReadStream(file, range)
      .on("error", () => {
        if (!res.headersSent) res.writeHead(500);
        res.end();
      })
      .pipe(res);
  })
  .listen(Number(process.env.PORT || 4173), "127.0.0.1", () =>
    console.log("INO: http://localhost:4173"),
  );
