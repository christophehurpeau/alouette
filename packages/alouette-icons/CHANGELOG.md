# Changelog

All notable changes to this project will be documented in this file.
See [Conventional Commits](https://conventionalcommits.org) for commit guidelines.

## [14.0.1](https://github.com/christophehurpeau/alouette/compare/alouette-icons%4014.0.0...alouette-icons%4014.0.1) (2026-12-31)

### Bug Fixes

* **deps:** update expo to 58.1.5 to drop glob 13 ([#620](https://github.com/christophehurpeau/alouette/issues/620))

## [14.0.0](https://github.com/christophehurpeau/alouette/compare/alouette-icons%4013.0.2...alouette-icons%4014.0.0) (2026-12-25)

### ⚠ BREAKING CHANGES

* **deps:** drop Node 22, engines.node is now ^24.24.0 || >=26.15.0; node entries are ESM only

### Miscellaneous Chores

* **deps:** update @pob/root to 30.0.0 ([#570](https://github.com/christophehurpeau/alouette/issues/570))

## [13.0.2](https://github.com/christophehurpeau/alouette/compare/alouette-icons%4013.0.1...alouette-icons%4013.0.2) (2026-12-01)

Note: no notable changes


## [13.0.1](https://github.com/christophehurpeau/alouette/compare/alouette-icons%4013.0.0...alouette-icons%4013.0.1) (2026-12-01)

Note: no notable changes


## [13.0.0](https://github.com/christophehurpeau/alouette/compare/alouette-icons%4012.0.0...alouette-icons%4013.0.0) (2026-11-30)

### ⚠ BREAKING CHANGES

* **deps:** upgrade expo apps to SDK-58 ([#439](https://github.com/christophehurpeau/alouette/issues/439))

### Features

* **deps:** upgrade expo apps to SDK-58 ([#439](https://github.com/christophehurpeau/alouette/issues/439))

## [12.0.0](https://github.com/christophehurpeau/alouette/compare/alouette-icons@11.1.0...alouette-icons@12.0.0) (2026-10-03)

### ⚠ BREAKING CHANGES

* **alouette-icons:** icons are imported from their glyph module instead of
one module per weight. Export names are unchanged.

Migration:

  - import { HouseDuotoneIcon } from "alouette-icons/phosphor-icons/HouseDuotoneIcon";
  - import { HouseRegularIcon } from "alouette-icons/phosphor-icons/HouseRegularIcon";
  + import { HouseDuotoneIcon, HouseRegularIcon } from "alouette-icons/phosphor-icons/House";

Rewrite the paths, then merge the duplicate imports it leaves
(eslint `import-x/no-duplicates --fix`):

  perl -pi -e 's#(alouette-icons/phosphor-icons/)(\w+?)(?:Regular|Duotone|Fill)Icon"#$1$2"#g' $(git grep -l alouette-icons/phosphor-icons)

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>

### Features

* **alouette-icons:** one module per glyph with regular, duotone and fill weights

## [11.1.0](https://github.com/christophehurpeau/alouette/compare/alouette-icons@11.0.0...alouette-icons@11.1.0) (2026-08-13)

### Features

* add StarFillIcon

## [11.0.0](https://github.com/christophehurpeau/alouette/compare/alouette-icons@10.0.2...alouette-icons@11.0.0) (2026-08-11)

### ⚠ BREAKING CHANGES

* oklch and web improvements

### Features

* oklch and web improvements

## [10.0.2](https://github.com/christophehurpeau/alouette/compare/alouette-icons@10.0.1...alouette-icons@10.0.2) (2026-07-29)

Note: no notable changes


## [10.0.1](https://github.com/christophehurpeau/alouette/compare/alouette-icons@10.0.0...alouette-icons@10.0.1) (2026-07-14)

Note: no notable changes


## [10.0.0](https://github.com/christophehurpeau/alouette/compare/alouette-icons@9.0.0...alouette-icons@10.0.0) (2026-06-28)

### ⚠ BREAKING CHANGES

* update to expo 56

### Features

* update to expo 56

## [9.0.0](https://github.com/christophehurpeau/alouette/compare/alouette-icons@8.0.7...alouette-icons@9.0.0) (2026-06-21)

### ⚠ BREAKING CHANGES

* complete rewrite using nativewind (#327)

### Features

* complete rewrite using nativewind ([#327](https://github.com/christophehurpeau/alouette/issues/327))

## [8.0.7](https://github.com/christophehurpeau/alouette/compare/alouette-icons@8.0.6...alouette-icons@8.0.7) (2026-05-01)

Note: no notable changes


## [8.0.6](https://github.com/christophehurpeau/alouette/compare/alouette-icons@8.0.5...alouette-icons@8.0.6) (2026-02-26)

Note: no notable changes


## [8.0.5](https://github.com/christophehurpeau/alouette/compare/alouette-icons@8.0.4...alouette-icons@8.0.5) (2025-12-21)

### Bug Fixes

* remove legacy react-native config

## [8.0.4](https://github.com/christophehurpeau/alouette/compare/alouette-icons@8.0.3...alouette-icons@8.0.4) (2025-12-21)

Note: no notable changes


## [8.0.3](https://github.com/christophehurpeau/alouette/compare/alouette-icons@8.0.2...alouette-icons@8.0.3) (2025-12-21)

Note: no notable changes


## [8.0.2](https://github.com/christophehurpeau/alouette/compare/alouette-icons@8.0.1...alouette-icons@8.0.2) (2025-12-21)

Note: no notable changes


## [8.0.1](https://github.com/christophehurpeau/alouette/compare/alouette-icons@8.0.0...alouette-icons@8.0.1) (2025-11-04)

### Bug Fixes

* fix react-native exports in packagejson

## [8.0.0](https://github.com/christophehurpeau/alouette/compare/alouette-icons@7.0.1...alouette-icons@8.0.0) (2025-11-04)

### ⚠ BREAKING CHANGES

* each icon has its own file to reduce generated bundle size, drop cjs

### Features

* **deps:** update babel monorepo to v7.28.5 ([#265](https://github.com/christophehurpeau/alouette/issues/265))
* each icon has its own file to reduce generated bundle size, drop cjs

## [7.0.1](https://github.com/christophehurpeau/alouette/compare/alouette-icons@7.0.0...alouette-icons@7.0.1) (2025-10-12)

Note: no notable changes


## [7.0.0](https://github.com/christophehurpeau/alouette/compare/alouette-icons@6.0.0...alouette-icons@7.0.0) (2025-09-20)

### ⚠ BREAKING CHANGES

* drop node 20

### Features

* drop node 20 ([3c6d62d](https://github.com/christophehurpeau/alouette/commit/3c6d62d42b3e1651c05a3ff677bfc52471d5e267))

## [6.0.0](https://github.com/christophehurpeau/alouette/compare/alouette-icons@5.1.2...alouette-icons@6.0.0) (2025-09-14)

### ⚠ BREAKING CHANGES

* upgrade to expo 54

### Features

* upgrade to expo 54 ([f4fbf72](https://github.com/christophehurpeau/alouette/commit/f4fbf724765c1f2d97451164eb2fb766bbd8d342))

## [5.1.2](https://github.com/christophehurpeau/alouette/compare/alouette-icons@5.1.1...alouette-icons@5.1.2) (2025-09-11)

### Bug Fixes

* **deps:** update dependency @babel/core to v7.28.4 ([#233](https://github.com/christophehurpeau/alouette/issues/233)) ([08a4cf5](https://github.com/christophehurpeau/alouette/commit/08a4cf5a03c25a62c20dfdf4edf197775467a0f3))

## [5.1.1](https://github.com/christophehurpeau/alouette/compare/alouette-icons@5.1.0...alouette-icons@5.1.1) (2025-09-08)

### Bug Fixes

* **deps:** update babel monorepo to v7.28.3 ([#219](https://github.com/christophehurpeau/alouette/issues/219)) ([d7284a7](https://github.com/christophehurpeau/alouette/commit/d7284a75adbb8c8b1c7f619807d75993ff0f93d9))

## [5.1.0](https://github.com/christophehurpeau/alouette/compare/alouette-icons@5.0.0...alouette-icons@5.1.0) (2025-07-09)

### Features

* better nextjs support ([d96fb37](https://github.com/christophehurpeau/alouette/commit/d96fb3706357656b95420a7e6c6e77f8c94989a4))
* update babel ([2d1f630](https://github.com/christophehurpeau/alouette/commit/2d1f6301b7c716d32df7969bb14a8a61facc6d9d))

## [5.0.0](https://github.com/christophehurpeau/alouette/compare/alouette-icons@4.0.3...alouette-icons@5.0.0) (2025-06-29)

### ⚠ BREAKING CHANGES

* update to react 19, typography changes and add native storybook

### Features

* update dependencies ([27d1465](https://github.com/christophehurpeau/alouette/commit/27d146549419358385e1a5d6bab79c426269e542))
* update to react 19, typography changes and add native storybook ([87cc3a9](https://github.com/christophehurpeau/alouette/commit/87cc3a99e295d7a47e90c04d68dfb2aecc79430f))

## [4.0.3](https://github.com/christophehurpeau/alouette/compare/alouette-icons@4.0.2...alouette-icons@4.0.3) (2025-02-15)

Note: no notable changes


## [4.0.2](https://github.com/christophehurpeau/alouette/compare/alouette-icons@4.0.1...alouette-icons@4.0.2) (2025-02-09)

### Bug Fixes

* node web condition ([e70b163](https://github.com/christophehurpeau/alouette/commit/e70b163264812f6011333d131aad792ae7976ca5))

## [4.0.1](https://github.com/christophehurpeau/alouette/compare/alouette-icons@4.0.0...alouette-icons@4.0.1) (2025-02-02)

Note: no notable changes


## 4.0.0 (2025-02-01)

### ⚠ BREAKING CHANGES

* drop node 18

### Features

* alouette-icons ([924eb6d](https://github.com/christophehurpeau/alouette/commit/924eb6da66cb9689cfc1bb390a810167eb9b5d87))
* build alouette-icons for node (web and react-native) for unit testing or SSR ([b772a51](https://github.com/christophehurpeau/alouette/commit/b772a51c0786c722f748f8d4c212d9225529e509))
* **deps:** update dependency @phosphor-icons/core to v2.1.1 ([#46](https://github.com/christophehurpeau/alouette/issues/46)) ([58ba6e0](https://github.com/christophehurpeau/alouette/commit/58ba6e0473f6a7362d19e21f9f71ca97b81933df))
* **deps:** update dependency react-native to v0.75.2 ([#61](https://github.com/christophehurpeau/alouette/issues/61)) ([09b2a47](https://github.com/christophehurpeau/alouette/commit/09b2a472ba642defe11ef3eee5ef546ff1bf633f))
* **deps:** update dependency react-native to v0.77.0 ([#68](https://github.com/christophehurpeau/alouette/issues/68)) ([577dc45](https://github.com/christophehurpeau/alouette/commit/577dc45287c344164317212198c6453d1bde1a74))
* improvements and new components ([335f060](https://github.com/christophehurpeau/alouette/commit/335f06086a3eae528e8f351ad6bf5b94cdc4c612))
* update dependencies and build cjs ([121ed87](https://github.com/christophehurpeau/alouette/commit/121ed8748bed730826d206160399af2f1eae63fa))

### Bug Fixes

* add react-native field in package.json ([f8bf639](https://github.com/christophehurpeau/alouette/commit/f8bf6390402c9a9c25979899781b7a849d04202d))
* fix dist for web ([43ddeaf](https://github.com/christophehurpeau/alouette/commit/43ddeaf1efc4989d56b248aa91aa667cdb418fa3))

### Miscellaneous Chores

* update dev dependencies and update to node 20 ([28885df](https://github.com/christophehurpeau/alouette/commit/28885dfe4fae18e4159ec3c9fab23a7fc738b6c0))

## 3.0.0 (2025-02-01)

### ⚠ BREAKING CHANGES

* drop node 18

### Features

* alouette-icons ([924eb6d](https://github.com/christophehurpeau/alouette/commit/924eb6da66cb9689cfc1bb390a810167eb9b5d87))
* build alouette-icons for node (web and react-native) for unit testing or SSR ([b772a51](https://github.com/christophehurpeau/alouette/commit/b772a51c0786c722f748f8d4c212d9225529e509))
* **deps:** update dependency @phosphor-icons/core to v2.1.1 ([#46](https://github.com/christophehurpeau/alouette/issues/46)) ([58ba6e0](https://github.com/christophehurpeau/alouette/commit/58ba6e0473f6a7362d19e21f9f71ca97b81933df))
* **deps:** update dependency react-native to v0.75.2 ([#61](https://github.com/christophehurpeau/alouette/issues/61)) ([09b2a47](https://github.com/christophehurpeau/alouette/commit/09b2a472ba642defe11ef3eee5ef546ff1bf633f))
* **deps:** update dependency react-native to v0.77.0 ([#68](https://github.com/christophehurpeau/alouette/issues/68)) ([577dc45](https://github.com/christophehurpeau/alouette/commit/577dc45287c344164317212198c6453d1bde1a74))
* improvements and new components ([335f060](https://github.com/christophehurpeau/alouette/commit/335f06086a3eae528e8f351ad6bf5b94cdc4c612))
* update dependencies and build cjs ([121ed87](https://github.com/christophehurpeau/alouette/commit/121ed8748bed730826d206160399af2f1eae63fa))

### Bug Fixes

* add react-native field in package.json ([f8bf639](https://github.com/christophehurpeau/alouette/commit/f8bf6390402c9a9c25979899781b7a849d04202d))
* fix dist for web ([43ddeaf](https://github.com/christophehurpeau/alouette/commit/43ddeaf1efc4989d56b248aa91aa667cdb418fa3))

### Miscellaneous Chores

* update dev dependencies and update to node 20 ([28885df](https://github.com/christophehurpeau/alouette/commit/28885dfe4fae18e4159ec3c9fab23a7fc738b6c0))

## [2.0.2](https://github.com/christophehurpeau/alouette/compare/alouette-icons@2.0.1...alouette-icons@2.0.2) (2024-12-05)

### Bug Fixes

* add react-native field in package.json ([f8bf639](https://github.com/christophehurpeau/alouette/commit/f8bf6390402c9a9c25979899781b7a849d04202d))

## [2.0.1](https://github.com/christophehurpeau/alouette/compare/alouette-icons@2.0.0...alouette-icons@2.0.1) (2024-12-05)

### Bug Fixes

* fix dist for web ([43ddeaf](https://github.com/christophehurpeau/alouette/commit/43ddeaf1efc4989d56b248aa91aa667cdb418fa3))

## [2.0.0](https://github.com/christophehurpeau/alouette/compare/alouette-icons@1.0.0...alouette-icons@2.0.0) (2024-12-03)

### ⚠ BREAKING CHANGES

* drop node 18

### Features

* update dependencies and build cjs ([121ed87](https://github.com/christophehurpeau/alouette/commit/121ed8748bed730826d206160399af2f1eae63fa))

### Miscellaneous Chores

* update dev dependencies and update to node 20 ([28885df](https://github.com/christophehurpeau/alouette/commit/28885dfe4fae18e4159ec3c9fab23a7fc738b6c0))

## 1.0.0 (2024-09-14)

### Features

* alouette-icons ([924eb6d](https://github.com/christophehurpeau/alouette/commit/924eb6da66cb9689cfc1bb390a810167eb9b5d87))
* **deps:** update dependency @phosphor-icons/core to v2.1.1 ([#46](https://github.com/christophehurpeau/alouette/issues/46)) ([58ba6e0](https://github.com/christophehurpeau/alouette/commit/58ba6e0473f6a7362d19e21f9f71ca97b81933df))
* **deps:** update dependency react-native to v0.75.2 ([#61](https://github.com/christophehurpeau/alouette/issues/61)) ([09b2a47](https://github.com/christophehurpeau/alouette/commit/09b2a472ba642defe11ef3eee5ef546ff1bf633f))
* improvements and new components ([335f060](https://github.com/christophehurpeau/alouette/commit/335f06086a3eae528e8f351ad6bf5b94cdc4c612))

