// MapLibre's module-relative worker URL cannot survive Metro's chunk relocation.
// Host the matching installed worker on our own origin for dev and exports.
const fs = require("node:fs");
const path = require("node:path");
const root = path.resolve(__dirname, "..");
const destination = path.join(root, "public", "maplibre-worker.js");
fs.mkdirSync(path.dirname(destination), { recursive: true });
fs.copyFileSync(
  require.resolve("maplibre-gl/dist/maplibre-gl-worker.mjs"),
  destination,
);
console.log("MapLibre worker prepared.");
