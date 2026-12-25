# email-newsletter-builder

A block-based newsletter editor for React, and a renderer that turns the blocks into email HTML that works in Gmail, Outlook and Apple Mail.

- **Blocks, not free-form HTML.** A newsletter is a list of blocks (heading, text, image, button, two columns, list, quote, video, menu, social links, divider, spacer, footer), stored as plain JSON.
- **Email-safe output.** `renderHtml` builds a 600px table layout with inline styles only: no scripts, no `<style>`, no classes. Every piece of text is escaped. Two-column blocks stack on phones without media queries.
- **Drag and drop, keyboard and undo.** Drag blocks from the palette or reorder them by their grip. Arrow keys, Alt+arrows, Delete and Ctrl/Cmd+Z work too, and Ctrl/Cmd + B, I and K format text.
- **Personalisation.** `{{first_name}}`, `{{email}}` and other variables pass through the renderer untouched, for your sending service to fill in per contact.
- **Bring your own backend.** Image upload, saving and sending are callbacks; the package makes no network requests.
- **Renders anywhere.** The renderer has no React dependency and runs in Node, edge runtimes and the browser.

It is the editor behind [Sendfern](https://sendfern.com)'s newsletters.

> Version 2 is a rewrite. Version 1 (a different, Redux-based editor) lives on the [`v1` branch](https://github.com/sunsoftny/email-newsletter-builder/tree/v1) and stays installable as `email-newsletter-builder@1`.

## Install

```bash
npm install email-newsletter-builder
```

React 18.2 or later is required.

## Quick start

```tsx
"use client";

import { useState } from "react";
import { NewsletterEditor, renderHtml, renderText, STARTER, type Block } from "email-newsletter-builder";
import "email-newsletter-builder/styles.css";

export function NewsletterPage() {
  const [blocks, setBlocks] = useState<Block[]>(STARTER);

  return (
    <div style={{ height: 720 }}>
      <NewsletterEditor
        defaultValue={blocks}
        onChange={setBlocks}
        onUploadImage={async (file) => {
          const body = new FormData();
          body.append("file", file);
          const res = await fetch("/api/images", { method: "POST", body });
          return (await res.json()).url; // a public https URL
        }}
      />
      <button onClick={() => save({ blocks, html: renderHtml(blocks, "Preview text"), text: renderText(blocks) })}>
        Save
      </button>
    </div>
  );
}
```

Store the blocks. Render the HTML when you send, or when you save, as you prefer.

## Rendering on a server

`email-newsletter-builder/render` has the model, validation and renderer without React:

```ts
import { renderHtml, renderText, validateBlocks } from "email-newsletter-builder/render";

const problem = validateBlocks(body.blocks);
if (problem) return error(400, `blocks[${problem.index}].${problem.field}: ${problem.message}`);

const html = renderHtml(body.blocks, body.previewText);
const text = renderText(body.blocks);
```

Always validate blocks that come from a browser before rendering them.

The HTML contains `{{unsubscribe_url}}` in its footer, plus any variables the author typed. Replace them per recipient, escaping the values you insert.

## Blocks

| Type | Fields |
|---|---|
| `heading` | `text` (required, up to 200 characters), `level` (1 or 2), `align` (`left`, the default, `center` or `right`) |
| `text` | `text` (required, up to 5,000), with inline formatting (below); `align` as for headings |
| `image` | `url` (required, http or https), `alt`, `link` (URL or `null`), `width` (80 to 536 px; 536, the full column, by default), `align` (`left` or `center`, the default; for narrower images) |
| `button` | `label` (required, up to 100), `url` (required), `color` (`#rrggbb`), `align` (`left`, `center` or `full`), `radius` (0 to 24) |
| `columns` | `columns`: exactly two `{ heading?, text? }`; `text` takes inline formatting. Side by side on desktop, stacked on phones |
| `social` | `links`: 1 to 8 `{ network, url }`, where `network` is `facebook`, `instagram`, `linkedin`, `x`, `youtube`, `tiktok`, `github` or `website`; `align` (`left` or `center`, the default). Rendered as a row of named links |
| `list` | `items`: 1 to 20 strings (up to 500 each, with inline formatting); `style` (`bullet`, the default, or `number`) |
| `quote` | `text` (required, up to 2,000, with inline formatting), `cite` (up to 200), shown as "— cite" under it |
| `video` | `url` (required); `thumbnail` (an image URL; may be left out for YouTube links, whose own thumbnail is used); `alt` (up to 300, "Play the video" by default). Email can't play video, so the thumbnail links to it with "Watch the video" underneath |
| `menu` | `links`: 1 to 8 `{ label, url }` (label 1 to 40 characters); `align` (`left` or `center`, the default). A row of links, such as a header menu |
| `divider` | none |
| `spacer` | `height` (4 to 120) |
| `footer` | `text`, `address`. The unsubscribe link is always added; without a footer block a standard one is used |

Headings, text, images, buttons, two columns, lists, quotes, videos, menus and social links also take `background` (a light `#rrggbb`, so the dark text stays readable) and `padding` (0 to 48 px; 16 by default when there is a background). Either one puts the block in a box: images and columns fit the width inside the padding. `BOX_COLORS` lists the light tints the editor offers.

A newsletter has at most 60 blocks. Line breaks in text are kept.

### Inline formatting

Text blocks, column text, list items and quotes take `**bold**`, `*italic*` and `[label](https://link)`. Bold and italic can hold a link; nothing else nests. Markup that is not well formed is shown as typed: a marker next to a space (`5 * 3`), across a line break, or a link that is not http(s). Headings, button labels and the footer stay plain. In the plain-text version the markers are dropped and links are written as `label (https://link)`.

In the editor, select text and use the Bold, Italic and Link buttons, or Ctrl/Cmd + B, I and K. A link selects its `https://` so you can paste the address over it.

## Starting layouts

`LAYOUTS` holds six newsletters to start from: Blank, Simple (the same blocks as `STARTER`), Product update, Monthly digest, Announcement and Event invitation. Each is `{ id, name, description, blocks }`. `LayoutPicker` shows them as a grid, each with a small sketch of its blocks, and hands back a copy of the one picked:

```tsx
import { LayoutPicker, NewsletterEditor, type Block } from "email-newsletter-builder";

function NewNewsletter() {
  const [blocks, setBlocks] = useState<Block[] | null>(null);
  if (!blocks) return <LayoutPicker onPick={(layout) => setBlocks(layout.blocks)} />;
  return <NewsletterEditor defaultValue={blocks} onChange={setBlocks} />;
}
```

Pass `layouts` to offer your own set. Buttons in a layout start with `https://` as their link, so `blockProblem` asks for the real address before the newsletter can be saved. `LAYOUTS` is also exported from `email-newsletter-builder/render`.

## Building your own layout

`NewsletterEditor` is the whole editor in one component. To lay it out yourself (your own panels, your own form controls around it), compose the parts:

```tsx
import {
  BlockSettings, BuilderDnd, Canvas, InsertProvider, Palette, Variables, useBlockEditor,
} from "email-newsletter-builder";

function MyEditor({ initial, onChange }) {
  const editor = useBlockEditor({ initial, onChange, notify: (message) => toast(message) });
  return (
    <BuilderDnd blocks={editor.blocks} onDropNew={editor.insertBlock} onReorder={editor.reorder}>
      <Palette onInsert={(type) => editor.insertBlock(type)} />
      <Variables />
      <Canvas
        blocks={editor.blocks}
        selected={editor.selected}
        onSelect={editor.setSelected}
        onChange={editor.updateBlock}
        onMove={editor.moveBlock}
        onDelete={editor.deleteBlock}
        onKeyDown={editor.onCanvasKey}
        firstName="Jane"
      />
      {editor.selectedBlock && (
        <BlockSettings block={editor.selectedBlock} onChange={(b, merge) => editor.updateBlock(editor.selected!, b, merge)} />
      )}
    </BuilderDnd>
  );
}

// Wrap it once so the variable buttons know where to insert:
<InsertProvider><MyEditor initial={blocks} onChange={setBlocks} /></InsertProvider>
```

`editor.duplicateBlock(i)` copies a block (the Canvas shows a Duplicate button when given `onDuplicate`, and Ctrl/Cmd + D does it from the keyboard); `editor.insertBlocks(blocks)` inserts several at once.

### Saved sections

Let people keep blocks for reuse (a header, a sign-off). You store them; the editor lists, inserts and saves:

```tsx
<NewsletterEditor
  savedSections={sections}                        // { id, name, blocks }[]
  onSaveSection={async (name, blocks) => setSections(await api.saveSection(name, blocks))}
  onDeleteSection={async (section) => setSections(await api.deleteSection(section.id))}
/>
```

"Save as section" appears under the selected block's settings. Inserting a section adds copies of its blocks after the selection (a footer in it is skipped). In your own layout, use `SavedSections` and `SaveSection` with `editor.insertBlocks`.

`useInsertable(onChange)` makes your own inputs (a subject line, say) targets for the variable buttons too.

## Theming

The editor around the email uses CSS variables. Set them on any ancestor:

```css
.my-app {
  --enb-font: "Inter", sans-serif;
  --enb-text: #1f2328;
  --enb-text-muted: #59636e;
  --enb-bg: #ffffff;
  --enb-bg-subtle: #f6f8fa;
  --enb-border: #d1d9e0;
  --enb-accent: #1d7f53;
  --enb-radius: 6px;
}
```

The full list is at the top of [`src/styles.css`](src/styles.css). The email itself keeps fixed colours, because it shows what recipients see.

## Other renderers

[`fixtures/render.json`](fixtures/render.json) lists blocks with the exact HTML and text they must produce, and [`fixtures/schema.json`](fixtures/schema.json) lists every block type and field. A renderer in another language can test against both; Sendfern's Python server does.

## Development

```bash
npm install
npm run dev        # playground at http://localhost:5173
npm test
npm run typecheck
npm run build
```

See [CONTRIBUTING.md](CONTRIBUTING.md).

## License

MIT
