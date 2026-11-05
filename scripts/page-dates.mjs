#!/usr/bin/env node
// Writes src/data/page-dates.json: the first and latest git commit date of each page's
// content file, used for datePublished / dateModified in the page structured data.
// Run it after committing content changes (npm run dates). It is a committed file because
// hosts often build from a shallow clone, where git history is not available.

import { execFileSync } from "child_process";
import { readdirSync, writeFileSync } from "fs";
import { join, resolve } from "path";

const ROOT = resolve(process.cwd());
const DIRS = ["src/data/pages", "src/data/locations"];
// content file name -> route slug, where they differ
const SLUG_ALIAS = { "billboard-locations": "locations" };

const out = {};
for (const dir of DIRS) {
  for (const file of readdirSync(join(ROOT, dir)).filter((f) => f.endsWith(".json"))) {
    const name = file.replace(/\.json$/, "");
    const log = execFileSync("git", ["log", "--follow", "--format=%aI", "--", `${dir}/${file}`], { cwd: ROOT, encoding: "utf8" })
      .split("\n")
      .filter(Boolean);
    if (!log.length) continue; // not committed yet: no date rather than a made-up one
    out[SLUG_ALIAS[name] ?? name] = { published: log[log.length - 1], modified: log[0] };
  }
}

writeFileSync(join(ROOT, "src/data/page-dates.json"), JSON.stringify(out, null, 2) + "\n");
console.log(`wrote ${Object.keys(out).length} page dates`);
