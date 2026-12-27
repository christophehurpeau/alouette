# Writing skills agents can actually use

The reader is an agent writing screens in someone's app, with the whole alouette
surface unknown to it and no time to browse. It sees skill **descriptions**
first (all of them sit in its context at once) and loads a **body** only after
choosing one. So the two are optimized for different things: descriptions for
_picking the right skill and the right component_, bodies for _writing a call
site that compiles, is accessible, and doesn't fight the design system_.

The spec's limits (1024-char description, 500-line SKILL.md) are a ceiling,
not a target. Passing validation is not the goal; being loaded at the
right moment and answering fast is.

## Descriptions

State **what each component is for**. Never enumerate props, variant values or
sizes: they are the fastest-rotting part of the text, they cost retrieval signal
against the words the agent's task actually contains, and the agent reads them
from the types once the skill is loaded.

Include, in this order:

1. The domain in the app's language ("Everything the user presses"), with the
   components it covers, each with a few words of purpose when its name does not
   say it.
2. `Load when …`, listing the task phrasings that should pull it in: the words a
   developer would use ("a tab bar, a section switcher, a breadcrumb trail"), not
   the component names again.
3. The neighbouring skill when the two get confused ("Form binding is
   alouette-forms").

How to choose between components, and the rules, belong to the body. Every
description sits in the app's context at each session: aim for 500 characters. One
that needs more is usually a skill covering two domains, or one leaking detail.

```
# Avoid — prop enumeration, no purpose, no trigger vocabulary
Message (requires accent + icon) and the presets InfoMessage…; size is sm/md/lg;
variant is surface (raised, default) | flat.

# Prefer — purpose, discriminator, trigger
Tell the user what happened, in place: InfoMessage, ConfirmationMessage,
WarningMessage and ErrorMessage banners, ConnectionState for the network… Load when
showing inline status, alerts, dismissible notices, connection status, or progress.
```

## Bodies

**The test, for every sentence: would an agent that never read it write different
code in the app? If not, it goes.** That an animation runs by itself, how a component
is built, or what it looks like changes no call site. A change to a component
therefore often needs no edit here at all; what a contributor to alouette must know
goes in `CLAUDE.md` or a comment.

A body earns its lines by carrying what the type signatures cannot:

- The **shortest correct call site** per component — copyable, no placeholder
  soup, real imports.
- **Rules a type can't express**: a required accessible name, an async
  lifecycle the component already owns, a platform difference the app has to handle.
- **Common Mistakes** as wrong/correct pairs, each with a severity and one sentence
  on what goes wrong. Only mistakes the body does not already prevent and the types
  do not already reject.
- **Cross-skill pointers**, one line each, where a neighbouring skill owns the
  answer ("A read-only section behind one edit button is `EditableSection`
  (alouette-data/SKILL.md), not a hand-built heading row on a bare surface").

Leave out:

- prop tables and variant matrices (the `.d.ts` is authoritative and current),
- internals: unexported components, hooks and contexts, file paths of the library,
  the libraries underneath, why it is built that way,
- appearance: pixel sizes, radii, shadows, which token paints what,
- behavior that needs nothing from the app: ARIA roles, focus moves, motion,
  safe-area arithmetic. At most "the keyboard is handled", where an agent would
  otherwise rebuild it,
- history: how the API used to look (it belongs to `alouette-migration`), and what an
  app did before a component or an option existed. Say what the option is for; warn
  only against a mistake a reader who knows the option could still make.

No `Source:` lines: the frontmatter `sources` drive the reconciliation, and the
reader cannot use them.

## References

Split when a topic is needed by _some_ tasks only, or when the SKILL.md is
crowding 500 lines (`skills-status.ts` prints the budget). Good splits are
task-shaped: `field-arrays-and-editable-rows.md`, `custom-palette.md`,
`choice-inputs.md`, `tokens.md`. A topic that is a domain of its own (the
application shell, menus, the raw controls under the form layer) is a new
skill instead, with its own description and triggers.

Splitting is not deleting. The parent keeps:

- the rule itself, in one or two sentences (an agent that never opens the
  reference must still not do the wrong thing), and
- a pointer where the detail used to be, phrased so it is obvious what is
  behind it: "Row `actions`, valid nesting roles and `href` routing: [references/pressable-surfaces.md](references/pressable-surfaces.md)".

The reference carries the depth: the full example, the prop-level nuance, the
edge cases, the platform-specific behaviour.

## Checklist

- Every sentence passes the test: without it, the app's code would differ.
- Description names the domain and triggers, around 500 characters.
- Each component has one copyable call site.
- Each Common Mistake has wrong, correct and why, and is said nowhere else.
- Anything only some tasks need lives in `references/`, with the rule still
  stated in the parent.
- Confusable components are separated by an explicit discriminator sentence.
- `node scripts/skills-status.ts` reports no invalid skill.
