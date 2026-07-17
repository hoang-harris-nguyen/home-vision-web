import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import test from "node:test";

const root = process.cwd();

async function walk(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = await Promise.all(
    entries.map(async (entry) => {
      const target = path.join(directory, entry.name);
      return entry.isDirectory() ? walk(target) : [target];
    }),
  );
  return files.flat();
}

test("uses locale-specific root layouts", async () => {
  const viLayout = await readFile(
    path.join(root, "src/app/(vi)/layout.tsx"),
    "utf8",
  );
  const enLayout = await readFile(
    path.join(root, "src/app/(en)/en/layout.tsx"),
    "utf8",
  );
  assert.match(viLayout, /lang="vi"/);
  assert.match(enLayout, /lang="en"/);
  assert.doesNotMatch(viLayout + enLayout, /<head>/);
});

test("keeps feature styles out of the routing layer", async () => {
  const files = (await walk(path.join(root, "src/components"))).filter((file) =>
    /\.(ts|tsx)$/.test(file),
  );
  const violations = [];
  for (const file of files) {
    const source = await readFile(file, "utf8");
    if (source.includes('from "@/app/'))
      violations.push(path.relative(root, file));
  }
  assert.deepEqual(violations, []);
});

test("keeps Vietnamese runtime copy inside localization resources", async () => {
  const files = (await walk(path.join(root, "src"))).filter(
    (file) =>
      /\.(ts|tsx)$/.test(file) &&
      !file.includes(`${path.sep}i18n${path.sep}`) &&
      !file.includes(`${path.sep}api${path.sep}generated${path.sep}`) &&
      !file.includes(`${path.sep}api${path.sep}schema${path.sep}`) &&
      !file.includes(".test."),
  );
  const violations = [];
  for (const file of files) {
    const source = await readFile(file, "utf8");
    if (/[À-ỹĐđ]/u.test(source)) violations.push(path.relative(root, file));
  }
  assert.deepEqual(violations, []);
});

test("defines application-level recovery files", async () => {
  const appFiles = new Set(
    (await walk(path.join(root, "src/app"))).map((file) =>
      path.relative(root, file),
    ),
  );
  assert.ok(appFiles.has("src/app/global-error.tsx"));
  assert.ok(appFiles.has("src/app/not-found.tsx"));
});
