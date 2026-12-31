// @vitest-environment node
/* eslint-disable import-x/no-extraneous-dependencies */
import { fileURLToPath } from "node:url";
import { expect, it } from "vitest";
import tailwindcss from "@tailwindcss/postcss";
import postcss from "postcss";
import { type CompilerOptions, compile } from "react-native-css/compiler";
// @ts-expect-error -- it has no types
import { withAlouetteConfig as untypedWithAlouetteConfig } from "../metro.cjs";

const withAlouetteConfig = untypedWithAlouetteConfig as (
  config: object,
  options: { disableTypeScriptGeneration: boolean },
) => { transformer: { reactNativeCSS: CompilerOptions } };

const sizesInBrowser = {
  "text-xs": 12,
  "text-sm": 14,
  "text-base": 16,
  "text-lg": 18,
  "text-xl": 24,
  "text-2xl": 32,
  "text-3xl": 40,
  "text-4xl": 48,
  "text-5xl": 64,
  "text-6xl": 80,
};

it("gives the texts on native the size they have in a browser", async () => {
  const { transformer } = withAlouetteConfig(
    {},
    { disableTypeScriptGeneration: true },
  );
  const classNames = Object.keys(sizesInBrowser);
  const { css } = await postcss([tailwindcss()]).process(
    `@import "./global.css" source(none);
@source inline("${classNames.join(" ")}");`,
    { from: fileURLToPath(new URL("./native.css", import.meta.url)) },
  );
  const { s: rules = [] } = compile(
    css,
    transformer.reactNativeCSS,
  ).stylesheet();

  const sizes = Object.fromEntries(
    rules
      .filter(([name]) => classNames.includes(name))
      .map(([name, [rule]]) => [
        name,
        rule?.d?.find(
          (declaration): declaration is { fontSize: number } =>
            "fontSize" in declaration,
        )?.fontSize,
      ]),
  );
  expect(sizes).toEqual(sizesInBrowser);
});
