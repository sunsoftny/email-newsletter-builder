# Changelog

## 2.0.0

A rewrite: a block-based editor with an email-safe renderer. Nothing from 1.x carries over; 1.x stays on the `v1` branch and as `email-newsletter-builder@1`.

- Eight block types (heading, text, image, button, two columns, divider, spacer, footer) stored as plain JSON.
- `renderHtml` and `renderText`: table layout, inline styles, escaped text, `{{variables}}` kept, an unsubscribe link in every footer.
- `validateBlocks`, with the same rules and messages as Sendfern's server.
- `NewsletterEditor`, or the parts (`useBlockEditor`, `Canvas`, `Palette`, `BlockSettings`, `Variables`, `BuilderDnd`) for your own layout.
- Drag and drop on dnd-kit, keyboard control, undo and redo, variable insertion at the cursor.
- Theming through `--enb-*` CSS variables.
- `email-newsletter-builder/render`: the model and renderer without React.
- `fixtures/render.json` and `fixtures/schema.json` for testing other renderers.

Older entries: see the [`v1` branch](https://github.com/sunsoftny/email-newsletter-builder/blob/v1/CHANGELOG.md).
