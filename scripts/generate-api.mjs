import { execFile } from "node:child_process";
import { mkdir, rename, rm, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { promisify } from "node:util";
import {
  fetchOpenApiDocument,
  openApiUrl,
  outputPath as schemaPath,
} from "./fetch-openapi.mjs";

const execute = promisify(execFile);
const generatedPath = resolve("src/api/generated/schema.ts");
const temporarySchemaPath = `${schemaPath}.generate.tmp`;
const temporaryGeneratedPath = `${generatedPath}.generate.tmp`;
const openApiTypescriptCli = resolve("node_modules/openapi-typescript/bin/cli.js");

try {
  const document = await fetchOpenApiDocument();
  await mkdir(dirname(schemaPath), { recursive: true });
  await mkdir(dirname(generatedPath), { recursive: true });
  await writeFile(
    temporarySchemaPath,
    `${JSON.stringify(document, null, 2)}\n`,
    "utf8",
  );

  const { stdout, stderr } = await execute(
    process.execPath,
    [openApiTypescriptCli, temporarySchemaPath, "--output", temporaryGeneratedPath],
    { encoding: "utf8" },
  );
  if (stdout) process.stdout.write(stdout);
  if (stderr) process.stderr.write(stderr);

  await rename(temporaryGeneratedPath, generatedPath);
  await rename(temporarySchemaPath, schemaPath);
  console.log(`Synced API contract and generated types from ${openApiUrl}`);
} catch (error) {
  console.error(`Unable to generate API types from ${openApiUrl}.`);
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
} finally {
  await Promise.all([
    rm(temporarySchemaPath, { force: true }),
    rm(temporaryGeneratedPath, { force: true }),
  ]);
}
