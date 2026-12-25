// Blocks to email HTML and plain text.
//
// The output is built for email clients: table layout, 600px wide, inline
// styles only, no scripts. Every piece of text is escaped. `{{variables}}`
// pass through untouched, so a sending service can fill them in per contact
// (escaping the values it inserts).
//
// fixtures/render.json holds the reference output for a set of cases; any
// other renderer of these blocks (Sendfern's server, for one) can test
// against the same file.
import {
  isHttpUrl,
  isLightColor,
  youtubeThumbnail,
  BOXABLE,
  SOCIAL_LABELS,
  SOCIAL_NETWORKS,
  type Block,
  type Box,
  type ButtonBlock,
  type Column,
  type ColumnsBlock,
  type FooterBlock,
  type HeadingBlock,
  type ImageBlock,
  type ListBlock,
  type MenuBlock,
  type QuoteBlock,
  type SocialBlock,
  type VideoBlock,
  type SpacerBlock,
  type TextBlock,
} from "./blocks";

export const FONT = "-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif";
export const DEFAULT_FOOTER = "You are receiving this because you subscribed.";

const ENTITIES: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#x27;" };

/** Escapes &, <, >, " and ' for use in HTML text and attribute values. */
export function escapeHtml(text: string): string {
  return text.replace(/[&<>"']/g, (c) => ENTITIES[c]);
}

/** Escaped, with line breaks kept. */
const e = (text: string | undefined | null) => escapeHtml(text || "").replaceAll("\n", "<br>");

// Validate blocks before rendering them (validateBlocks). As a second line of
// defence, the renderer itself only ever writes allowed values into tag names,
// styles and links: anything else falls back to the default, or is dropped.
const hex = (v: unknown, fallback: string) => (typeof v === "string" && /^#[0-9a-fA-F]{6}$/.test(v) ? v : fallback);
const int = (v: unknown, min: number, max: number, fallback: number) =>
  typeof v === "number" && Number.isInteger(v) && v >= min && v <= max ? v : fallback;
const link = (v: unknown) => (typeof v === "string" && isHttpUrl(v) ? v : null);

/** Dark text on light backgrounds, white on dark ones. */
export function textColorFor(background: string): string {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(background.slice(i, i + 2), 16));
  return 0.299 * r + 0.587 * g + 0.114 * b > 160 ? "#0e0e11" : "#ffffff";
}

// A block in a box (it has a background or padding) is drawn without its own
// outer margin, and images and columns fit the width inside the padding.
// `pad` is the box's padding, or null for a block that is not in a box.
type Pad = number | null;
const FULL_WIDTH = 536; // inside the card's 32px padding
/** `boxed` outer margin, or the block's usual one. */
const outer = (pad: Pad, usual: string) => (pad === null ? usual : "0");

/** The text-align style for a heading or text block; nothing for the default, left. */
const alignStyle = (b: HeadingBlock | TextBlock) => (b.align === "center" || b.align === "right" ? `text-align:${b.align};` : "");

function heading(b: HeadingBlock, pad: Pad) {
  const level = b.level === 2 ? 2 : 1;
  const [size, line, top] = level === 1 ? [22, 30, 0] : [17, 24, 8];
  const tag = `h${level}`;
  return `<${tag} style="margin:${outer(pad, `${top}px 0 12px 0`)};font-size:${size}px;line-height:${line}px;font-weight:600;color:#0e0e11;${alignStyle(b)}">${e(b.text)}</${tag}>`;
}

// Inline formatting in text blocks and column text: **bold**, *italic* and
// [label](https://link). Markup that is not well formed stays as typed: a
// marker next to a space, a line break inside, or a link that is not http(s).
// Bold and italic may hold links; nothing else nests. Sendfern's Python
// renderer uses the same pattern, and fixtures/render.json checks both agree.
const LINK = String.raw`\[([^\[\]\n]+)\]\((https?://[^ \t\r\n<>"'{}()]+)\)`;
const INNER = String.raw`([^ \t\r\n*](?:[^*\n]*[^ \t\r\n*])?)`;
const INLINE = new RegExp(String.raw`${LINK}|\*\*${INNER}\*\*|\*${INNER}\*`, "g");
const LINKS = new RegExp(LINK, "g");

type Token = RegExpMatchArray;

function format(text: string, pattern: RegExp, token: (m: Token) => string) {
  let out = "";
  let at = 0;
  for (const m of text.matchAll(pattern)) {
    out += e(text.slice(at, m.index)) + token(m);
    at = m.index! + m[0].length;
  }
  return out + e(text.slice(at));
}

const anchor = (m: Token) => `<a href="${escapeHtml(m[2])}" style="color:#2a64e0;text-decoration:underline;">${e(m[1])}</a>`;

/** Escaped text with its inline formatting as HTML. */
function rich(text: string | undefined) {
  return format(text || "", INLINE, (m) => {
    if (m[2]) return anchor(m);
    const [tag, inner] = m[3] !== undefined ? ["strong", m[3]] : ["em", m[4]];
    return `<${tag}>${format(inner, LINKS, anchor)}</${tag}>`;
  });
}

/** Inline formatting for the text version: markers dropped, links as "label (url)". */
function plainText(text: string | undefined) {
  const spell = (label: string, url: string) => `${label} (${url})`;
  return (text || "").replace(INLINE, (_, label: string, url: string | undefined, bold: string | undefined, italic: string) =>
    url ? spell(label, url) : (bold ?? italic).replace(LINKS, (_m, l: string, u: string) => spell(l, u)),
  );
}

function text(b: TextBlock, pad: Pad) {
  return `<p style="margin:${outer(pad, "0 0 16px 0")};${alignStyle(b)}">${rich(b.text)}</p>`;
}

function image(b: ImageBlock, pad: Pad) {
  // Full width (536px, less any box padding) unless a narrower width is set; a
  // narrower image is centred, or left-aligned, and shrinks with the screen.
  const room = FULL_WIDTH - 2 * (pad ?? 0);
  const width = Math.min(int(b.width, 80, 536, 536), room);
  const align = b.align === "left" ? "left" : "center";
  const narrow = width !== room;
  const margin = narrow ? (align === "left" ? "margin:0;" : "margin:0 auto;") : "";
  let img =
    `<img src="${escapeHtml(link(b.url) ?? "")}" alt="${escapeHtml(b.alt ?? "")}" width="${width}" ` +
    `style="display:block;width:100%;max-width:${width}px;height:auto;border:0;border-radius:6px;${margin}">`;
  const href = link(b.link);
  // Only the image is clickable, not the space beside a narrow one.
  if (href) img = `<a href="${escapeHtml(href)}" style="display:${narrow ? "inline-block" : "block"};">${img}</a>`;
  const td = narrow ? `<td align="${align}" style="padding:0;">` : '<td style="padding:0;">';
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:${outer(pad, "0 0 16px 0")};"><tr>${td}${img}</td></tr></table>`;
}

function button(b: ButtonBlock, pad: Pad) {
  const color = hex(b.color, "#2a64e0");
  const align = b.align ?? "left";
  const radius = int(b.radius, 0, 24, 6);
  const full = align === "full";
  const centre = align === "center"; // align="center" for Outlook, auto margins for everything else
  const anchor =
    `<a href="${escapeHtml(link(b.url) ?? "#")}" style="display:${full ? "block" : "inline-block"};` +
    `padding:11px 20px;font-family:${FONT};font-size:15px;font-weight:600;` +
    `color:${textColorFor(color)};text-decoration:none;text-align:center;">${e(b.label)}</a>`;
  const width = full ? ' width="100%"' : "";
  const side = centre ? "auto" : "0";
  const margin = pad === null ? `8px ${side} 20px ${side}` : centre ? "0 auto" : "0";
  return (
    `<table role="presentation" cellpadding="0" cellspacing="0"${width} ` +
    `align="${centre ? "center" : "left"}" style="margin:${margin};">` +
    `<tr><td style="background:${color};border-radius:${radius}px;">${anchor}</td></tr></table>` +
    '<div style="clear:both;line-height:0;font-size:0;">&nbsp;</div>'
  );
}

// Two columns side by side on desktop, stacked on a phone, without CSS: each
// column is an inline block at most half the 534px content width (536 less the
// card border), so the second wraps under the first when the screen is
// narrower. Outlook for Windows ignores max-width, so it gets a fixed two-cell
// table inside conditional comments.
const msoCell = (col: number) => `<td width="${col}" valign="top" style="padding:0;">`;
const MSO_CLOSE = "<!--[if mso]></td></tr></table><![endif]-->";

function column(c: Column, col: number) {
  const content =
    (c.heading ? `<p style="margin:0 0 6px 0;font-weight:600;color:#0e0e11;">${e(c.heading)}</p>` : "") +
    (c.text ? `<p style="margin:0;">${rich(c.text)}</p>` : "");
  return (
    `<div style="display:inline-block;width:100%;max-width:${col}px;vertical-align:top;font-size:15px;line-height:24px;">` +
    '<table role="presentation" width="100%" cellpadding="0" cellspacing="0">' +
    `<tr><td style="padding:0 16px 12px 0;">${content}</td></tr></table></div>`
  );
}

function columns(b: ColumnsBlock, pad: Pad) {
  const col = 266 - (pad ?? 0); // 266 fits two side by side in the card; a box takes its padding off each
  const [first, second] = [0, 1].map((i) => column((Array.isArray(b.columns) && b.columns[i]) || {}, col));
  const msoOpen = `<!--[if mso]><table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>${msoCell(col)}<![endif]-->`;
  const msoNext = `<!--[if mso]></td>${msoCell(col)}<![endif]-->`;
  return (
    `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:${outer(pad, "0 0 4px 0")};">` +
    '<tr><td style="padding:0;font-size:0;line-height:0;text-align:left;">' +
    `${msoOpen}${first}${msoNext}${second}${MSO_CLOSE}</td></tr></table>`
  );
}

/** The links that can be shown: a known network and an http(s) URL. */
function socialLinks(b: SocialBlock) {
  if (!Array.isArray(b.links)) return [];
  return b.links.flatMap((l) => {
    const href = link(l?.url);
    return href && (SOCIAL_NETWORKS as readonly unknown[]).includes(l.network) ? [{ label: SOCIAL_LABELS[l.network], href }] : [];
  });
}

function social(b: SocialBlock, pad: Pad) {
  const align = b.align === "left" ? "left" : "center";
  const links = socialLinks(b)
    .map(({ label, href }) => `<a href="${escapeHtml(href)}" style="color:#33343a;font-weight:600;text-decoration:underline;">${label}</a>`)
    .join('<span style="color:#b8b9c2;">&nbsp;&middot;&nbsp;</span>');
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:${outer(pad, "0 0 16px 0")};"><tr><td align="${align}" style="padding:0;font-size:14px;line-height:20px;">${links}</td></tr></table>`;
}

function quote(b: QuoteBlock, pad: Pad) {
  const cite = b.cite ? `<p style="margin:8px 0 0 0;font-size:13px;line-height:20px;color:#6c6d77;">&mdash; ${e(b.cite)}</p>` : "";
  return (
    `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:${outer(pad, "0 0 16px 0")};">` +
    '<tr><td style="padding:4px 0 4px 16px;border-left:3px solid #d4d4d8;">' +
    `<p style="margin:0;font-size:17px;line-height:26px;font-style:italic;color:#0e0e11;">${rich(b.text)}</p>${cite}</td></tr></table>`
  );
}

const listItems = (b: ListBlock) => (Array.isArray(b.items) ? b.items.filter((i): i is string => typeof i === "string") : []);

function list(b: ListBlock, pad: Pad) {
  const tag = b.style === "number" ? "ol" : "ul";
  const items = listItems(b).map((item) => `<li style="margin:0 0 6px 0;">${rich(item)}</li>`).join("");
  return `<${tag} style="margin:${outer(pad, "0 0 16px 0")};padding:0 0 0 24px;">${items}</${tag}>`;
}

function video(b: VideoBlock, pad: Pad) {
  // The thumbnail, full width, links to the video; a text link under it says what it is.
  const room = FULL_WIDTH - 2 * (pad ?? 0);
  const url = escapeHtml(link(b.url) ?? "#");
  const thumb = escapeHtml(link(b.thumbnail) ?? youtubeThumbnail(b.url) ?? "");
  const alt = escapeHtml(b.alt || "Play the video");
  return (
    `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:${outer(pad, "0 0 16px 0")};">` +
    `<tr><td style="padding:0;"><a href="${url}" style="display:block;">` +
    `<img src="${thumb}" alt="${alt}" width="${room}" ` +
    `style="display:block;width:100%;max-width:${room}px;height:auto;border:0;border-radius:6px;"></a></td></tr>` +
    '<tr><td align="center" style="padding:8px 0 0 0;font-size:14px;line-height:20px;">' +
    `<a href="${url}" style="color:#2a64e0;font-weight:600;text-decoration:underline;">&#9654;&nbsp;Watch the video</a></td></tr></table>`
  );
}

/** The links that can be shown: a label and an http(s) URL. */
function menuLinks(b: MenuBlock) {
  if (!Array.isArray(b.links)) return [];
  return b.links.flatMap((l) => {
    const href = link(l?.url);
    return href && typeof l.label === "string" && l.label.trim() ? [{ label: l.label, href }] : [];
  });
}

function menu(b: MenuBlock, pad: Pad) {
  const align = b.align === "left" ? "left" : "center";
  const links = menuLinks(b)
    .map(({ label, href }) => `<a href="${escapeHtml(href)}" style="color:#33343a;font-weight:600;text-decoration:none;">${e(label)}</a>`)
    .join('<span style="color:#b8b9c2;">&nbsp;&nbsp;|&nbsp;&nbsp;</span>');
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:${outer(pad, "0 0 16px 0")};"><tr><td align="${align}" style="padding:0;font-size:14px;line-height:20px;">${links}</td></tr></table>`;
}

function divider() {
  return '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:8px 0 24px 0;"><tr><td style="border-top:1px solid #e4e4e7;font-size:0;line-height:0;">&nbsp;</td></tr></table>';
}

function spacer(b: SpacerBlock) {
  const h = int(b.height, 4, 120, 24);
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td style="height:${h}px;font-size:0;line-height:0;">&nbsp;</td></tr></table>`;
}

/** The block's box: its background (only a light one) and padding, or null when it has none. */
function box(b: Block): { background: string | null; pad: number } | null {
  if (!BOXABLE.includes(b.type)) return null;
  const { background, padding } = b as Box;
  const bg = isLightColor(background) ? background : null;
  const pad = int(padding, 0, 48, -1);
  if (!bg && pad < 0) return null;
  return { background: bg, pad: pad < 0 ? 16 : pad };
}

function body(b: Block): string {
  const boxed = box(b);
  const inner = content(b, boxed ? boxed.pad : null);
  if (!boxed) return inner;
  const { background, pad } = boxed;
  const bg = background ? ` bgcolor="${background}"` : "";
  const style = `padding:${pad}px;` + (background ? `background:${background};border-radius:6px;` : "");
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 16px 0;"><tr><td${bg} style="${style}">${inner}</td></tr></table>`;
}

function content(b: Block, pad: Pad): string {
  switch (b.type) {
    case "heading":
      return heading(b, pad);
    case "text":
      return text(b, pad);
    case "image":
      return image(b, pad);
    case "button":
      return button(b, pad);
    case "columns":
      return columns(b, pad);
    case "social":
      return social(b, pad);
    case "quote":
      return quote(b, pad);
    case "list":
      return list(b, pad);
    case "video":
      return video(b, pad);
    case "menu":
      return menu(b, pad);
    case "divider":
      return divider();
    case "spacer":
      return spacer(b);
    case "footer":
      return "";
  }
}

function footerHtml(b: FooterBlock) {
  const lines = [e(b.text || DEFAULT_FOOTER)];
  if (b.address) lines.push(e(b.address));
  lines.push('<a href="{{unsubscribe_url}}" style="color:#6c6d77;text-decoration:underline;">Unsubscribe</a>');
  return lines.join("<br>");
}

const findFooter = (blocks: Block[]) => blocks.find((b): b is FooterBlock => b.type === "footer");

/**
 * Email-safe HTML. The footer (the block's, or the standard one) always has
 * the unsubscribe link, as `{{unsubscribe_url}}`.
 */
export function renderHtml(blocks: Block[], previewText = ""): string {
  const footer = findFooter(blocks) ?? { type: "footer" };
  const content = blocks.filter((b) => b.type !== "footer").map(body).join("\n");
  const preheader = previewText
    ? `<div style="display:none;max-height:0;overflow:hidden;opacity:0;">${e(previewText)}</div>`
    : "";
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light">
</head>
<body style="margin:0;padding:0;background:#f4f4f6;">
${preheader}
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f4f4f6;">
<tr><td align="center" style="padding:32px 16px;">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="width:100%;max-width:600px;background:#ffffff;border:1px solid #e4e4e7;border-radius:8px;">
<tr><td style="padding:32px;font-family:${FONT};font-size:15px;line-height:24px;color:#33343a;">
${content}
</td></tr>
</table>
<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="width:100%;max-width:600px;">
<tr><td style="padding:16px 32px;font-family:${FONT};font-size:12px;line-height:18px;color:#6c6d77;text-align:center;">
${footerHtml(footer)}
</td></tr>
</table>
</td></tr>
</table>
</body>
</html>
`;
}

/** The plain-text version, with the unsubscribe link at the end. */
export function renderText(blocks: Block[]): string {
  const parts: string[] = [];
  for (const b of blocks) {
    switch (b.type) {
      case "heading":
        parts.push(b.text);
        break;
      case "text":
        parts.push(plainText(b.text));
        break;
      case "image": {
        const label = b.alt || "Image";
        const href = link(b.link);
        parts.push(href ? `${label}: ${href}` : b.alt ? label : "");
        break;
      }
      case "button": {
        const href = link(b.url);
        parts.push(href ? `${b.label}: ${href}` : b.label);
        break;
      }
      case "columns":
        parts.push(...b.columns.map((c) => [c.heading, plainText(c.text)].filter(Boolean).join("\n")));
        break;
      case "social":
        parts.push(socialLinks(b).map(({ label, href }) => `${label}: ${href}`).join("\n"));
        break;
      case "quote":
        parts.push(`"${plainText(b.text)}"` + (b.cite ? `\n— ${b.cite}` : ""));
        break;
      case "list":
        parts.push(listItems(b).map((item, i) => `${b.style === "number" ? `${i + 1}.` : "-"} ${plainText(item)}`).join("\n"));
        break;
      case "video": {
        const href = link(b.url);
        if (href) parts.push(`${b.alt || "Watch the video"}: ${href}`);
        break;
      }
      case "menu":
        parts.push(menuLinks(b).map(({ label, href }) => `${label}: ${href}`).join("\n"));
        break;
      case "divider":
        parts.push("---");
        break;
    }
  }
  const footer = findFooter(blocks);
  const tail = [footer?.text || DEFAULT_FOOTER];
  if (footer?.address) tail.push(footer.address);
  tail.push("Unsubscribe: {{unsubscribe_url}}");
  return parts.filter(Boolean).join("\n\n") + "\n\n" + tail.join("\n") + "\n";
}

/** How many image blocks have no alt text (a pre-send warning). */
export function imagesWithoutAlt(blocks: Block[]): number {
  return blocks.filter((b) => b.type === "image" && !(b.alt ?? "").trim()).length;
}
