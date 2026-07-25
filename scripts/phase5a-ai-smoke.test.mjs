import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import {
  buildAnalysisWorkerEnvironment,
  readPhase5aAiSmokeConfig,
} from "./phase5a-ai-smoke.mjs";

test("keeps the default real-stack runner deterministic and strips ambient AI credentials", () => {
  const config = readPhase5aAiSmokeConfig([], {
    OPENAI_API_KEY: "ambient-key",
    OPENAI_MODEL: "ambient-model",
  });

  assert.deepEqual(config, { enabled: false });
  assert.deepEqual(
    buildAnalysisWorkerEnvironment(
      {
        ANALYSIS_PROVIDER: "openai",
        OPENAI_API_KEY: "ambient-key",
        OPENAI_MODEL: "ambient-model",
        SAFE_VALUE: "preserved",
      },
      config,
    ),
    {
      ANALYSIS_PROVIDER: "deterministic",
      SAFE_VALUE: "preserved",
    },
  );
});

test("fails before starting services when the protected AI smoke lacks credentials", () => {
  assert.throws(
    () => readPhase5aAiSmokeConfig(["--ai-smoke"], {}),
    /OPENAI_API_KEY and OPENAI_MODEL are required/,
  );
});

test("passes explicit AI configuration only to protected AI services", () => {
  const config = readPhase5aAiSmokeConfig(["--ai-smoke"], {
    OPENAI_API_KEY: "protected-key",
    OPENAI_MODEL: "benchmarked-model",
    OPENAI_BASE_URL: "https://api.openai.example/v1",
    OPENAI_TIMEOUT_MS: "45000",
  });

  assert.deepEqual(config, {
    enabled: true,
    apiKey: "protected-key",
    model: "benchmarked-model",
    baseUrl: "https://api.openai.example/v1",
    timeoutMs: "45000",
  });
  assert.deepEqual(
    buildAnalysisWorkerEnvironment({ SAFE_VALUE: "preserved" }, config),
    {
      SAFE_VALUE: "preserved",
      ANALYSIS_PROVIDER: "openai",
      OPENAI_API_KEY: "protected-key",
      OPENAI_MODEL: "benchmarked-model",
      OPENAI_BASE_URL: "https://api.openai.example/v1",
      OPENAI_TIMEOUT_MS: "45000",
    },
  );
});

test("keeps the credentialed AI spec out of the deterministic real-stack suite", async () => {
  const config = await readFile(
    new URL("../playwright.projects-real.config.ts", import.meta.url),
    "utf8",
  );

  assert.match(config, /testIgnore:\s*"project-phase5a-ai\.real\.spec\.ts"/);
});

test("allows the asynchronous worker to finish inside the protected browser gate", async () => {
  const [spec, config] = await Promise.all([
    readFile(
      new URL("../integration-e2e/project-phase5a-ai.real.spec.ts", import.meta.url),
      "utf8",
    ),
    readFile(new URL("../playwright.phase5a-ai.config.ts", import.meta.url), "utf8"),
  ]);

  assert.match(spec, /timeout:\s*240_000/);
  assert.match(config, /timeout:\s*600_000/);
  assert.doesNotMatch(config, /project-phase3\.real\.spec\.ts/);
});
