# Contributing

Thank you for helping. Bug reports, ideas and pull requests are all welcome.

## Setup

```bash
npm install
npm run dev        # the playground: editor, HTML preview, text and JSON
```

Before opening a pull request, all three must pass (CI runs them):

```bash
npm run typecheck
npm test
npm run build
```

## How the code is laid out

| Path | What it is |
|---|---|
| `src/blocks.ts` | The block types, defaults and validation |
| `src/render.ts` | Blocks to email HTML and plain text |
| `src/editor/` | The React editor: canvas, palette, settings, drag and drop, the `useBlockEditor` hook |
| `src/styles.css` | All editor styles, themed with `--enb-*` variables |
| `fixtures/` | Reference output and the field list, shared with other renderers |
| `test/` | Vitest and Testing Library |
| `playground/` | The `npm run dev` page |

## Rules for changes

- **The HTML must stay email-safe.** Tables for layout, inline styles, no scripts, no `<style>`, no classes, every piece of text escaped. `test/render.test.ts` checks this.
- **A change to the output is a change to `fixtures/render.json`.** Other renderers (Sendfern's Python server, for one) test against it, so say in the pull request when the output changes. A new block type also goes into `BLOCK_FIELDS` and `fixtures/schema.json`.
- **No network requests and no backend assumptions.** Upload, save and send stay callbacks.
- **Keep it accessible.** Every control has a label, the canvas works from the keyboard, and drag and drop has screen reader announcements.
- **Dependencies:** explain in the pull request why a new one is needed.

## Releases

Versions follow semantic versioning. A new block type or option is a minor release; a change that breaks stored blocks or the component API is a major one. Each release has an entry in `CHANGELOG.md`.

## Reporting bugs

Open an issue with the steps, what you expected and what happened. For rendering bugs, include the blocks JSON and the email client.

## License

By contributing, you agree that your contributions are licensed under the MIT License.
