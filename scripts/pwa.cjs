const fs = require("node:fs");
const path = require("node:path");
const root = path.resolve(__dirname, "../dist");
fs.writeFileSync(
  path.join(root, "sw.js"),
  `self.addEventListener('install',()=>self.skipWaiting());self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('ino-')).map(k=>caches.delete(k)))).then(()=>self.registration.unregister()).then(()=>self.clients.matchAll()).then(clients=>clients.forEach(client=>client.navigate(client.url)))));`,
);
fs.copyFileSync(
  path.join(root, "../assets/ino-apple-touch-icon.png"),
  path.join(root, "apple-touch-icon.png"),
);
const favicon = fs.readFileSync(path.join(root, "../assets/ino-favicon.png"));
const faviconHash = require("node:crypto")
  .createHash("sha256")
  .update(favicon)
  .digest("hex")
  .slice(0, 12);
const faviconName = "ino-favicon-" + faviconHash + ".png";
fs.writeFileSync(path.join(root, faviconName), favicon);
let html = fs.readFileSync(path.join(root, "index.html"), "utf8");
html = html
  .replace(/<link\b(?=[^>]*\brel=["'](?:shortcut )?icon["'])[^>]*>/gi, "")
  .replace(
    "</head>",
    '<link rel="icon" type="image/png" sizes="256x256" href="/' +
      faviconName +
      '"></head>',
  )
  .replace(
    /<title>.*?<\/title>/,
    "<title>INO — Internship Notebook &amp; Organizer</title>",
  )
  .replace(
    "</head>",
    '<link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png"><meta name="theme-color" content="#ffffff"><meta name="page-type" content="software"><meta name="site-kind" content="software"><meta name="description" content="Your internship, all together. Track attendance, journal your progress, and manage expenses with INO for Android, iOS, and web."></head>',
  );
fs.writeFileSync(path.join(root, "index.html"), html);
console.log("Website metadata generated; legacy offline app retired.");
