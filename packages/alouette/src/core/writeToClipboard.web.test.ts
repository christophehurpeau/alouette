import { afterEach, expect, it, vi } from "vitest";
import { writeToClipboard } from "./writeToClipboard.web.ts";

const writtenBlobs: Promise<Blob>[] = [];

class FakeClipboardItem {
  constructor({ "text/plain": blob }: { "text/plain": Promise<Blob> }) {
    writtenBlobs.push(blob);
  }
}

afterEach(() => {
  writtenBlobs.length = 0;
  vi.unstubAllGlobals();
});

it("writes a text at hand", async () => {
  const writeText = vi.fn(() => Promise.resolve());
  vi.stubGlobal("navigator", { clipboard: { writeText } });
  await writeToClipboard("alouette");
  expect(writeText).toHaveBeenCalledWith("alouette");
});

it("starts writing a pending text before it resolves", async () => {
  vi.stubGlobal("ClipboardItem", FakeClipboardItem);
  const write = vi.fn(async () => {
    await writtenBlobs[0];
  });
  vi.stubGlobal("navigator", { clipboard: { write } });

  let resolveText: (text: string) => void = () => {};
  const written = writeToClipboard(
    new Promise<string>((resolve) => {
      resolveText = resolve;
    }),
  );
  expect(write).toHaveBeenCalledTimes(1);
  resolveText("alouette");
  await written;
  const blob = await writtenBlobs[0];
  expect(await blob?.text()).toBe("alouette");
});

it("reports the error of the text over the one of the browser", async () => {
  vi.stubGlobal("ClipboardItem", FakeClipboardItem);
  vi.stubGlobal("navigator", {
    clipboard: {
      write: async () => {
        await writtenBlobs[0]?.catch(() => {
          throw new Error("NotAllowedError");
        });
      },
    },
  });
  await expect(
    writeToClipboard(Promise.reject(new Error("The link has expired"))),
  ).rejects.toThrow("The link has expired");
});

it("rejects outside a secure context", async () => {
  vi.stubGlobal("navigator", {});
  await expect(writeToClipboard("alouette")).rejects.toThrow(/HTTPS/);
});
