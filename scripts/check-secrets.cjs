const fs = require("node:fs");
const path = require("node:path");
const { execFileSync, spawnSync } = require("node:child_process");
const root = path.resolve(__dirname, "..");
const failures = new Set();
const credentialPatterns = [
  /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/,
  /sb_secret_[A-Za-z0-9_-]{16,}/,
  /gh[pousr]_[A-Za-z0-9]{30,}/,
  /github_pat_[A-Za-z0-9_]{30,}/,
  /GOCSPX-[A-Za-z0-9_-]{16,}/,
  /postgres(?:ql)?:\/\/[^\s:]+:[^\s@]+@/,
];
function inspect(text, label) {
  if (credentialPatterns.some((pattern) => pattern.test(text)))
    failures.add(label);
  for (const token of text.matchAll(
    /eyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+/g,
  )) {
    try {
      if (
        JSON.parse(Buffer.from(token[0].split(".")[1], "base64url").toString())
          .role === "service_role"
      )
        failures.add(label);
    } catch {}
  }
}
const gitProbe = spawnSync("git", ["rev-parse", "--show-toplevel"], {
  cwd: root,
  encoding: "utf8",
  stdio: ["ignore", "pipe", "pipe"],
});
const hasGit = fs.existsSync(path.join(root, ".git")) && gitProbe.status === 0;
const objects = (
  hasGit
    ? execFileSync("git", ["rev-list", "--objects", "--all"], {
        cwd: root,
        encoding: "utf8",
      })
    : ""
)
  .split(/\r?\n/)
  .map((line) => {
    const space = line.indexOf(" ");
    return { oid: line.slice(0, space), name: line.slice(space + 1) };
  })
  .filter(
    (item) =>
      /\.(?:[cm]?js|jsx|tsx?|json|md|ya?ml|txt|html|css)$/.test(item.name) ||
      /(^|\/)\.env/.test(item.name),
  );
if (objects.length) {
  const contents = execFileSync("git", ["cat-file", "--batch"], {
    cwd: root,
    input: objects.map((item) => item.oid).join("\n") + "\n",
    maxBuffer: 128 * 1024 * 1024,
  });
  let offset = 0;
  for (const item of objects) {
    const end = contents.indexOf(10, offset);
    const header = contents.subarray(offset, end).toString().split(" ");
    const size = Number(header[2]);
    if (!Number.isFinite(size)) throw Error("Could not inspect Git object");
    offset = end + 1;
    if (header[1] === "blob")
      inspect(
        contents.subarray(offset, offset + size).toString("utf8"),
        "Git history: " + item.name,
      );
    offset += size + 1;
  }
}
function sourceFiles(dir = root) {
  const excluded = new Set([
    "node_modules",
    ".git",
    ".expo",
    ".vercel",
    ".claude",
    ".taste-skill",
    "artifacts",
    "test-results",
    "playwright-report",
    "dist",
    "dist-cloud",
    "dist-native",
    "dist-native-preview",
  ]);
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    if (excluded.has(entry.name) || entry.isSymbolicLink()) return [];
    const full = path.join(dir, entry.name);
    return entry.isDirectory()
      ? sourceFiles(full)
      : [path.relative(root, full).replaceAll(path.sep, "/")];
  });
}
const files = hasGit
  ? execFileSync("git", ["ls-files", "-co", "--exclude-standard", "-z"], {
      cwd: root,
      encoding: "utf8",
    })
      .split("\0")
      .filter(Boolean)
  : sourceFiles();
for (const file of new Set(files)) {
  if (
    /(^|\/)\.env(?:$|\.(?!example$))|(^|\/)(?:credentials\.json|[^/]+\.(?:p12|p8|jks|mobileprovision))$/.test(
      file,
    )
  )
    failures.add("Private file included in publication: " + file);
  const full = path.join(root, file);
  if (
    fs.existsSync(full) &&
    fs.statSync(full).isFile() &&
    /\.(?:[cm]?js|jsx|tsx?|json|md|ya?ml|txt|html|css)$/.test(file)
  )
    inspect(fs.readFileSync(full, "utf8"), "Source: " + file);
}
function walk(dir) {
  if (!fs.existsSync(dir)) return;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full);
    else if (/\.(?:js|json|html|css|map)$/.test(entry.name))
      inspect(
        fs.readFileSync(full, "utf8"),
        "Build: " + path.relative(root, full),
      );
  }
}
if (process.argv.includes("--dist")) walk(path.join(root, "dist"));
if (failures.size) {
  console.error(
    "Potential credentials detected; release stopped. Values are not printed.",
  );
  for (const file of failures) console.error(file);
  process.exit(1);
}
console.log(
  "Credential scan passed for source" +
    (hasGit
      ? ", Git history"
      : " (Git history unavailable in this build archive)") +
    (process.argv.includes("--dist") ? ", and exported website." : "."),
);
