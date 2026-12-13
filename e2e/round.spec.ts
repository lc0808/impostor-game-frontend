import { expect, test, type Page } from "@playwright/test";
import { createRoom, joinByLink, newPlayer } from "./helpers";

test.describe.configure({ timeout: 60_000 });

const HOLD = "Segure para ver sua carta";

/**
 * Segura a carta, lê o conteúdo e solta. Devolve "IMPOSTOR" ou a palavra.
 */
async function peekCard(page: Page): Promise<string> {
  const card = page.getByRole("button", { name: HOLD });
  await card.hover();
  await page.mouse.down();
  const front = card.getByTestId("card-front");
  await expect(front).toBeVisible();
  await expect.poll(() => front.evaluate((el) => getComputedStyle(el).transform)).toBe("none");
  const text =
    (await front.getAttribute("data-role")) === "impostor"
      ? "IMPOSTOR"
      : await front.locator("span.font-display").innerText();
  await page.mouse.up();
  await expect(front).toHaveCount(0);
  return text.trim();
}

/**
 * Monta sala com três jogadores, inicia a rodada e descobre quem é o impostor.
 */
async function startedRound(browser: Parameters<typeof newPlayer>[0]) {
  const ana = await newPlayer(browser);
  const code = await createRoom(ana, "Ana");
  const bia = await newPlayer(browser);
  await joinByLink(bia, code, "Bia");
  const caio = await newPlayer(browser);
  await joinByLink(caio, code, "Caio");

  await ana.getByRole("button", { name: "Iniciar" }).click();
  const players = { Ana: ana, Bia: bia, Caio: caio };
  const cards: Record<string, string> = {};
  for (const [name, page] of Object.entries(players)) {
    await expect(page.getByRole("button", { name: HOLD })).toBeVisible();
    cards[name] = await peekCard(page);
  }
  const impostorName = Object.keys(cards).find((n) => cards[n] === "IMPOSTOR") ?? "";
  const word = Object.values(cards).find((c) => c !== "IMPOSTOR") ?? "";
  return {
    ana,
    code,
    players,
    cards,
    impostorName,
    word,
    impostor: players[impostorName as keyof typeof players],
  };
}

/**
 * Host encerra a rodada confirmando no modal.
 */
async function endRound(host: Page) {
  await host.getByRole("button", { name: "Encerrar rodada" }).click();
  await host.getByRole("button", { name: "Encerrar", exact: true }).click();
}

test("a full round: one impostor, everyone else shares the word, a correct guess wins", async ({
  browser,
}) => {
  const r = await startedRound(browser);

  expect(Object.values(r.cards).filter((c) => c === "IMPOSTOR")).toHaveLength(1);
  expect(new Set(Object.values(r.cards).filter((c) => c !== "IMPOSTOR")).size).toBe(1);

  await endRound(r.ana);
  for (const page of Object.values(r.players)) {
    await expect(page.getByText("O impostor era")).toBeVisible();
  }

  await r.impostor.getByLabel("Qual era a palavra?").fill(r.word.toLowerCase());
  await r.impostor.getByRole("button", { name: "Chutar" }).click();

  for (const page of Object.values(r.players)) {
    await expect(page.getByText("O impostor roubou a vitória!").first()).toBeVisible();
    await expect(page.getByText("A palavra era")).toBeVisible();
  }
});

test("a wrong guess gives the win to the crew and the host starts a new round", async ({
  browser,
}) => {
  const r = await startedRound(browser);
  await endRound(r.ana);

  await r.impostor.getByLabel("Qual era a palavra?").fill("zzzz");
  await r.impostor.getByRole("button", { name: "Chutar" }).click();
  await expect(r.ana.getByText("A tripulação venceu!").first()).toBeVisible();

  await r.ana.getByRole("button", { name: "Nova rodada" }).click();
  for (const page of Object.values(r.players)) {
    await expect(page.getByText("Rodada 2")).toBeVisible();
  }
});

test("reloading mid-round shows the same card", async ({ browser }) => {
  const r = await startedRound(browser);
  const crewName = Object.keys(r.cards).find((n) => n !== r.impostorName && n !== "Ana") ?? "Ana";
  const page = r.players[crewName as keyof typeof r.players];

  await page.reload();

  await expect(page.getByRole("button", { name: HOLD })).toBeVisible();
  expect(await peekCard(page)).toBe(r.word);
});

test("the impostor reloads during the last guess and can still guess", async ({ browser }) => {
  const r = await startedRound(browser);
  await endRound(r.ana);
  await expect(r.impostor.getByLabel("Qual era a palavra?")).toBeVisible();

  await r.impostor.reload();
  await r.impostor.getByLabel("Qual era a palavra?").fill("zzzz");
  await r.impostor.getByRole("button", { name: "Chutar" }).click();

  await expect(r.ana.getByText("A tripulação venceu!").first()).toBeVisible();
});
