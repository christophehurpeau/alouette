/* oxlint-disable import/extensions */
/// <reference lib="dom" />
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import type { AddressInfo } from "node:net";
import path from "node:path";
import { parseArgs } from "node:util";
import { type Browser, type Locator, type Page, chromium } from "playwright";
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

// A GIF counts its frame delay in hundredths of a second, and browsers slow
// down a delay under 2: 50 fps is the fastest that plays at its true speed.
const frameMs = 20;
const leadInMs = 300;
const pointerMoveMs = 200;
const pressMs = 100;
const settleMs = 900;
const sheetColumns = 6;
const sheetCellWidth = 300;

const usage =
  'Usage: record-stories [--no-build] [--static dir] [--out dir] [--size 480x360] [--sheet-frames 18] [--reduced-motion] <storyId>[#<section title>] --step "click:<name>" [--step "hover:<name>|key:<key>|type:<text>|wait:<ms>"]...';

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    "no-build": { type: "boolean", default: false },
    "reduced-motion": { type: "boolean", default: false },
    "sheet-frames": { type: "string", default: "18" },
    list: { type: "string" },
    out: { type: "string" },
    size: { type: "string", default: "480x360" },
    static: { type: "string" },
    step: { type: "string", multiple: true, default: [] },
  },
});

const stepActions = ["click", "hover", "key", "type", "wait"] as const;
type StepAction = (typeof stepActions)[number];

interface Step {
  label: string;
  action: StepAction;
  argument: string;
}

interface Frame {
  image: Buffer;
  stepLabel: string;
  stepTimeMs: number;
  phase: "pointerMove" | "press" | "settle";
}

interface FrameRange {
  stepLabel: string;
  phase?: Frame["phase"];
  durationMs: number;
}

interface Recording {
  page: Page;
  root: Locator;
  frames: Frame[];
}

function parseStep(arg: string, index: number): Step {
  const separatorIndex = arg.indexOf(":");
  const action = stepActions.find(
    (stepAction) => stepAction === arg.slice(0, separatorIndex),
  );
  const argument = arg.slice(separatorIndex + 1);
  if (action === undefined || argument === "") {
    throw new Error(`Invalid step "${arg}". ${usage}`);
  }
  if (action === "wait" && !(Number(argument) > 0)) {
    throw new Error(`Invalid step "${arg}": wait takes milliseconds`);
  }
  return { label: `${index + 1}. ${arg}`, action, argument };
}

function parseSize(size: string): { width: number; height: number } {
  const match = /^(\d+)x(\d+)$/.exec(size);
  if (!match) throw new Error(`Invalid --size "${size}", expected 480x360`);
  return { width: Number(match[1]), height: Number(match[2]) };
}

// `page.clock` drives timers and `requestAnimationFrame`, but not the document
// timeline CSS transitions and animations run on: each one is paused as it
// appears, then moved frame by frame along with the clock. A screenshot can
// catch the compositor before it has painted the move, hence the wait for two
// real frames: this has to be installed before the clock replaces
// `requestAnimationFrame`.
async function installAnimationStepper(page: Page): Promise<void> {
  await page.addInitScript(() => {
    const requestRealFrame = globalThis.requestAnimationFrame.bind(globalThis);
    const nextPaint = (): Promise<void> =>
      new Promise((resolve) => {
        requestRealFrame(() => {
          requestRealFrame(() => {
            resolve();
          });
        });
      });
    const elapsedByAnimation = new WeakMap<Animation, number>();
    Object.assign(globalThis, {
      __stepAnimations: async (stepMs: number) => {
        for (const animation of document.getAnimations()) {
          const previous = elapsedByAnimation.get(animation);
          const elapsed = previous === undefined ? 0 : previous + stepMs;
          elapsedByAnimation.set(animation, elapsed);
          const endTime = Number(
            animation.effect?.getComputedTiming().endTime ?? 0,
          );
          if (elapsed < endTime) {
            animation.pause();
            animation.currentTime = elapsed;
          } else if (animation.playState !== "finished") {
            animation.finish();
          }
        }
        await nextPaint();
      },
    });
  });
}

async function showPointer(page: Page): Promise<void> {
  await page.evaluate(() => {
    const pointer = document.createElement("div");
    pointer.setAttribute("aria-hidden", "true");
    pointer.style.cssText =
      "position:fixed;left:-40px;top:-40px;width:18px;height:18px;margin:-9px 0 0 -9px;border-radius:50%;background:rgb(0 0 0 / 35%);border:2px solid white;box-sizing:border-box;pointer-events:none;z-index:2147483647";
    document.documentElement.append(pointer);
    window.addEventListener(
      "pointermove",
      (event) => {
        pointer.style.left = `${event.clientX}px`;
        pointer.style.top = `${event.clientY}px`;
      },
      true,
    );
    window.addEventListener(
      "pointerdown",
      () => {
        pointer.style.scale = "0.7";
      },
      true,
    );
    window.addEventListener(
      "pointerup",
      () => {
        pointer.style.scale = "1";
      },
      true,
    );
  });
}

async function recordFrame(
  { page, frames }: Recording,
  frame: Omit<Frame, "image">,
): Promise<void> {
  await page.clock.runFor(frameMs);
  await page.evaluate((stepMs) => {
    const scope = globalThis as unknown as {
      __stepAnimations: (ms: number) => Promise<void>;
    };
    return scope.__stepAnimations(stepMs);
  }, frameMs);
  frames.push({ ...frame, image: await page.screenshot() });
}

async function recordRange(
  recording: Recording,
  { stepLabel, durationMs, phase = "settle" }: FrameRange,
): Promise<void> {
  for (let stepTimeMs = 0; stepTimeMs < durationMs; stepTimeMs += frameMs) {
    await recordFrame(recording, {
      stepLabel,
      stepTimeMs,
      phase,
    });
  }
}

function byAccessibleName(scope: Locator, name: string): Locator {
  const options = { name, exact: true };
  return scope
    .getByRole("button", options)
    .or(scope.getByRole("checkbox", options))
    .or(scope.getByRole("combobox", options))
    .or(scope.getByRole("link", options))
    .or(scope.getByRole("menuitem", options))
    .or(scope.getByRole("menuitemcheckbox", options))
    .or(scope.getByRole("menuitemradio", options))
    .or(scope.getByRole("option", options))
    .or(scope.getByRole("radio", options))
    .or(scope.getByRole("switch", options))
    .or(scope.getByRole("tab", options))
    .or(scope.getByRole("textbox", options))
    .filter({ visible: true });
}

// A portaled panel sits outside the section it was opened from.
async function findControl(
  { page, root }: Recording,
  name: string,
): Promise<Locator> {
  for (const scope of [root, page.locator("body")]) {
    const control = byAccessibleName(scope, name);
    if ((await control.count()) > 0) return control.first();
  }
  throw new Error(`No visible control is named "${name}"`);
}

async function movePointerTo(
  recording: Recording,
  step: Step,
  from: { x: number; y: number },
): Promise<{ x: number; y: number }> {
  const control = await findControl(recording, step.argument);
  const box = await control.boundingBox();
  if (!box) throw new Error(`"${step.argument}" has no box to point at`);
  const to = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
  const { height, width } = parseSize(values.size);
  if (to.x < 0 || to.y < 0 || to.x > width || to.y > height) {
    throw new Error(
      `"${step.argument}" is outside the ${values.size} frame: pass a larger --size or a #<section title>`,
    );
  }
  for (let time = frameMs; time <= pointerMoveMs; time += frameMs) {
    const progress = time / pointerMoveMs;
    await recording.page.mouse.move(
      from.x + (to.x - from.x) * progress,
      from.y + (to.y - from.y) * progress,
    );
    await recordFrame(recording, {
      stepLabel: step.label,
      stepTimeMs: time - pointerMoveMs,
      phase: "pointerMove",
    });
  }
  return to;
}

async function recordSteps(recording: Recording, steps: Step[]): Promise<void> {
  const { page } = recording;
  let pointer = { x: 0, y: 0 };
  await recordRange(recording, { stepLabel: "start", durationMs: leadInMs });
  for (const step of steps) {
    const settle = { stepLabel: step.label, durationMs: settleMs };
    switch (step.action) {
      case "click":
        pointer = await movePointerTo(recording, step, pointer);
        await page.mouse.down();
        await recordRange(recording, {
          stepLabel: `${step.label} (pressed)`,
          phase: "press",
          durationMs: pressMs,
        });
        await page.mouse.up();
        await recordRange(recording, settle);
        break;
      case "hover":
        pointer = await movePointerTo(recording, step, pointer);
        await recordRange(recording, settle);
        break;
      case "key":
        await page.keyboard.press(step.argument);
        await recordRange(recording, settle);
        break;
      case "type":
        await page.keyboard.type(step.argument);
        await recordRange(recording, settle);
        break;
      case "wait":
        await recordRange(recording, {
          stepLabel: step.label,
          durationMs: Number(step.argument),
        });
        break;
      // no default
    }
  }
}

function sample<T>(items: T[], count: number): T[] {
  if (items.length <= count) return items;
  if (count <= 1) return items.slice(-1);
  return Array.from(
    { length: count },
    (_, index) =>
      items[Math.round((index * (items.length - 1)) / (count - 1))] as T,
  );
}

/**
 * The frames where something moved, shared out between the steps: a press
 * holds one state, so its last frame is enough.
 */
function pickSheetFrames(frames: Frame[], count: number): Frame[] {
  const changedByStep = new Map<string, Frame[]>();
  frames.forEach((frame, index) => {
    const previous = frames[index - 1];
    if (previous === undefined || frame.phase === "pointerMove") return;
    if (frame.image.equals(previous.image)) return;
    const changed =
      frame.phase === "press" ? [] : changedByStep.get(frame.stepLabel);
    changedByStep.set(frame.stepLabel, [...(changed ?? []), frame]);
  });
  const steps = [...changedByStep.values()];
  const pressCount = steps.filter(([frame]) => frame?.phase === "press").length;
  const perStep = Math.max(
    1,
    Math.floor((count - pressCount) / (steps.length - pressCount)),
  );
  return steps.flatMap((changed) => sample(changed, perStep));
}

async function writeSheet(
  browser: Browser,
  frames: Frame[],
  file: string,
): Promise<void> {
  const page = await browser.newPage({
    viewport: { width: sheetColumns * (sheetCellWidth + 8) + 8, height: 400 },
  });
  await page.setContent(
    `<body style="margin:0;padding:8px;display:grid;grid-template-columns:repeat(${sheetColumns},${sheetCellWidth}px);gap:8px;font:12px monospace;background:#888;color:#fff"></body>`,
  );
  await page.evaluate(
    (cells) => {
      for (const { caption, src } of cells) {
        const figure = document.createElement("figure");
        figure.style.margin = "0";
        const image = document.createElement("img");
        image.src = src;
        image.style.cssText = "width:100%;display:block";
        const figcaption = document.createElement("figcaption");
        figcaption.textContent = caption;
        figure.append(image, figcaption);
        document.body.append(figure);
      }
    },
    frames.map((frame) => ({
      caption: `${frame.stepLabel} +${frame.stepTimeMs}ms`,
      src: `data:image/png;base64,${frame.image.toString("base64")}`,
    })),
  );
  await page.waitForFunction(() =>
    [...document.images].every((image) => image.complete),
  );
  await page.screenshot({ path: file, fullPage: true });
  await page.close();
}

function writeGif(frames: Frame[], file: string): void {
  const framesDir = fs.mkdtempSync(
    path.join(process.env.TMPDIR ?? "/tmp", "frames-"),
  );
  try {
    frames.forEach((frame, index) => {
      fs.writeFileSync(
        path.join(framesDir, `${String(index).padStart(5, "0")}.png`),
        frame.image,
      );
    });
    execFileSync(
      "ffmpeg",
      [
        "-y",
        "-loglevel",
        "error",
        "-framerate",
        String(1000 / frameMs),
        "-i",
        path.join(framesDir, "%05d.png"),
        "-filter_complex",
        "split[a][b];[a]palettegen=stats_mode=full[p];[b][p]paletteuse=dither=none:diff_mode=rectangle",
        file,
      ],
      { stdio: ["ignore", "ignore", "inherit"] },
    );
  } finally {
    fs.rmSync(framesDir, { recursive: true });
  }
}

async function openStory(
  browser: Browser,
  origin: string,
  { storyId, section }: StoryTarget,
): Promise<Recording> {
  const page = await browser.newPage({
    viewport: parseSize(values.size),
    deviceScaleFactor: 2,
    reducedMotion: values["reduced-motion"] ? "reduce" : "no-preference",
  });
  await installAnimationStepper(page);
  await page.clock.install();
  const storyFinished = await listenForStoryFinished(page);
  await page.goto(`${origin}/iframe.html?id=${storyId}&viewMode=story`);
  await waitForStoryFinished(page, storyFinished, storyId);
  await page.evaluate(() => document.fonts.ready);
  let root = page.locator("#storybook-root");
  if (section !== undefined) {
    const title = page.getByText(section, { exact: true }).first();
    if ((await title.count()) === 0) {
      throw new Error(`Story ${storyId} has no section titled "${section}"`);
    }
    root = title.locator("xpath=..");
    await root.evaluate((element) => {
      element.scrollIntoView({ block: "start" });
    });
  }
  await showPointer(page);
  const now = await page.evaluate(() => Date.now());
  await page.clock.pauseAt(now + 1000);
  return { page, root, frames: [] };
}

async function record(
  staticDir: string,
  target: StoryTarget,
  steps: Step[],
  outDir: string,
): Promise<string[]> {
  const server = await startStaticServer(staticDir);
  const { port } = server.address() as AddressInfo;
  let browser: Browser | undefined;
  try {
    browser = await chromium.launch();
    const recording = await openStory(
      browser,
      `http://127.0.0.1:${port}`,
      target,
    );
    await recordSteps(recording, steps);
    const sheetFrames = pickSheetFrames(
      recording.frames,
      Number(values["sheet-frames"]),
    );
    if (sheetFrames.length === 0) {
      throw new Error("Nothing moved during the recording");
    }
    const gif = path.join(outDir, targetFileName(target, "gif"));
    const sheet = path.join(outDir, targetFileName(target, "sheet.png"));
    writeGif(recording.frames, gif);
    await writeSheet(browser, sheetFrames, sheet);
    return [gif, sheet];
  } finally {
    server.close();
    await browser?.close();
  }
}

if (!values["no-build"] && values.static === undefined) buildStorybook();
const staticDir = path.resolve(values.static ?? defaultStaticDir);

if (values.list !== undefined) {
  printStories(staticDir, values.list);
} else {
  const [storyArg, ...otherArgs] = positionals;
  if (
    storyArg === undefined ||
    otherArgs.length > 0 ||
    values.step.length === 0
  ) {
    throw new Error(usage);
  }
  const target = parseStoryTarget(storyArg);
  const steps = values.step.map(parseStep);
  assertStoriesExist(staticDir, [target]);
  const outDir =
    values.out ??
    fs.mkdtempSync(path.join(process.env.TMPDIR ?? "/tmp", "recordings-"));
  fs.mkdirSync(outDir, { recursive: true });
  const files = await record(staticDir, target, steps, outDir);
  console.log(files.join("\n"));
}
