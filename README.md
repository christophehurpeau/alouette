<h1 align="center">
  Alouette is a modern, customizable design system built on top of NativeWind v5. It provides a comprehensive set of components and tools to build consistent, accessible, and performant user interfaces for React and React Native applications.
</h1>

[![Coverage of alouette-monorepo](https://reviewtools.chapplications.com/api/badges/6b313f2ce85935b948faa2b1/coverage.svg?project=alouette-monorepo)](https://reviewtools.chapplications.com/repositories/6b313f2ce85935b948faa2b1)

<h3>📦 Packages</h3>

This repository is a monorepo using workspaces.

| Package                                                     | Version                                                                                                                                                | Description                                                                                    |
| ----------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------- |
| [alouette](packages/alouette)                               | <a href="https://npmjs.org/package/alouette"><img src="https://img.shields.io/npm/v/alouette.svg?style=flat-square"></a>                               | A modern, customizable design system built on top of NativeWind v5 with configurable defaults  |
| [alouette-dnd](packages/alouette-dnd)                       | <a href="https://npmjs.org/package/alouette-dnd"><img src="https://img.shields.io/npm/v/alouette-dnd.svg?style=flat-square"></a>                       | Lists reordered by drag and drop for alouette, on web and native                               |
| [alouette-editor](packages/alouette-editor)                 | <a href="https://npmjs.org/package/alouette-editor"><img src="https://img.shields.io/npm/v/alouette-editor.svg?style=flat-square"></a>                 | Markdown and code editors for alouette, on CodeMirror                                          |
| [alouette-file-tree](packages/alouette-file-tree)           | <a href="https://npmjs.org/package/alouette-file-tree"><img src="https://img.shields.io/npm/v/alouette-file-tree.svg?style=flat-square"></a>           | A tree of files for alouette, on web and native                                                |
| [alouette-files](packages/alouette-files)                   | <a href="https://npmjs.org/package/alouette-files"><img src="https://img.shields.io/npm/v/alouette-files.svg?style=flat-square"></a>                   | File and image pickers for alouette, with a drop zone on web                                   |
| [alouette-icons](packages/alouette-icons)                   | <a href="https://npmjs.org/package/alouette-icons"><img src="https://img.shields.io/npm/v/alouette-icons.svg?style=flat-square"></a>                   | icons for alouette                                                                             |
| [alouette-install-skills](packages/alouette-install-skills) | <a href="https://npmjs.org/package/alouette-install-skills"><img src="https://img.shields.io/npm/v/alouette-install-skills.svg?style=flat-square"></a> | Links the AI agent skills of the alouette installed in the current project into .claude/skills |
| [alouette-markdown](packages/alouette-markdown)             | <a href="https://npmjs.org/package/alouette-markdown"><img src="https://img.shields.io/npm/v/alouette-markdown.svg?style=flat-square"></a>             | Markdown rendered with alouette components, on web and native                                  |
| [docs-site](packages/docs-site)                             |                                                                                                                                                        | Documentation site of alouette: Rspress with a theme built with alouette                       |
| [expo-demo-app](packages/expo-demo-app)                     |                                                                                                                                                        |
| [storybook-native-app](packages/storybook-native-app)       |                                                                                                                                                        |

## 🤖 Using an AI agent?

alouette ships skills that teach AI coding agents how to use the design
system correctly. If you use an AI agent, run from your project root:

```bash
pnpm exec alouette-install-skills
npx --no alouette-install-skills   # npm: fails instead of downloading when alouette is not installed
yarn alouette-install-skills
```

This symlinks the skills of your installed alouette into `.claude/skills/` in
your project.

## 🤝 Contributing

We welcome contributions! Here's how you can help:

### Prerequisites

- Node.js >= 20.9.0 (includes Corepack for package management)

### Development Setup

1. Enable Corepack (if not already enabled):

```bash
corepack enable
```

2. Clone and install dependencies:

```bash
git clone https://github.com/christophehurpeau/alouette.git
cd alouette
pnpm install
```

3. Start Storybook:

```bash
pnpm storybook
```

### Development Workflow

1. Create a feature branch: `git checkout -b feature/amazing-feature`
2. Make your changes
3. Run tests: `pnpm test`
4. Run linting: `pnpm lint`
5. Submit a PR

### Build Commands

- `pnpm build`: Build all packages
- `pnpm test`: Run tests
- `pnpm lint`: Run linting
- `pnpm storybook`: Start Storybook development server

## 📄 License

ISC © [Christophe Hurpeau](https://christophe.hurpeau.com)
