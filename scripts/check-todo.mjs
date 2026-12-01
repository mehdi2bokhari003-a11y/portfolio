/**
 * Lists the information still missing before `npm run build` (the "prebuild" script):
 * - any `TODO` left in data/
 * - the CV file referenced on the site (public/cv/Mehdi-Bokhari-CV.pdf)
 *
 * By default it only WARNS (the build goes on: the site hides TODO values).
 * STRICT_TODO=1 makes it fail the build instead. SKIP_TODO_CHECK=1 skips it.
 */
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

if (process.env.SKIP_TODO_CHECK) {
  console.warn("⚠ check-todo skipped (SKIP_TODO_CHECK is set)");
  process.exit(0);
}

const problems = [];

function walk(dir) {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) walk(path);
    else if (/\.(ts|tsx|json|md)$/.test(name)) {
      readFileSync(path, "utf8")
        .split("\n")
        .forEach((line, i) => {
          // Ignore imports and comment-only lines: they mention TODO without being a missing value
          if (/^\s*(import\b|\*|\/\/|\/\*)/.test(line)) return;
          if (/\bTODO\b/.test(line)) problems.push(`${path}:${i + 1}  ${line.trim()}`);
        });
    }
  }
}
walk("data");

const cv = join("public", "cv", "Mehdi-Bokhari-CV.pdf");
if (!existsSync(cv)) problems.push(`${cv}  (file missing: add your CV PDF)`);

const strict = process.env.STRICT_TODO === "1";
if (problems.length) {
  const log = strict ? console.error : console.warn;
  log(`\n${strict ? "✖" : "⚠"} ${problems.length} item(s) still to complete:\n`);
  for (const p of problems) log("  • " + p);
  if (strict) {
    console.error("\nSTRICT_TODO=1: build stopped. Fill them in, or unset STRICT_TODO.\n");
    process.exit(1);
  }
  console.warn("\nBuilding anyway (set STRICT_TODO=1 to make this an error).\n");
} else {
  console.log("✓ check-todo: nothing left to complete");
}
