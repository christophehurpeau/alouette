<h1 align="center">
  alouette-install-skills
</h1>

<p align="center">
  Links the AI agent skills of the alouette installed in the current project into .claude/skills
</p>

Do not install this package. The command ships with
[alouette](https://npmjs.org/package/alouette): run it with your package
manager's local runner, from the project root.

```bash
pnpm exec alouette-install-skills
npx --no alouette-install-skills
yarn alouette-install-skills
```

This package only holds the name, so that `npx alouette-install-skills` never
downloads an unrelated package. When run, it delegates to the alouette resolved
from the current directory, and fails if there is none.
