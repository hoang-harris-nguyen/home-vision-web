import { mkdir, rename, rm, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { pathToFileURL } from "node:url";

export const openApiUrl = process.env.OPENAPI_URL ?? "http://localhost:4000/openapi.json";
export const outputPath = resolve("src/api/schema/openapi.v1.json");

export function assertOpenApiDocument(value) {
  if (
    !value ||
    typeof value !== "object" ||
    typeof value.openapi !== "string" ||
    !value.paths ||
    typeof value.paths !== "object" ||
    !value.components ||
    typeof value.components !== "object"
  ) {
    throw new Error(`Response from ${openApiUrl} is not a valid OpenAPI document.`);
  }
}

export async function fetchOpenApiDocument() {
  const response = await fetch(openApiUrl, {
    headers: { accept: "application/json" },
  });
  if (!response.ok) {
    throw new Error(`Swagger returned HTTP ${response.status} ${response.statusText}.`);
  }

  const document = await response.json();
  assertOpenApiDocument(document);
  return document;
}

export async function writeOpenApiDocument(document, destination = outputPath) {
  const temporaryPath = `${destination}.tmp`;
  await mkdir(dirname(destination), { recursive: true });
  try {
    await writeFile(temporaryPath, `${JSON.stringify(document, null, 2)}\n`, "utf8");
    await rename(temporaryPath, destination);
  } finally {
    await rm(temporaryPath, { force: true });
  }
}

async function main() {
  try {
    const document = await fetchOpenApiDocument();
    await writeOpenApiDocument(document);
    console.log(`Fetched OpenAPI contract: ${openApiUrl} -> ${outputPath}`);
  } catch (error) {
    console.error(`Unable to fetch OpenAPI contract from ${openApiUrl}.`);
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  await main();
}
