const AI_ENVIRONMENT_KEYS = [
  "ANALYSIS_PROVIDER",
  "OPENAI_API_KEY",
  "OPENAI_MODEL",
  "OPENAI_BASE_URL",
  "OPENAI_TIMEOUT_MS",
];

function nonBlank(value) {
  return typeof value === "string" && value.trim().length > 0;
}

export function readPhase5aAiSmokeConfig(args, environment) {
  if (!args.includes("--ai-smoke")) return { enabled: false };
  if (
    !nonBlank(environment.OPENAI_API_KEY) ||
    !nonBlank(environment.OPENAI_MODEL)
  ) {
    throw new Error(
      "OPENAI_API_KEY and OPENAI_MODEL are required for the Phase 5A AI smoke.",
    );
  }
  return {
    enabled: true,
    apiKey: environment.OPENAI_API_KEY,
    model: environment.OPENAI_MODEL,
    ...(nonBlank(environment.OPENAI_BASE_URL)
      ? { baseUrl: environment.OPENAI_BASE_URL }
      : {}),
    ...(nonBlank(environment.OPENAI_TIMEOUT_MS)
      ? { timeoutMs: environment.OPENAI_TIMEOUT_MS }
      : {}),
  };
}

export function buildAnalysisWorkerEnvironment(base, config) {
  const environment = { ...base };
  for (const key of AI_ENVIRONMENT_KEYS) delete environment[key];
  if (!config.enabled) {
    return { ...environment, ANALYSIS_PROVIDER: "deterministic" };
  }
  return {
    ...environment,
    ANALYSIS_PROVIDER: "openai",
    OPENAI_API_KEY: config.apiKey,
    OPENAI_MODEL: config.model,
    ...(config.baseUrl ? { OPENAI_BASE_URL: config.baseUrl } : {}),
    ...(config.timeoutMs ? { OPENAI_TIMEOUT_MS: config.timeoutMs } : {}),
  };
}
