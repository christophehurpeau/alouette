/// <reference lib="dom" />
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import type { Page } from "playwright";

export interface IndexEntry {
  id: string;
  title: string;
  name: string;
  type: string;
}

/** `<storyId>` or `<storyId>#<Story.Section title>` on the command line. */
export interface StoryTarget {
  storyId: string;
  section?: string;
}

const packageDir = path.resolve(import.meta.dirname, "..");
export const defaultStaticDir = path.join(packageDir, "storybook-static");
const mimeTypes: Record<string, string> = {
  ".css": "text/css",
  ".html": "text/html",
  ".js": "text/javascript",
  ".json": "application/json",
  ".mjs": "text/javascript",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".woff2": "font/woff2",
};

export function buildStorybook(): void {
  execFileSync("pnpm", ["run", "build-storybook"], {
    cwd: packageDir,
    stdio: ["ignore", "ignore", "inherit"],
  });
}

export function readIndex(staticDir: string): IndexEntry[] {
  const index = JSON.parse(
    fs.readFileSync(path.join(staticDir, "index.json"), "utf8"),
  ) as { entries: Record<string, IndexEntry> };
  return Object.values(index.entries).filter((entry) => entry.type === "story");
}

export function printStories(staticDir: string, filterText: string): void {
  const filter = filterText.toLowerCase();
  for (const entry of readIndex(staticDir)) {
    if (
      entry.id.includes(filter) ||
      entry.title.toLowerCase().includes(filter)
    ) {
      console.log(`${entry.id}\t${entry.title} / ${entry.name}`);
    }
  }
}

export function assertStoriesExist(
  staticDir: string,
  targets: StoryTarget[],
): void {
  const storyIds = new Set(readIndex(staticDir).map((entry) => entry.id));
  const unknownIds = targets
    .map((target) => target.storyId)
    .filter((storyId) => !storyIds.has(storyId));
  if (unknownIds.length > 0) {
    throw new Error(`Unknown story ids (see --list): ${unknownIds.join(", ")}`);
  }
}

export function parseStoryTarget(arg: string): StoryTarget {
  const separatorIndex = arg.indexOf("#");
  if (separatorIndex === -1) return { storyId: arg };
  return {
    storyId: arg.slice(0, separatorIndex),
    section: arg.slice(separatorIndex + 1),
  };
}

export function targetFileName(
  { storyId, section }: StoryTarget,
  extension: string,
): string {
  const slug = section
    ? `${storyId}-${section.toLowerCase().replaceAll(/[^a-z0-9]+/g, "-")}`
    : storyId;
  return `${slug.replace("alouette-", "")}.${extension}`;
}

function resolveStaticFile(
  staticDir: string,
  requestUrl: string | undefined,
): string | null {
  let urlPath: string;
  try {
    urlPath = decodeURIComponent(
      new URL(requestUrl ?? "/", "http://localhost").pathname,
    );
  } catch {
    return null;
  }
  const filePath = path.join(
    staticDir,
    urlPath === "/" ? "index.html" : urlPath,
  );
  const relativePath = path.relative(staticDir, filePath);
  if (relativePath.startsWith("..") || path.isAbsolute(relativePath)) {
    return null;
  }
  return fs.statSync(filePath, { throwIfNoEntry: false })?.isFile()
    ? filePath
    : null;
}

export function startStaticServer(staticDir: string): Promise<http.Server> {
  const server = http.createServer((request, response) => {
    const filePath = resolveStaticFile(staticDir, request.url);
    if (filePath === null) {
      response.writeHead(404).end();
      return;
    }
    response.writeHead(200, {
      "Content-Type":
        mimeTypes[path.extname(filePath)] ?? "application/octet-stream",
    });
    fs.createReadStream(filePath)
      .on("error", () => response.destroy())
      .pipe(response);
  });
  return new Promise((resolve) => {
    server.listen(0, "127.0.0.1", () => {
      resolve(server);
    });
  });
}

type StoryStatus = "error" | "success";

interface StoryOutcome {
  status: StoryStatus;
  error?: string;
}

// Resolves on Storybook's `storyFinished`, emitted once the story has rendered
// and its `play` has run. The listener is attached from an init script the
// moment Storybook installs its channel, so the event cannot be missed, and
// reports through a Playwright binding, which keeps working once
// `freeze=finished` has stopped the page's timers.
//
// A `play` that throws is reported on `playFunctionThrewException`:
// `storyFinished` still says `success` then, as the static preview does not
// rethrow play exceptions.
//
// `freeze=finished` also sets `inert` on `body` from the start, which takes
// the focus away from every element while `play` runs: a `userEvent.tab()` or
// a `focus()` would land nowhere. The init script removes it; the timers stay
// frozen once the story has finished, which is what holds a captured state.
export async function listenForStoryFinished(
  page: Page,
): Promise<() => Promise<StoryOutcome>> {
  const { promise, resolve } = Promise.withResolvers<StoryOutcome>();
  await page.exposeFunction("__onStoryFinished", resolve);
  await page.addInitScript(() => {
    interface Channel {
      on: (event: string, listener: (payload: unknown) => void) => void;
    }
    const scope = globalThis as unknown as {
      __onStoryFinished: (outcome: StoryOutcome) => void;
      __storybookChannelInstalled?: boolean;
    };
    new MutationObserver(() => {
      document.body?.removeAttribute("inert");
    }).observe(document, {
      subtree: true,
      attributes: true,
      attributeFilter: ["inert"],
    });
    const listened = new WeakSet<Channel>();
    let channel: Channel | undefined;
    let playError: string | undefined;
    Object.defineProperty(globalThis, "__STORYBOOK_ADDONS_CHANNEL__", {
      configurable: true,
      get: () => channel,
      set: (next: Channel) => {
        channel = next;
        scope.__storybookChannelInstalled = true;
        if (listened.has(next)) return;
        listened.add(next);
        next.on("playFunctionThrewException", (payload) => {
          playError = (payload as { message?: string }).message;
        });
        next.on("unhandledErrorsWhilePlaying", (payload) => {
          playError ??= (payload as { message?: string }[])[0]?.message;
        });
        next.on("storyFinished", (payload) => {
          const { status } = payload as { status: StoryStatus };
          scope.__onStoryFinished(
            playError === undefined
              ? { status }
              : { status: "error", error: playError },
          );
        });
      },
    });
  });
  return () => promise;
}

const storyFinishedTimeoutMs = 30_000;
const storybookInternalsHint =
  "Storybook internals used by scripts/staticStorybook.ts may have changed in a Storybook upgrade";

// Names which of the Storybook internals the script relies on is missing, so a
// Storybook upgrade fails with the fix to make rather than a bare timeout.
async function explainStoryTimeout(
  page: Page,
  storyId: string,
): Promise<string> {
  const { channelInstalled, phase } = await page.evaluate(() => {
    const scope = globalThis as unknown as {
      __storybookChannelInstalled?: boolean;
      __STORYBOOK_PREVIEW__?: { currentRender?: { phase?: string } };
    };
    return {
      channelInstalled: scope.__storybookChannelInstalled === true,
      phase: scope.__STORYBOOK_PREVIEW__?.currentRender?.phase,
    };
  });
  const waited = `Story ${storyId}: no "storyFinished" event after ${storyFinishedTimeoutMs / 1000}s.`;
  if (!channelInstalled) {
    return `${waited} The preview never assigned globalThis.__STORYBOOK_ADDONS_CHANNEL__, where the listener is attached. ${storybookInternalsHint}: find how the preview now exposes its channel and update listenForStoryFinished.`;
  }
  if (phase === "finished") {
    return `${waited} The story reached the "finished" render phase, so the event was emitted under another name or payload. ${storybookInternalsHint}: look up STORY_FINISHED in storybook/internal/core-events and update listenForStoryFinished.`;
  }
  if (phase === undefined) {
    return `${waited} __STORYBOOK_PREVIEW__.currentRender.phase is unreadable, so the render state is unknown. ${storybookInternalsHint}.`;
  }
  return `${waited} The render is stuck in the "${phase}" phase: the story's play function (or a loader) never settles. Fix the story, or capture another one.`;
}

export async function waitForStoryFinished(
  page: Page,
  storyFinished: () => Promise<StoryOutcome>,
  storyId: string,
): Promise<void> {
  let timeout: ReturnType<typeof setTimeout> | undefined;
  const timedOut = new Promise<"timeout">((resolve) => {
    timeout = setTimeout(() => {
      resolve("timeout");
    }, storyFinishedTimeoutMs);
  });
  const outcome = await Promise.race([storyFinished(), timedOut]);
  clearTimeout(timeout);
  if (outcome === "timeout") {
    throw new Error(await explainStoryTimeout(page, storyId));
  }
  if (outcome.status === "error") {
    throw new Error(
      outcome.error === undefined
        ? `Story ${storyId} failed to render or its play threw`
        : `Story ${storyId}: its play threw: ${outcome.error}`,
    );
  }
}
