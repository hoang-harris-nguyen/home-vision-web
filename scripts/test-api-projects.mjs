import { randomBytes } from "node:crypto";
import { spawn } from "node:child_process";
import { createServer } from "node:net";
import { resolve } from "node:path";
import pg from "pg";
import { assertChildrenExited } from "./project-api-runner-lifecycle.mjs";
import {
  buildAnalysisWorkerEnvironment,
  readPhase5aAiSmokeConfig,
} from "./phase5a-ai-smoke.mjs";

const { Client } = pg;
const aiSmoke = readPhase5aAiSmokeConfig(process.argv.slice(2), process.env);
const safeEnvironment = buildAnalysisWorkerEnvironment(process.env, {
  enabled: false,
});
const apiDirectory = resolve(
  process.env.HOME_VISION_API_DIR ?? "../home-vision-api",
);
const frontendPort = 3100;
const frontendOrigin = `http://localhost:${frontendPort}`;
const adminUrl = process.env.TEST_DATABASE_ADMIN_URL ??
  "postgresql://postgres@localhost:5432/postgres";
const actionTokenKey = Buffer.alloc(32, 0x31).toString("base64url");
const csrfKey = Buffer.alloc(32, 0x32).toString("base64url");
const modes = [
  { name: "anonymous", port: 4111 },
  { name: "two-session", port: 4112 },
];
const children = [];
const databases = [];
let integrationChild;
let browserIntegrationChild;
let workerRecord;
let frontendRecord;
let cleaningUp = false;

function validateAdminUrl(rawUrl) {
  const url = new URL(rawUrl);
  const hostname = url.hostname.toLowerCase().replace(/^\[|\]$/g, "");
  const local = ["localhost", "127.0.0.1", "::1"].includes(hostname);
  if (url.protocol !== "postgresql:" || !local || url.pathname !== "/postgres") {
    throw new Error(
      "TEST_DATABASE_ADMIN_URL must target the local PostgreSQL postgres database.",
    );
  }
  return url;
}

async function createDatabase(mode) {
  const validatedAdminUrl = validateAdminUrl(adminUrl);
  const databaseName = `home_vision_web_projects_${process.pid}_${mode.name.replace("-", "_")}_${randomBytes(4).toString("hex")}`;
  const adminClient = new Client({
    connectionString: validatedAdminUrl.toString(),
    application_name: "home-vision-web-project-tests",
    connectionTimeoutMillis: 5_000,
  });
  await adminClient.connect();
  try {
    await adminClient.query(`create database "${databaseName}"`);
  } catch (error) {
    await adminClient.end().catch(() => undefined);
    throw error;
  }
  const connectionUrl = new URL(validatedAdminUrl);
  connectionUrl.pathname = `/${databaseName}`;
  const database = {
    adminClient,
    connectionUrl: connectionUrl.toString(),
    databaseName,
    dropped: false,
  };
  databases.push(database);
  return database;
}

function runCommand(command, args, options, timeoutMs = 30_000) {
  return new Promise((resolveRun, reject) => {
    const child = spawn(command, args, {
      ...options,
      stdio: options.stdio ?? ["ignore", "pipe", "pipe"],
    });
    const output = [];
    for (const stream of [child.stdout, child.stderr]) {
      stream?.on("data", (chunk) => output.push(chunk.toString()));
    }
    const timeout = setTimeout(() => {
      child.kill("SIGKILL");
      reject(new Error(`${command} ${args.join(" ")} exceeded ${timeoutMs}ms.`));
    }, timeoutMs);
    child.once("error", (error) => {
      clearTimeout(timeout);
      reject(error);
    });
    child.once("exit", (code, signal) => {
      clearTimeout(timeout);
      if (code === 0) resolveRun();
      else {
        reject(
          new Error(
            `${command} ${args.join(" ")} exited with ${code ?? signal}.\n${output.join("")}`,
          ),
        );
      }
    });
  });
}

function assertPortAvailable(port) {
  return new Promise((resolveAvailable, reject) => {
    const server = createServer();
    server.once("error", () => reject(new Error(`Port ${port} is already in use.`)));
    server.listen(port, "127.0.0.1", () => {
      server.close((error) => (error ? reject(error) : resolveAvailable()));
    });
  });
}

async function migrateDatabase(database) {
  await runCommand("npm", ["run", "db:migrate"], {
    cwd: apiDirectory,
    env: {
      ...safeEnvironment,
      NODE_ENV: "test",
      DATABASE_URL: database.connectionUrl,
    },
  });
}

function startApi(mode, database) {
  const apiEnvironment = buildAnalysisWorkerEnvironment(
    safeEnvironment,
    mode.name === "two-session" ? aiSmoke : { enabled: false },
  );
  const child = spawn("npm", ["run", "start:prod"], {
    cwd: apiDirectory,
    detached: process.platform !== "win32",
    env: {
      ...apiEnvironment,
      NODE_ENV: "test",
      APP_PORT: String(mode.port),
      BACKEND_DOMAIN: `http://localhost:${mode.port}`,
      FRONTEND_DOMAIN: frontendOrigin,
      DATABASE_URL: database.connectionUrl,
      LOCAL_TEST_PRINCIPAL_ENABLED: "false",
      AUTH_ACTION_TOKEN_KEYRING: JSON.stringify([
        { version: 1, key: actionTokenKey },
      ]),
      AUTH_ACTION_TOKEN_ACTIVE_KEY_VERSION: "1",
      AUTH_CSRF_KEYRING: JSON.stringify([{ version: 1, key: csrfKey }]),
      AUTH_CSRF_ACTIVE_KEY_VERSION: "1",
      MAIL_DRIVER: "disabled",
    },
    stdio: ["ignore", "pipe", "pipe"],
  });
  const output = [];
  for (const stream of [child.stdout, child.stderr]) {
    stream.on("data", (chunk) => {
      output.push(chunk.toString());
      if (output.length > 40) output.shift();
    });
  }
  const record = { ...mode, child, output };
  children.push(record);
  return record;
}

function startWorker(database) {
  const environment = buildAnalysisWorkerEnvironment(
    {
      ...safeEnvironment,
      NODE_ENV: "test",
      BACKEND_DOMAIN: "http://localhost:4112",
      FRONTEND_DOMAIN: frontendOrigin,
      DATABASE_URL: database.connectionUrl,
      AUTH_ACTION_TOKEN_KEYRING: JSON.stringify([
        { version: 1, key: actionTokenKey },
      ]),
      AUTH_ACTION_TOKEN_ACTIVE_KEY_VERSION: "1",
      AUTH_CSRF_KEYRING: JSON.stringify([{ version: 1, key: csrfKey }]),
      AUTH_CSRF_ACTIVE_KEY_VERSION: "1",
      MAIL_DRIVER: "disabled",
    },
    aiSmoke,
  );
  const child = spawn("npm", ["run", "start:worker:prod"], {
    cwd: apiDirectory,
    detached: process.platform !== "win32",
    env: environment,
    stdio: ["ignore", "pipe", "pipe"],
  });
  const output = [];
  for (const stream of [child.stdout, child.stderr]) {
    stream.on("data", (chunk) => {
      output.push(chunk.toString());
      if (output.length > 40) output.shift();
    });
  }
  workerRecord = { child, output };
  return workerRecord;
}

function startFrontend() {
  const child = spawn("pnpm", ["dev", "--port", String(frontendPort)], {
    cwd: process.cwd(),
    detached: process.platform !== "win32",
    env: {
      ...safeEnvironment,
      NEXT_PUBLIC_API_URL: "http://localhost:4112",
    },
    stdio: ["ignore", "pipe", "pipe"],
  });
  const output = [];
  for (const stream of [child.stdout, child.stderr]) {
    stream.on("data", (chunk) => {
      output.push(chunk.toString());
      if (output.length > 40) output.shift();
    });
  }
  frontendRecord = { child, output };
  return frontendRecord;
}

async function waitForReadiness(record, timeoutMs = 20_000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    if (record.child.exitCode !== null) {
      throw new Error(
        `${record.name} API exited with ${record.child.exitCode}.\n${record.output.join("")}`,
      );
    }
    try {
      const response = await fetch(`http://127.0.0.1:${record.port}/api/v1/health`);
      if (response.ok) return;
    } catch {
      // The owned API process is still starting.
    }
    await new Promise((resolveWait) => setTimeout(resolveWait, 100));
  }
  throw new Error(`${record.name} API did not become ready on port ${record.port}.`);
}

async function waitForWorkerReadiness(record, timeoutMs = 20_000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    if (record.child.exitCode !== null) {
      throw new Error(
        `Phase 4 worker exited with ${record.child.exitCode}.\n${record.output.join("")}`,
      );
    }
    if (record.output.join("").includes("home-vision-worker")) return;
    await new Promise((resolveWait) => setTimeout(resolveWait, 100));
  }
  throw new Error(
    `Phase 4 worker did not become ready.\n${record.output.join("")}`,
  );
}

async function waitForFrontendReadiness(record, timeoutMs = 120_000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    if (record.child.exitCode !== null) {
      throw new Error(
        `Phase 4 frontend exited with ${record.child.exitCode}.\n${record.output.join("")}`,
      );
    }
    try {
      const response = await fetch(frontendOrigin);
      if (response.ok) return;
    } catch {
      // The owned Next.js process is still starting.
    }
    await new Promise((resolveWait) => setTimeout(resolveWait, 100));
  }
  throw new Error(
    `Phase 4 frontend did not become ready.\n${record.output.join("")}`,
  );
}

function terminateChild(child, signal) {
  if (child.exitCode !== null || child.pid === undefined) return;
  try {
    if (process.platform === "win32") child.kill(signal);
    else process.kill(-child.pid, signal);
  } catch (error) {
    if (!(error instanceof Error) || !("code" in error) || error.code !== "ESRCH") {
      throw error;
    }
  }
}

function waitForExit(child, timeoutMs) {
  if (child.exitCode !== null) return Promise.resolve(true);
  return new Promise((resolveExit) => {
    const timeout = setTimeout(() => {
      child.off("exit", onExit);
      resolveExit(false);
    }, timeoutMs);
    const onExit = () => {
      clearTimeout(timeout);
      resolveExit(true);
    };
    child.once("exit", onExit);
  });
}

function diagnosticOutput(record) {
  let output = record.output.join("");
  for (const secret of [process.env.OPENAI_API_KEY]) {
    if (secret) output = output.replaceAll(secret, "[REDACTED]");
  }
  return output;
}

async function dropDatabase(database) {
  if (database.dropped) return;
  database.dropped = true;
  try {
    await database.adminClient.query(
      "select pg_terminate_backend(pid) from pg_stat_activity where datname = $1 and pid <> pg_backend_pid()",
      [database.databaseName],
    );
    await database.adminClient.query(`drop database "${database.databaseName}"`);
  } finally {
    await database.adminClient.end().catch(() => undefined);
  }
}

async function cleanup() {
  if (cleaningUp) return;
  cleaningUp = true;
  const ownedChildren = [
    ...children.map((record) => record.child),
    ...(workerRecord ? [workerRecord.child] : []),
    ...(frontendRecord ? [frontendRecord.child] : []),
    ...(integrationChild ? [integrationChild] : []),
    ...(browserIntegrationChild ? [browserIntegrationChild] : []),
  ];
  for (const child of ownedChildren) terminateChild(child, "SIGTERM");
  const graceful = await Promise.all(
    ownedChildren.map((child) => waitForExit(child, 3_000)),
  );
  graceful.forEach((exited, index) => {
    if (!exited) terminateChild(ownedChildren[index], "SIGKILL");
  });
  const killed = await Promise.all(
    ownedChildren.map((child, index) =>
      graceful[index] ? Promise.resolve(true) : waitForExit(child, 2_000),
    ),
  );
  try {
    assertChildrenExited(graceful, killed);
  } finally {
    await Promise.all(databases.map(dropDatabase));
  }
}

function runIntegrationTests(sessionDatabaseUrl, timeoutMs = 45_000) {
  return new Promise((resolveRun, reject) => {
    const child = spawn(
      "pnpm",
      [
        "exec",
        "vitest",
        "run",
        "--config",
        "vitest.projects-integration.config.mts",
      ],
      {
        cwd: process.cwd(),
        detached: process.platform !== "win32",
        env: {
          ...safeEnvironment,
          API_PROJECTS_ANONYMOUS_URL: "http://127.0.0.1:4111",
          API_PROJECTS_SESSION_URL: "http://127.0.0.1:4112",
          API_PROJECTS_DATABASE_URL: sessionDatabaseUrl,
          API_PROJECTS_ACTION_TOKEN_KEY: actionTokenKey,
          API_PROJECTS_FRONTEND_ORIGIN: frontendOrigin,
        },
        stdio: "inherit",
      },
    );
    integrationChild = child;
    const timeout = setTimeout(() => {
      terminateChild(child, "SIGKILL");
      reject(new Error(`Project integration tests exceeded ${timeoutMs}ms.`));
    }, timeoutMs);
    child.once("error", (error) => {
      clearTimeout(timeout);
      reject(error);
    });
    child.once("exit", (code, signal) => {
      clearTimeout(timeout);
      if (code === 0) resolveRun();
      else reject(new Error(`Project integration tests exited with ${code ?? signal}.`));
    });
  });
}

function runBrowserIntegrationTests(sessionDatabaseUrl, timeoutMs = 120_000) {
  return new Promise((resolveRun, reject) => {
    const child = spawn(
      "pnpm",
      [
        "exec",
        "playwright",
        "test",
        "--config",
        aiSmoke.enabled
          ? "playwright.phase5a-ai.config.ts"
          : "playwright.projects-real.config.ts",
      ],
      {
        cwd: process.cwd(),
        detached: process.platform !== "win32",
        env: {
          ...safeEnvironment,
          NEXT_PUBLIC_API_URL: "http://localhost:4112",
          PROJECTS_REAL_WEB_ORIGIN: frontendOrigin,
          PROJECTS_REAL_DATABASE_URL: sessionDatabaseUrl,
          PROJECTS_REAL_ACTION_TOKEN_KEY: actionTokenKey,
        },
        stdio: "inherit",
      },
    );
    browserIntegrationChild = child;
    const timeout = setTimeout(() => {
      reject(new Error(`Console project browser tests exceeded ${timeoutMs}ms.`));
    }, timeoutMs);
    child.once("error", (error) => {
      clearTimeout(timeout);
      reject(error);
    });
    child.once("exit", (code, signal) => {
      clearTimeout(timeout);
      if (code === 0) resolveRun();
      else reject(new Error(`Console project browser tests exited with ${code ?? signal}.`));
    });
  });
}

for (const [signal, exitCode] of [["SIGINT", 130], ["SIGTERM", 143]]) {
  process.once(signal, async () => {
    await cleanup();
    process.exit(exitCode);
  });
}

try {
  await Promise.all([
    ...modes.map(({ port }) => assertPortAvailable(port)),
    assertPortAvailable(frontendPort),
  ]);
  const ownedDatabases = await Promise.all(modes.map(createDatabase));
  await Promise.all(ownedDatabases.map(migrateDatabase));
  const records = modes.map((mode, index) => startApi(mode, ownedDatabases[index]));
  await Promise.all(records.map((record) => waitForReadiness(record)));
  const worker = startWorker(ownedDatabases[1]);
  await waitForWorkerReadiness(worker);
  await runIntegrationTests(ownedDatabases[1].connectionUrl);
  const frontend = startFrontend();
  await waitForFrontendReadiness(frontend);
  await runBrowserIntegrationTests(
    ownedDatabases[1].connectionUrl,
    aiSmoke.enabled ? 720_000 : 120_000,
  );
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  for (const record of children) {
    console.error(`${record.name} API log:\n${diagnosticOutput(record)}`);
  }
  if (workerRecord) {
    console.error(`Analysis worker log:\n${diagnosticOutput(workerRecord)}`);
  }
  if (frontendRecord) {
    console.error(`Frontend log:\n${diagnosticOutput(frontendRecord)}`);
  }
  process.exitCode = 1;
} finally {
  await cleanup();
  await Promise.all([
    ...modes.map(({ port }) => assertPortAvailable(port)),
    assertPortAvailable(frontendPort),
  ]);
}
