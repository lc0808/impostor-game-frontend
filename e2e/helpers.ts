import { expect, type Browser, type Page } from "@playwright/test";

/**
 * Abre um jogador novo (contexto próprio = celular próprio).
 */
export async function newPlayer(browser: Browser): Promise<Page> {
  const context = await browser.newContext();
  return context.newPage();
}

/**
 * Cria uma sala pela interface e devolve o código exibido no lobby.
 */
export async function createRoom(page: Page, name: string): Promise<string> {
  await page.goto("/");
  await page.getByRole("button", { name: "Criar sala" }).click();
  await page.getByLabel("Seu nome").fill(name);
  await page.getByRole("button", { name: "Criar e entrar" }).click();
  const code = page.getByLabel(/^[A-Z2-9]{5}$/);
  await expect(code).toBeVisible();
  return (await code.getAttribute("aria-label")) ?? "";
}

/**
 * Entra numa sala pelo link de convite.
 */
export async function joinByLink(page: Page, code: string, name: string): Promise<void> {
  await page.goto(`/sala/${code}`);
  await expect(page.getByText("Sala encontrada")).toBeVisible();
  await page.getByLabel("Seu nome").fill(name);
  await page.getByRole("button", { name: "Entrar na sala" }).click();
  await expect(page.getByTestId(`player-${name}`).getByText("você")).toBeVisible();
}

/**
 * Localiza a linha de um jogador na lista do lobby.
 */
export function playerRow(page: Page, name: string) {
  return page.getByTestId(`player-${name}`);
}
