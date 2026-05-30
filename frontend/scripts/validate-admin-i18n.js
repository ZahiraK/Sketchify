import fs from "fs";
import path from "path";

function flatten(obj, prefix = "") {
  const out = {};
  for (const [k, v] of Object.entries(obj)) {
    const key = prefix ? `${prefix}.${k}` : k;
    if (v && typeof v === "object" && !Array.isArray(v)) Object.assign(out, flatten(v, key));
    else out[key] = v;
  }
  return out;
}

const admin = flatten(JSON.parse(fs.readFileSync("src/locales/admin/en.json", "utf8")));
const files = [];

function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fp = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(fp);
    else if (/\.jsx?$/.test(entry.name)) files.push(fp);
  }
}

walk("src/pages/admin");
walk("src/components/admin");
files.push("src/pages/AdminDashboard.jsx");

const keys = new Set();
const re = /ta\(["'`]([^"'`]+)["'`]/g;

for (const file of files) {
  const txt = fs.readFileSync(file, "utf8");
  let m;
  while ((m = re.exec(txt))) keys.add(m[1]);
}

const missing = [...keys].filter((k) => !(k in admin));
console.log(`keys used: ${keys.size}, missing: ${missing.length}`);
if (missing.length) {
  console.log(missing.join("\n"));
  process.exit(1);
}
