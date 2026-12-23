const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const root = path.resolve(
  __dirname,
  "../" + (process.env.INO_DIST || "dist"),
);
const types = {
  ".html": "text/html",
  ".js": "text/javascript",
  ".css": "text/css",
  ".ttf": "font/ttf",
  ".png": "image/png",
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
    fs.createReadStream(file)
      .on("error", () => {
        if (!res.headersSent) res.writeHead(500);
        res.end();
      })
      .pipe(res);
  })
  .listen(Number(process.env.PORT || 4173), "127.0.0.1", () =>
    console.log("INO: http://localhost:4173"),
  );
