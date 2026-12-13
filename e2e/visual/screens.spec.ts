import { test } from "@playwright/test";
import { createRoom, joinByLink, newPlayer } from "../helpers";

const OUT = process.env.SHOTS_DIR ?? "test-results/shots";

test("capture main screens", async ({ browser }) => {
  test.skip(!process.env.SHOTS_DIR, "só roda quando SHOTS_DIR é definido");
  const ana = await newPlayer(browser);
  await ana.goto("/");
  await ana.waitForTimeout(1200);
  await ana.screenshot({ path: `${OUT}/1-home.png` });
  const code = await createRoom(ana, "Ana");
  const bia = await newPlayer(browser);
  await bia.goto(`/sala/${code}`);
  await bia.getByLabel("Seu nome").fill("Bia");
  await bia.waitForTimeout(800);
  await bia.screenshot({ path: `${OUT}/2-join.png` });
  await joinByLink(bia, code, "Bia");
  const caio = await newPlayer(browser);
  await joinByLink(caio, code, "Caio");
  await caio.close();
  await ana.waitForTimeout(1200);
  await ana.screenshot({ path: `${OUT}/3-lobby-host.png`, fullPage: true });
  await bia.screenshot({ path: `${OUT}/4-lobby-guest.png`, fullPage: true });
  await bia.context().setOffline(true);
  await bia.waitForTimeout(1000);
  await bia.screenshot({ path: `${OUT}/5-reconnecting.png` });
});

test("capture round screens", async ({ browser }) => {
  test.skip(!process.env.SHOTS_DIR, "só roda quando SHOTS_DIR é definido");
  test.setTimeout(90_000);
  const ana = await newPlayer(browser);
  const code = await createRoom(ana, "Ana");
  const pages = [ana];
  for (const name of ["Bia", "Caio"]) {
    const page = await newPlayer(browser);
    await joinByLink(page, code, name);
    pages.push(page);
  }
  await ana.getByRole("button", { name: "Iniciar" }).click();
  await ana.waitForTimeout(1200);
  await ana.screenshot({ path: `${OUT}/6-round.png` });
  let impostor = ana;
  for (const page of pages) {
    const card = page.getByRole("button", { name: "Segure para ver sua carta" });
    await card.hover();
    await page.mouse.down();
    await page.waitForTimeout(900);
    const role = await card.getByTestId("card-front").getAttribute("data-role");
    await page.screenshot({ path: `${OUT}/7-card-${role}.png` });
    if (role === "impostor") impostor = page;
    await page.mouse.up();
  }
  await ana.getByRole("button", { name: "Encerrar rodada" }).click();
  await ana.waitForTimeout(500);
  await ana.screenshot({ path: `${OUT}/8-confirm.png` });
  await ana.getByRole("button", { name: "Encerrar", exact: true }).click();
  await impostor.waitForTimeout(1800);
  await impostor.screenshot({ path: `${OUT}/9-guess-impostor.png` });
  const crew = pages.find((p) => p !== impostor && p !== ana) ?? ana;
  await crew.screenshot({ path: `${OUT}/10-guess-crew.png` });
  await impostor.getByLabel("Qual era a palavra?").fill("zzzz");
  await impostor.getByRole("button", { name: "Chutar" }).click();
  await crew.waitForTimeout(2500);
  await crew.screenshot({ path: `${OUT}/11-result.png`, fullPage: true });
  await ana.screenshot({ path: `${OUT}/12-result-host.png` });
});
