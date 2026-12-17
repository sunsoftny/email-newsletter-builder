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
  SOCIAL_LABELS,
  SOCIAL_NETWORKS,
  type Block,
  type ButtonBlock,
  type Column,
  type ColumnsBlock,
  type FooterBlock,
  type HeadingBlock,
  type ImageBlock,
  type SocialBlock,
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

function heading(b: HeadingBlock) {
  const level = b.level === 2 ? 2 : 1;
  const [size, line, top] = level === 1 ? [22, 30, 0] : [17, 24, 8];
  const tag = `h${level}`;
  return `<${tag} style="margin:${top}px 0 12px 0;font-size:${size}px;line-height:${line}px;font-weight:600;color:#0e0e11;">${e(b.text)}</${tag}>`;
}

function text(b: TextBlock) {
  return `<p style="margin:0 0 16px 0;">${e(b.text)}</p>`;
}

function image(b: ImageBlock) {
  let img =
    `<img src="${escapeHtml(link(b.url) ?? "")}" alt="${escapeHtml(b.alt ?? "")}" width="536" ` +
    'style="display:block;width:100%;max-width:536px;height:auto;border:0;border-radius:6px;">';
  const href = link(b.link);
  if (href) img = `<a href="${escapeHtml(href)}" style="display:block;">${img}</a>`;
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 16px 0;"><tr><td style="padding:0;">${img}</td></tr></table>`;
}

function button(b: ButtonBlock) {
  const color = hex(b.color, "#2a64e0");
  const align = b.align ?? "left";
  const radius = int(b.radius, 0, 24, 6);
  const full = align === "full";
  const anchor =
    `<a href="${escapeHtml(link(b.url) ?? "#")}" style="display:${full ? "block" : "inline-block"};` +
    `padding:11px 20px;font-family:${FONT};font-size:15px;font-weight:600;` +
    `color:${textColorFor(color)};text-decoration:none;text-align:center;">${e(b.label)}</a>`;
  const width = full ? ' width="100%"' : "";
  return (
    `<table role="presentation" cellpadding="0" cellspacing="0"${width} ` +
    `align="${align === "center" ? "center" : "left"}" style="margin:8px 0 20px 0;">` +
    `<tr><td style="background:${color};border-radius:${radius}px;">${anchor}</td></tr></table>` +
    '<div style="clear:both;line-height:0;font-size:0;">&nbsp;</div>'
  );
}

// Two columns side by side on desktop, stacked on a phone, without CSS: each
// column is an inline block at most half the 534px content width (536 less the
// card border), so the second wraps under the first when the screen is
// narrower. Outlook for Windows ignores max-width, so it gets a fixed two-cell
// table inside conditional comments.
const MSO_OPEN =
  '<!--[if mso]><table role="presentation" width="100%" cellpadding="0" cellspacing="0">' +
  '<tr><td width="266" valign="top" style="padding:0;"><![endif]-->';
const MSO_NEXT = '<!--[if mso]></td><td width="266" valign="top" style="padding:0;"><![endif]-->';
const MSO_CLOSE = "<!--[if mso]></td></tr></table><![endif]-->";

function column(c: Column) {
  const content =
    (c.heading ? `<p style="margin:0 0 6px 0;font-weight:600;color:#0e0e11;">${e(c.heading)}</p>` : "") +
    (c.text ? `<p style="margin:0;">${e(c.text)}</p>` : "");
  return (
    '<div style="display:inline-block;width:100%;max-width:266px;vertical-align:top;font-size:15px;line-height:24px;">' +
    '<table role="presentation" width="100%" cellpadding="0" cellspacing="0">' +
    `<tr><td style="padding:0 16px 12px 0;">${content}</td></tr></table></div>`
  );
}

function columns(b: ColumnsBlock) {
  const [first, second] = [0, 1].map((i) => column((Array.isArray(b.columns) && b.columns[i]) || {}));
  return (
    '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 4px 0;">' +
    '<tr><td style="padding:0;font-size:0;line-height:0;text-align:left;">' +
    `${MSO_OPEN}${first}${MSO_NEXT}${second}${MSO_CLOSE}</td></tr></table>`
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

function social(b: SocialBlock) {
  const align = b.align === "left" ? "left" : "center";
  const links = socialLinks(b)
    .map(({ label, href }) => `<a href="${escapeHtml(href)}" style="color:#33343a;font-weight:600;text-decoration:underline;">${label}</a>`)
    .join('<span style="color:#b8b9c2;">&nbsp;&middot;&nbsp;</span>');
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 16px 0;"><tr><td align="${align}" style="padding:0;font-size:14px;line-height:20px;">${links}</td></tr></table>`;
}

function divider() {
  return '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:8px 0 24px 0;"><tr><td style="border-top:1px solid #e4e4e7;font-size:0;line-height:0;">&nbsp;</td></tr></table>';
}

function spacer(b: SpacerBlock) {
  const h = int(b.height, 4, 120, 24);
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td style="height:${h}px;font-size:0;line-height:0;">&nbsp;</td></tr></table>`;
}

function body(b: Block): string {
  switch (b.type) {
    case "heading":
      return heading(b);
    case "text":
      return text(b);
    case "image":
      return image(b);
    case "button":
      return button(b);
    case "columns":
      return columns(b);
    case "social":
      return social(b);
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
      case "text":
        parts.push(b.text);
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
        parts.push(...b.columns.map((c) => [c.heading, c.text].filter(Boolean).join("\n")));
        break;
      case "social":
        parts.push(socialLinks(b).map(({ label, href }) => `${label}: ${href}`).join("\n"));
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
