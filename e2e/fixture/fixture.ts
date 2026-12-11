import fs from "fs";
import { Page, Locator, BrowserContext } from "@playwright/test";

export default class Fixture {
  public constructor(
    private readonly page: Page,
    private readonly contest: BrowserContext,
  ) {}
  public async init(): Promise<void> {
    const backup = await fs.readFileSync(`./e2e/memotea.bak`, `utf8`).split(`\n`);
    await this.contest.addInitScript((backup) => {
      window.localStorage.setItem(`route`, backup[0]!);
      window.localStorage.setItem(`list`, backup[1]!);
      window.localStorage.setItem(`main`, backup[2]!);
      window.localStorage.setItem(`sub`, backup[3]!);
      window.localStorage.setItem(`conf`, backup[4]!);
    }, backup);
    await this.page.goto(`/list1111111111111`);
  }
  public async longClick(locator: Locator): Promise<void> {
    const box = (await locator.boundingBox())!;
    const touch = [{ identifier: 0, clientX: box.x + box.width / 2, clientY: box.y + box.height / 2 }];
    await locator.dispatchEvent(`touchstart`, { touches: touch, changedTouches: touch });
    await this.page.waitForTimeout(500);
    await locator.dispatchEvent(`touchend`, { touches: [], changedTouches: touch });
  }
  public async dragDrop(from: Locator, to: Locator): Promise<void> {
    await from.hover();
    await this.page.mouse.down();
    await this.page.waitForTimeout(500);
    await to.hover();
    await this.page.mouse.up();
  }
}
