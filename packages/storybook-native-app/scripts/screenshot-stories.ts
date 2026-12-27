/* oxlint-disable import/extensions */
import fs from "node:fs";
import type { AddressInfo } from "node:net";
import path from "node:path";
import { parseArgs } from "node:util";
import { type Browser, type Page, chromium } from "playwright";
import {
  type StoryTarget,
  assertStoriesExist,
  buildStorybook,
  defaultStaticDir,
  listenForStoryFinished,
  parseStoryTarget,
  printStories,
  startStaticServer,
  targetFileName,
  waitForStoryFinished,
} from "./staticStorybook.ts";

const staticDir = defaultStaticDir;

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    "no-build": { type: "boolean", default: false },
    list: { type: "string" },
    width: { type: "string", default: "1200" },
    out: { type: "string" },
  },
});

async function screenshotSection(
  page: Page,
  shot: StoryTarget & { section: string },
  file: string,
): Promise<void> {
  const titles = page.getByText(shot.section, { exact: true });
  if ((await titles.count()) === 0) {
    throw new Error(
      `Story ${shot.storyId} has no section titled "${shot.section}"`,
    );
  }
  await titles
    .first()
    .locator("xpath=..")
    .screenshot({ path: file, animations: "disabled" });
}

async function capture(
  shots: StoryTarget[],
  outDir: string,
): Promise<string[]> {
  const server = await startStaticServer(staticDir);
  const { port } = server.address() as AddressInfo;
  const files: string[] = [];
  let browser: Browser | undefined;
  try {
    browser = await chromium.launch();
    for (const shot of shots) {
      const page = await browser.newPage({
        viewport: { width: Number(values.width), height: 800 },
      });
      const storyFinished = await listenForStoryFinished(page);
      await page.goto(
        `http://127.0.0.1:${port}/iframe.html?id=${shot.storyId}&viewMode=story&freeze=finished`,
      );
      await waitForStoryFinished(page, storyFinished, shot.storyId);
      await page.evaluate(() => document.fonts.ready);
      const file = path.join(outDir, targetFileName(shot, "png"));
      if (shot.section) {
        await screenshotSection(page, { ...shot, section: shot.section }, file);
      } else {
        await page.screenshot({
          path: file,
          fullPage: true,
          animations: "disabled",
        });
      }
      files.push(file);
      await page.close();
    }
  } finally {
    server.close();
    await browser?.close();
  }
  return files;
}

if (!values["no-build"]) buildStorybook();

if (values.list !== undefined) {
  printStories(staticDir, values.list);
} else {
  if (positionals.length === 0) {
    throw new Error(
      "Usage: screenshot-stories [--no-build] [--width 1200] [--out dir] <storyId>[#<section title>]...",
    );
  }
  const outDir =
    values.out ??
    fs.mkdtempSync(path.join(process.env.TMPDIR ?? "/tmp", "shots-"));
  const shots = positionals.map(parseStoryTarget);
  assertStoriesExist(staticDir, shots);
  const files = await capture(shots, outDir);
  console.log(files.join("\n"));
}
