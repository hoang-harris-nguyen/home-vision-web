import { createHmac } from "node:crypto";
import pg from "pg";
import { expect, test, type Page } from "playwright/test";

const { Client } = pg;
const originalPassword = "Valid-password-123!";
const replacementPassword = "Replacement-password-456!";

type ActionTokenPurpose = "verify_email" | "reset_password";

function requiredEnvironment(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`${name} is required for real-stack auth tests.`);
  return value;
}

function deriveActionToken(
  tokenId: string,
  accountId: string,
  purpose: ActionTokenPurpose,
): string {
  const purposeByte = purpose === "verify_email" ? 0x01 : 0x02;
  const uuidBytes = (value: string) =>
    Buffer.from(value.replaceAll("-", ""), "hex");
  const input = Buffer.concat([
    Buffer.from("home-vision/auth/action-token/v1", "utf8"),
    Buffer.from([0x00, purposeByte]),
    uuidBytes(tokenId),
    uuidBytes(accountId),
  ]);
  return createHmac(
    "sha256",
    Buffer.from(requiredEnvironment("PROJECTS_REAL_ACTION_TOKEN_KEY"), "base64url"),
  )
    .update(input)
    .digest("base64url");
}

async function readActionToken(
  email: string,
  purpose: ActionTokenPurpose,
): Promise<string> {
  const client = new Client({
    connectionString: requiredEnvironment("PROJECTS_REAL_DATABASE_URL"),
  });
  await client.connect();
  try {
    const readRow = async () => {
      const result = await client.query<{
        token_id: string;
        account_id: string;
      }>(
        `select token.id as token_id, token.account_id
           from auth_action_tokens token
           join accounts account on account.id = token.account_id
          where account.canonical_email = $1
            and token.purpose = $2
            and token.consumed_at is null
            and token.superseded_at is null
          order by token.created_at desc
          limit 1`,
        [email, purpose],
      );
      return result.rows[0];
    };
    await expect.poll(async () => Boolean(await readRow())).toBe(true);
    const row = await readRow();
    if (!row) throw new Error(`No live ${purpose} token found for ${email}.`);
    return deriveActionToken(row.token_id, row.account_id, purpose);
  } finally {
    await client.end();
  }
}

function observeRuntimeFailures(page: Page) {
  const consoleProblems: string[] = [];
  const unexpectedApiResponses: Array<{ status: number; path: string }> = [];
  page.on("console", (message) => {
    if (["error", "warning"].includes(message.type())) {
      if (
        message
          .text()
          .includes("server responded with a status of 401 (Unauthorized)")
      ) {
        return;
      }
      consoleProblems.push(message.text());
    }
  });
  page.on("pageerror", (error) => consoleProblems.push(error.message));
  page.on("response", (response) => {
    const path = new URL(response.url()).pathname;
    const expectedAnonymousSession =
      response.status() === 401 && path === "/api/v1/auth/session";
    if (
      response.url().includes("/api/v1/") &&
      response.status() >= 400 &&
      !expectedAnonymousSession
    ) {
      unexpectedApiResponses.push({ status: response.status(), path });
    }
  });
  return { consoleProblems, unexpectedApiResponses };
}

async function login(page: Page, email: string, password: string) {
  await page.goto("/login");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Mật khẩu").fill(password);
  await page.getByRole("button", { name: "Đăng nhập" }).click();
  await expect(page).toHaveURL(/\/console$/);
  await expect(page.getByText(email, { exact: true })).toBeVisible();
}

async function logout(page: Page) {
  await page.getByRole("button", { name: "Đăng xuất" }).click();
  await expect(page).toHaveURL(/\/$/);
}

test("registers, verifies, restores, logs out, and resets an account through the real stack", async ({
  page,
}, testInfo) => {
  const suffix =
    testInfo.project.name === "mobile-chromium" ? "mobile" : "desktop";
  const email = `phase1-real-${suffix}@example.com`;
  const displayName = `Phase 1 ${suffix}`;
  const runtime = observeRuntimeFailures(page);

  await page.goto("/register");
  await page.getByLabel("Họ và tên").fill(displayName);
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Mật khẩu").fill(originalPassword);
  await page.getByRole("button", { name: "Tạo tài khoản" }).click();
  await expect(page.getByRole("status")).toContainText(
    "Tài khoản đang chờ xác minh.",
  );

  const verificationToken = await readActionToken(email, "verify_email");
  await page.goto(`/verify-email#token=${verificationToken}`);
  await expect(page.getByRole("status")).toContainText(
    "Email đã được xác minh.",
  );
  await expect(page).toHaveURL(/\/verify-email$/);

  await page.goto("/console");
  await expect(page.getByText(email, { exact: true })).toBeVisible();
  await page.reload();
  await expect(page.getByText(email, { exact: true })).toBeVisible();
  await logout(page);

  await login(page, email, originalPassword);
  await logout(page);

  await page.goto("/reset-password");
  await page.getByLabel("Email").fill(email);
  await page
    .getByRole("button", { name: "Gửi liên kết đặt lại" })
    .click();
  await expect(page.getByRole("status")).toContainText(
    "liên kết đặt lại đã được gửi",
  );

  const resetToken = await readActionToken(email, "reset_password");
  // An emailed reset link starts a fresh document navigation. Moving off the
  // request page avoids reducing that journey to an in-document hash change.
  await page.goto("/login");
  await page.goto(`/reset-password#token=${resetToken}`);
  await page.getByLabel("Mật khẩu mới").fill(replacementPassword);
  await page.getByRole("button", { name: "Đặt lại mật khẩu" }).click();
  await expect(page.getByRole("status")).toContainText(
    "Mật khẩu đã được cập nhật.",
  );
  await expect(page).toHaveURL(/\/reset-password$/);

  await login(page, email, replacementPassword);
  expect(runtime.unexpectedApiResponses).toEqual([]);
  expect(runtime.consoleProblems).toEqual([]);
});
