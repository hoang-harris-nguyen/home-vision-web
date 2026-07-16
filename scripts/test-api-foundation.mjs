import { spawn } from "node:child_process";
import { createServer } from "node:net";
import { resolve } from "node:path";

const apiDirectory = resolve("../home-vision-api");
const frontendOrigin = "http://localhost:3000";
const modes = [
  {
    name: "anonymous",
    port: 4101,
    principalEnabled: "false",
    principalSubject: "",
  },
  {
    name: "fixed-principal",
    port: 4102,
    principalEnabled: "true",
    principalSubject: "00000000-0000-4000-8000-000000000001",
  },
];
const children = [];
let integrationChild;
let cleaningUp = false;

function assertPortAvailable(port) {
  return new Promise((resolveAvailable, reject) => {
    const server = createServer();
    server.once("error", () => reject(new Error(`Port ${port} is already in use.`)));
    server.listen(port, "127.0.0.1", () => {
      server.close((error) => (error ? reject(error) : resolveAvailable()));
    });
  });
}

function startApi(mode) {
  const env = {
    ...process.env,
    NODE_ENV: "test",
    APP_PORT: String(mode.port),
    FRONTEND_DOMAIN: frontendOrigin,
    LOCAL_TEST_PRINCIPAL_ENABLED: mode.principalEnabled,
  };
  delete env.LOCAL_TEST_PRINCIPAL_SUBJECT;
  if (mode.principalSubject) {
    env.LOCAL_TEST_PRINCIPAL_SUBJECT = mode.principalSubject;
  }
  const child = spawn("npm", ["run", "start:prod"], {
    cwd: apiDirectory,
    detached: process.platform !== "win32",
    env,
    stdio: ["ignore", "pipe", "pipe"],
  });
  const output = [];
  for (const stream of [child.stdout, child.stderr]) {
    stream.on("data", (chunk) => {
      output.push(chunk.toString());
      if (output.length > 30) output.shift();
    });
  }
  const record = { ...mode, child, output };
  children.push(record);
  return record;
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
      // Startup is still in progress.
    }
    await new Promise((resolveWait) => setTimeout(resolveWait, 100));
  }
  throw new Error(`${record.name} API did not become ready on port ${record.port}.`);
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

async function cleanup() {
  if (cleaningUp) return;
  cleaningUp = true;
  const ownedChildren = [
    ...children.map((record) => record.child),
    ...(integrationChild ? [integrationChild] : []),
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
  if (killed.some((exited) => !exited)) {
    throw new Error("Failed to terminate all Phase 1 integration child processes.");
  }
}

function runIntegrationTests(timeoutMs = 30_000) {
  return new Promise((resolveRun, reject) => {
    const child = spawn(
      "pnpm",
      ["exec", "vitest", "run", "--config", "vitest.integration.config.mts"],
      {
        cwd: process.cwd(),
        detached: process.platform !== "win32",
        env: {
          ...process.env,
          API_ANONYMOUS_URL: "http://127.0.0.1:4101",
          API_FIXED_URL: "http://127.0.0.1:4102",
        },
        stdio: "inherit",
      },
    );
    integrationChild = child;
    const timeout = setTimeout(() => {
      terminateChild(child, "SIGKILL");
      reject(new Error(`Integration tests exceeded ${timeoutMs}ms.`));
    }, timeoutMs);
    child.once("error", (error) => {
      clearTimeout(timeout);
      reject(error);
    });
    child.once("exit", (code, signal) => {
      clearTimeout(timeout);
      if (code === 0) resolveRun();
      else reject(new Error(`Integration tests exited with ${code ?? signal}.`));
    });
  });
}

for (const [signal, exitCode] of [
  ["SIGINT", 130],
  ["SIGTERM", 143],
]) {
  process.once(signal, async () => {
    await cleanup();
    process.exit(exitCode);
  });
}

try {
  await Promise.all(modes.map((mode) => assertPortAvailable(mode.port)));
  const records = modes.map(startApi);
  await Promise.all(records.map((record) => waitForReadiness(record)));
  await runIntegrationTests();
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
} finally {
  await cleanup();
}
