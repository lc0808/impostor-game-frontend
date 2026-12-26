import { expect, test } from "@playwright/test";

const NOTICE = /O servidor estava em repouso/;

test("explains the server is waking up and recovers by itself", async ({ page }) => {
  let awake = false;
  await page.routeWebSocket(/socket\.io/, (ws) => {
    if (awake) ws.connectToServer();
  });

  await page.goto("/");

  await expect(page.getByText(NOTICE)).toBeVisible();
  await expect(page.getByText("Sinal perdido")).toBeHidden();
  if (process.env.SHOTS_DIR)
    await page.screenshot({ path: `${process.env.SHOTS_DIR}/w-impostor.png` });
  await page.getByRole("button", { name: "Criar sala" }).click();
  await expect(page.getByRole("button", { name: "Conectando…" })).toBeDisabled();
  awake = true;
  await expect(page.getByText(NOTICE)).toBeHidden({ timeout: 20_000 });
  await page.getByLabel("Seu nome").fill("Ana");
  await page.getByRole("button", { name: "Criar e entrar" }).click();
  await expect(page.getByLabel(/^[A-Z2-9]{5}$/)).toBeVisible();
});
