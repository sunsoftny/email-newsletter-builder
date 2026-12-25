# Changelog

## 2.6.0

- **Four new blocks.** `list` (bulleted or numbered, up to 20 items with inline formatting), `quote` (italic text with a rule on the left and an optional "— who said it"), `video` (a thumbnail that links to the video, with "Watch the video" under it; YouTube links bring their own thumbnail, see `youtubeThumbnail`) and `menu` (a row of up to 8 text links, such as a header menu). All four take a box (`background` and `padding`) and have plain-text versions. Email can't play video, which is why the video block links out, as every email builder does.
- **Text alignment.** Headings and text take `align`: `left` (the default, stored as no field), `center` or `right`.
- **Duplicate a block.** A Duplicate button on the selected block, and Ctrl/Cmd + D. The footer can't be duplicated. `useBlockEditor` has `duplicateBlock(i)` and `insertBlocks(blocks)`.
- **Saved sections.** `savedSections`, `onSaveSection` and `onDeleteSection` on `NewsletterEditor`: "Save as section" on the selected block, and a Saved sections list to insert from. The host stores them. `SavedSections` and `SaveSection` are exported for your own layout.
- List items in the settings panel can be reordered with up and down buttons.

Stored blocks from 2.5 render exactly as before (the earlier cases in `fixtures/render.json` are unchanged).

## 2.5.0

- **Block background and padding.** Headings, text, images, buttons, two columns and social links take an optional `background` and `padding` (0 to 48 px, 16 by default with a background), which put the block in a box with rounded corners. Backgrounds must be light (the same rule as button text colour), so the email's dark text stays readable. Images and columns in a box fit the width inside its padding, for Outlook too, so two columns still sit side by side. The editor has a Box section: five light swatches, a hex field that refuses dark colours, a padding slider and "No background". Blocks without these fields render exactly as before.

## 2.4.0

- **Starting layouts.** `LAYOUTS` has six newsletters to begin from: Blank, Simple (the same as `STARTER`), Product update, Monthly digest, Announcement and Event invitation. `LayoutPicker` shows them as a grid with a sketch of each and returns a copy of the one picked. The playground has a Layouts tab.
- **Fix: centred buttons are centred everywhere.** A button with `align: "center"` rendered `align="center"` but also an inline `margin:8px 0 20px 0`, which put it back on the left in browser-based email apps (Apple Mail, Gmail on the web, phone apps); only Outlook for Windows centred it. Its margin is now `8px auto 20px auto`. Left and full-width buttons are unchanged (see the `buttons` case in `fixtures/render.json`).

## 2.3.0

- **Bold, italic and links in text.** Text blocks and column text take `**bold**`, `*italic*` and `[label](https://link)`, rendered as `<strong>`, `<em>` and links. The editor has Bold, Italic and Link buttons and Ctrl/Cmd + B, I and K; with nothing selected they insert a placeholder to type over. Markup that is not well formed stays as typed, and the plain-text version drops the markers and spells links out as `label (url)`.
- **Image width and alignment.** Image blocks take an optional `width` (80 to 536 px) and `align` (`left` or `center`), set with a slider and Left/Center in the editor. A narrower image still shrinks on phones, and when it has a link only the image is clickable.
- **Possible change to existing emails:** text that already contained well-formed markup, such as `**word**` or `[label](https://…)`, now renders formatted. Images without a `width` render exactly as before.

## 2.2.0

- **Two columns stack on phones.** Each column is now an inline block at most half the content width, so the two sit side by side on desktop and the second wraps under the first on a narrow screen. No `<style>` or media queries, so it works in clients that strip them. Outlook for Windows, which ignores `max-width`, gets a fixed two-cell table inside `<!--[if mso]>` comments and looks as before.
- The HTML for `columns` blocks changes (see `fixtures/render.json`); every other block renders exactly as in 2.1.

## 2.1.0

- **Social links block** (`social`): up to 8 links to Facebook, Instagram, LinkedIn, X, YouTube, TikTok, GitHub or a website, rendered as a row of named links ("Instagram · LinkedIn · X"), left or centred. Text links rather than icons, so they show with images off and read well in screen readers. In the plain-text version, one "Network: URL" line each.
- `SOCIAL_NETWORKS`, `SOCIAL_LABELS` and `MAX_SOCIAL_LINKS` are exported.
- Fixed: clicking a palette block or "Add block" with nothing selected added it after the footer in the stored order (the canvas still showed the footer last). New blocks now always go above the footer, as dragging already did.

Stored blocks from 2.0 render exactly as before.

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
