import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { execFile } from "node:child_process";
import { readFile } from "node:fs/promises";
import { createServer } from "node:http";
import { resolve } from "node:path";
import { promisify } from "node:util";
import test from "node:test";

const execute = promisify(execFile);
const publishedPaths = [
  resolve("src/api/schema/openapi.v1.json"),
  resolve("src/api/generated/schema.ts"),
];

async function checksums() {
  return Promise.all(
    publishedPaths.map(async (path) =>
      createHash("sha256").update(await readFile(path)).digest("hex"),
    ),
  );
}

async function expectGenerationFailure(openApiUrl) {
  await assert.rejects(
    execute(process.execPath, [resolve("scripts/generate-api.mjs")], {
      cwd: process.cwd(),
      env: { ...process.env, OPENAPI_URL: openApiUrl },
    }),
  );
}

test("offline generation preserves both published artifacts", async () => {
  const before = await checksums();

  await expectGenerationFailure("http://127.0.0.1:1/openapi.json");

  assert.deepEqual(await checksums(), before);
});

test("invalid OpenAPI generation preserves both published artifacts", async (t) => {
  const server = createServer((_request, response) => {
    response.writeHead(200, { "content-type": "application/json" });
    response.end(JSON.stringify({ invalid: true }));
  });
  await new Promise((resolveListen) => server.listen(0, "127.0.0.1", resolveListen));
  t.after(() => new Promise((resolveClose) => server.close(resolveClose)));
  const address = server.address();
  assert(address && typeof address !== "string");
  const before = await checksums();

  await expectGenerationFailure(`http://127.0.0.1:${address.port}/openapi.json`);

  assert.deepEqual(await checksums(), before);
});
