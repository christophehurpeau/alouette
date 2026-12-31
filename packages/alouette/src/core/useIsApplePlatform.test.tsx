import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render } from "@testing-library/react";
import type { ReactNode } from "react";
import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { isApplePlatformName } from "./isApplePlatformName.ts";
import { useIsApplePlatform } from "./useIsApplePlatform.web.ts";

function Probe(): ReactNode {
  return useIsApplePlatform() ? "apple" : "other";
}

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe("isApplePlatformName", () => {
  it.each(["MacIntel", "iPhone", "iPad", "iPod"])("accepts %s", (name) => {
    expect(isApplePlatformName(name)).toBe(true);
  });

  it.each(["Win32", "Linux x86_64", "Linux armv81", ""])(
    "rejects %j",
    (name) => {
      expect(isApplePlatformName(name)).toBe(false);
    },
  );
});

describe("useIsApplePlatform on web", () => {
  it("reads the server snapshot in the prerender, then the client's platform", () => {
    vi.spyOn(window.navigator, "platform", "get").mockReturnValue("MacIntel");
    const html = renderToString(createElement(Probe));
    expect(html).toBe("other");

    const container = document.createElement("div");
    container.innerHTML = html;
    document.body.append(container);
    const onRecoverableError = vi.fn();
    render(createElement(Probe), {
      container,
      hydrate: true,
      onRecoverableError,
    });
    expect(container.textContent).toBe("apple");
    expect(onRecoverableError).not.toHaveBeenCalled();
  });
});
