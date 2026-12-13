import { expect, test } from "@playwright/test";
import { createRoom, joinByLink, newPlayer, playerRow } from "./helpers";

test("three players meet in the lobby through the invite link", async ({ browser }) => {
  const ana = await newPlayer(browser);
  const bia = await newPlayer(browser);
  const caio = await newPlayer(browser);

  const code = await createRoom(ana, "Ana");
  await joinByLink(bia, code, "Bia");
  await joinByLink(caio, code, "Caio");

  for (const page of [ana, bia, caio]) {
    await expect(page.getByText("3/15")).toBeVisible();
  }
  await expect(ana.getByRole("button", { name: "Iniciar rodada" })).toBeEnabled();
  await expect(bia.getByText("Esperando Ana iniciar a rodada…")).toBeVisible();
});

test("closing and reopening the tab returns to the same seat", async ({ browser }) => {
  const ana = await newPlayer(browser);
  const bia = await newPlayer(browser);
  const code = await createRoom(ana, "Ana");
  await joinByLink(bia, code, "Bia");

  const context = bia.context();
  await bia.close();
  await expect(playerRow(ana, "Bia").getByText("offline")).toBeVisible();

  const reopened = await context.newPage();
  await reopened.goto("/");

  await expect(reopened.getByText(code)).toBeVisible();
  await expect(playerRow(reopened, "Bia").getByText("você")).toBeVisible();
  await expect(playerRow(ana, "Bia").getByText("offline")).toBeHidden();
});

test("losing the network shows the overlay and recovers by itself", async ({ browser }) => {
  const ana = await newPlayer(browser);
  const bia = await newPlayer(browser);
  const code = await createRoom(ana, "Ana");
  await joinByLink(bia, code, "Bia");

  await bia.context().setOffline(true);
  await expect(bia.getByText("Sinal perdido… tentando voltar para a sala")).toBeVisible({
    timeout: 45_000,
  });
  await bia.context().setOffline(false);

  await expect(bia.getByText("Sinal perdido… tentando voltar para a sala")).toBeHidden({
    timeout: 15_000,
  });
  await expect(playerRow(ana, "Bia").getByText("offline")).toBeHidden();
});

test("a second tab takes over and the first offers to play there", async ({ browser }) => {
  const ana = await newPlayer(browser);
  await createRoom(ana, "Ana");

  const second = await ana.context().newPage();
  await second.goto("/");
  await expect(second.getByText("Código da sala")).toBeVisible();

  await expect(ana.getByRole("button", { name: "Jogar aqui" })).toBeVisible();
  await ana.getByRole("button", { name: "Jogar aqui" }).click();
  await expect(ana.getByText("Código da sala")).toBeVisible();
  await expect(second.getByRole("button", { name: "Jogar aqui" })).toBeVisible();
});

test("the host removes an offline player", async ({ browser }) => {
  const ana = await newPlayer(browser);
  const bia = await newPlayer(browser);
  const code = await createRoom(ana, "Ana");
  await joinByLink(bia, code, "Bia");

  await bia.close();
  await ana.getByRole("button", { name: "Remover Bia" }).click();
  await ana.getByRole("dialog").getByRole("button", { name: "Remover" }).click();

  await expect(playerRow(ana, "Bia")).toBeHidden();
  await expect(ana.getByText("1/15")).toBeVisible();
});
