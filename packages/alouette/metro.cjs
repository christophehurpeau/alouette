"use strict";

const { withNativewind } = require("nativewind/metro");

exports.withAlouetteConfig = (metroConfig, options) =>
  withNativewind(metroConfig, {
    // as in a browser: the default is 14, which makes every text smaller on native
    inlineRem: 16,
    ...options,
  });
