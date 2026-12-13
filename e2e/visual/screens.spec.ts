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
