// The block model: what a newsletter is made of, the defaults a new block
// starts with, and the rules a valid block follows.
//
// fixtures/schema.json lists every block type and its fields (a test keeps it
// equal to BLOCK_FIELDS), so a server in another language can check that it
// accepts exactly the same blocks.

/**
 * Content blocks can sit in a box: a light `background` (#rrggbb, light enough
 * for the email's dark text) and/or `padding` (0 to 48 px, 16 by default when
 * there is a background).
 */
export type Box = { background?: string; padding?: number };
/** Headings and text can be centred or right-aligned; left is the default. */
export type TextAlign = "left" | "center" | "right";
export type HeadingBlock = { type: "heading"; text: string; level?: 1 | 2; align?: TextAlign } & Box;
export type TextBlock = { type: "text"; text: string; align?: TextAlign } & Box;
/** `width` is 80 to 536 px (default 536, the full column); a narrower image is centred unless `align` is "left". */
export type ImageBlock = { type: "image"; url: string; alt?: string; link?: string | null; width?: number; align?: "left" | "center" } & Box;
export type ButtonBlock = {
  type: "button";
  label: string;
  url: string;
  color?: string;
  align?: "left" | "center" | "full";
  radius?: number;
} & Box;
export type Column = { heading?: string; text?: string };
export type ColumnsBlock = { type: "columns"; columns: Column[] } & Box;
export const SOCIAL_NETWORKS = ["facebook", "instagram", "linkedin", "x", "youtube", "tiktok", "github", "website"] as const;
export type SocialNetwork = (typeof SOCIAL_NETWORKS)[number];
export const SOCIAL_LABELS: Record<SocialNetwork, string> = {
  facebook: "Facebook",
  instagram: "Instagram",
  linkedin: "LinkedIn",
  x: "X",
  youtube: "YouTube",
  tiktok: "TikTok",
  github: "GitHub",
  website: "Website",
};
export const MAX_SOCIAL_LINKS = 8;
export type SocialLink = { network: SocialNetwork; url: string };
export type SocialBlock = { type: "social"; links: SocialLink[]; align?: "left" | "center" } & Box;
/** A pull quote: `text` takes inline formatting; `cite` says who said it. */
export type QuoteBlock = { type: "quote"; text: string; cite?: string } & Box;
export const MAX_LIST_ITEMS = 20;
/** A bulleted or numbered list; each item takes inline formatting. */
export type ListBlock = { type: "list"; items: string[]; style?: "bullet" | "number" } & Box;
/**
 * A video: its thumbnail links to `url`, with "Watch the video" under it. Email
 * can't play video, so this is what every email builder does. A YouTube link
 * needs no `thumbnail`: its own is used.
 */
export type VideoBlock = { type: "video"; url: string; thumbnail?: string; alt?: string } & Box;
export const MAX_MENU_LINKS = 8;
export type MenuLink = { label: string; url: string };
/** A row of links, such as a header menu. */
export type MenuBlock = { type: "menu"; links: MenuLink[]; align?: "left" | "center" } & Box;
export type DividerBlock = { type: "divider" };
export type SpacerBlock = { type: "spacer"; height?: number };
export type FooterBlock = { type: "footer"; text?: string; address?: string };

export type Block =
  | HeadingBlock
  | TextBlock
  | ImageBlock
  | ButtonBlock
  | ColumnsBlock
  | SocialBlock
  | QuoteBlock
  | ListBlock
  | VideoBlock
  | MenuBlock
  | DividerBlock
  | SpacerBlock
  | FooterBlock;

export type BlockType = Block["type"];

export const MAX_BLOCKS = 60;

/** Every block type, its fields, and whether each field is required. */
export const BLOCK_FIELDS: Record<BlockType, Record<string, boolean>> = {
  heading: { text: true, level: false, align: false },
  text: { text: true, align: false },
  image: { url: true, alt: false, link: false, width: false, align: false },
  button: { label: true, url: true, color: false, align: false, radius: false },
  columns: { columns: true },
  social: { links: true, align: false },
  quote: { text: true, cite: false },
  list: { items: true, style: false },
  video: { url: true, thumbnail: false, alt: false },
  menu: { links: true, align: false },
  divider: {},
  spacer: { height: false },
  footer: { text: false, address: false },
};

/** The block types that can sit in a box (background and padding). */
export const BOXABLE: BlockType[] = ["heading", "text", "image", "button", "columns", "social", "quote", "list", "video", "menu"];
for (const type of BOXABLE) Object.assign(BLOCK_FIELDS[type], { background: false, padding: false });

export const BLOCK_TYPES = Object.keys(BLOCK_FIELDS) as BlockType[];

/** Background swatches offered in the editor: light tints that keep the text readable. */
export const BOX_COLORS = [
  { value: "#f4f4f6", name: "Grey" },
  { value: "#eef3fd", name: "Blue" },
  { value: "#edf7f0", name: "Green" },
  { value: "#fdf6e3", name: "Yellow" },
  { value: "#fdf0f0", name: "Pink" },
];

/** Light enough for the email's dark text: the same rule as button text colour. */
export const isLightColor = (v: unknown): v is string => {
  if (typeof v !== "string" || !/^#[0-9a-fA-F]{6}$/.test(v)) return false;
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(v.slice(i, i + 2), 16));
  return 0.299 * r + 0.587 * g + 0.114 * b > 160;
};

export const BLOCK_LABELS: Record<BlockType, string> = {
  heading: "Heading",
  text: "Text",
  image: "Image",
  button: "Button",
  columns: "Two columns",
  social: "Social links",
  quote: "Quote",
  list: "List",
  video: "Video",
  menu: "Menu",
  divider: "Divider",
  spacer: "Spacer",
  footer: "Footer",
};

/** The blocks offered in the editor's palette, in order. */
export const PALETTE: BlockType[] = ["heading", "text", "image", "button", "columns", "list", "quote", "video", "menu", "social", "divider", "spacer", "footer"];

export const BUTTON_COLORS = [
  { value: "#2a64e0", name: "Blue" },
  { value: "#0e0e11", name: "Black" },
  { value: "#137a39", name: "Green" },
  { value: "#b45309", name: "Orange" },
];

/** A block as dropped in from the palette. */
export function newBlock(type: BlockType): Block {
  switch (type) {
    case "heading":
      return { type, text: "Heading", level: 2 };
    case "text":
      return { type, text: "Write something. Use {{first_name}} to greet each contact." };
    case "image":
      return { type, url: "", alt: "", link: null };
    case "button":
      return { type, label: "Read more", url: "https://", color: "#2a64e0", align: "left", radius: 6 };
    case "columns":
      return { type, columns: [{ heading: "First", text: "A short line." }, { heading: "Second", text: "Another short line." }] };
    case "social":
      return {
        type,
        links: [
          { network: "facebook", url: "https://" },
          { network: "instagram", url: "https://" },
          { network: "linkedin", url: "https://" },
        ],
        align: "center",
      };
    case "quote":
      return { type, text: "A short quote from a happy customer.", cite: "Their name, their company" };
    case "list":
      return { type, items: ["First point", "Second point", "Third point"], style: "bullet" };
    case "video":
      return { type, url: "https://" };
    case "menu":
      return {
        type,
        links: [
          { label: "Shop", url: "https://" },
          { label: "Blog", url: "https://" },
          { label: "Help", url: "https://" },
        ],
        align: "center",
      };
    case "divider":
      return { type };
    case "spacer":
      return { type, height: 24 };
    case "footer":
      return { type, text: "You are receiving this because you subscribed.", address: "" };
  }
}

/** A sensible first newsletter. */
export const STARTER: Block[] = [
  { type: "heading", text: "What's new this month", level: 1 },
  { type: "text", text: "Hi {{first_name}}, here is a short update on what we shipped and what comes next." },
  { type: "button", label: "Read more", url: "https://", color: "#2a64e0", align: "left", radius: 6 },
  { type: "footer", text: "You are receiving this because you subscribed.", address: "" },
];

/** The personalisation variables offered by default. */
export const VARIABLES = ["{{first_name}}", "{{last_name}}", "{{email}}", "{{unsubscribe_url}}"];

/** Fills the standard variables with a sample contact, for the editing view. */
export function fillSample(text: string, firstName: string) {
  return text
    .replaceAll(/\{\{\s*first_name\s*\}\}/g, firstName)
    .replaceAll(/\{\{\s*last_name\s*\}\}/g, "Doe")
    .replaceAll(/\{\{\s*email\s*\}\}/g, "jane@example.com");
}

const URL_RE = /^https?:\/\/[^\s<>"'{}]+$/;
const HEX_RE = /^#[0-9a-fA-F]{6}$/;

export const isHttpUrl = (s: string | null | undefined) => Boolean(s && URL_RE.test(s));

const YOUTUBE = /^https?:\/\/(?:www\.|m\.)?(?:youtube\.com\/(?:watch\?(?:[^#\s]*&)?v=|shorts\/|embed\/)|youtu\.be\/)([A-Za-z0-9_-]{11})(?![A-Za-z0-9_-])/;

/** The thumbnail of a YouTube video link, or null for any other link. */
export function youtubeThumbnail(url: string | null | undefined): string | null {
  const m = YOUTUBE.exec(url ?? "");
  return m ? `https://img.youtube.com/vi/${m[1]}/hqdefault.jpg` : null;
}

// -- validation ---------------------------------------------------------------

/** Why a list of blocks is invalid: `index` and `field` say where, when known. */
export type BlockError = { index?: number; field?: string; message: string };

const isInt = (v: unknown): v is number => typeof v === "number" && Number.isInteger(v);
/** Length in code points, as most servers count it. */
const length = (s: string) => [...s].length;

function checkText(value: unknown, max: number) {
  if (typeof value !== "string") return "Must be a string.";
  return length(value) > max ? `At most ${max} characters.` : null;
}

function checkUrl(value: unknown, nullable: boolean) {
  if (value === null && nullable) return null;
  return typeof value === "string" && value.length <= 2000 && URL_RE.test(value) ? null : "Must be an http(s) URL.";
}

function checkColumns(value: unknown) {
  if (!Array.isArray(value) || value.length !== 2) return "Must be exactly 2 columns.";
  for (const column of value) {
    if (typeof column !== "object" || column === null || Array.isArray(column) || Object.keys(column).some((k) => k !== "heading" && k !== "text")) {
      return "Each column has only 'heading' and 'text'.";
    }
    for (const [key, max] of [["heading", 200], ["text", 2000]] as const) {
      if (Object.hasOwn(column, key)) {
        const problem = checkText((column as Column)[key], max);
        if (problem) return `Column ${key}: ${problem}`;
      }
    }
  }
  return null;
}

function checkSocialLinks(value: unknown) {
  if (!Array.isArray(value) || value.length < 1 || value.length > MAX_SOCIAL_LINKS) return `Must be 1 to ${MAX_SOCIAL_LINKS} links.`;
  for (const [i, link] of value.entries()) {
    const keys = typeof link === "object" && link !== null && !Array.isArray(link) ? Object.keys(link).sort() : null;
    if (!keys || keys.length !== 2 || keys[0] !== "network" || keys[1] !== "url") return "Each link has exactly 'network' and 'url'.";
    if (!(SOCIAL_NETWORKS as readonly unknown[]).includes(link.network)) return `Link ${i + 1}: network must be one of: ${SOCIAL_NETWORKS.join(", ")}.`;
    const problem = checkUrl(link.url, false);
    if (problem) return `Link ${i + 1}: ${problem}`;
  }
  return null;
}

function checkListItems(value: unknown) {
  if (!Array.isArray(value) || value.length < 1 || value.length > MAX_LIST_ITEMS) return `Must be 1 to ${MAX_LIST_ITEMS} items.`;
  for (const [i, item] of value.entries()) {
    const problem = checkText(item, 500);
    if (problem) return `Item ${i + 1}: ${problem}`;
  }
  return null;
}

function checkMenuLinks(value: unknown) {
  if (!Array.isArray(value) || value.length < 1 || value.length > MAX_MENU_LINKS) return `Must be 1 to ${MAX_MENU_LINKS} links.`;
  for (const [i, link] of value.entries()) {
    const keys = typeof link === "object" && link !== null && !Array.isArray(link) ? Object.keys(link).sort() : null;
    if (!keys || keys.length !== 2 || keys[0] !== "label" || keys[1] !== "url") return "Each link has exactly 'label' and 'url'.";
    if (typeof link.label !== "string" || !link.label.trim() || length(link.label) > 40) return `Link ${i + 1}: label must be 1 to 40 characters.`;
    const problem = checkUrl(link.url, false);
    if (problem) return `Link ${i + 1}: ${problem}`;
  }
  return null;
}

const textAlign = (v: unknown) => (v === "left" || v === "center" || v === "right" ? null : "Must be left, center or right.");

const CHECKS: Record<BlockType, Record<string, (v: unknown) => string | null>> = {
  heading: { text: (v) => checkText(v, 200), level: (v) => (v === 1 || v === 2 ? null : "Must be 1 or 2."), align: textAlign },
  text: { text: (v) => checkText(v, 5000), align: textAlign },
  image: {
    url: (v) => checkUrl(v, false),
    alt: (v) => checkText(v, 300),
    link: (v) => checkUrl(v, true),
    width: (v) => (isInt(v) && v >= 80 && v <= 536 ? null : "Must be a whole number from 80 to 536."),
    align: (v) => (v === "left" || v === "center" ? null : "Must be left or center."),
  },
  button: {
    label: (v) => checkText(v, 100),
    url: (v) => checkUrl(v, false),
    color: (v) => (typeof v === "string" && HEX_RE.test(v) ? null : "Must be a 6-digit hex colour like #2a64e0."),
    align: (v) => (v === "left" || v === "center" || v === "full" ? null : "Must be left, center or full."),
    radius: (v) => (isInt(v) && v >= 0 && v <= 24 ? null : "Must be a whole number from 0 to 24."),
  },
  columns: { columns: checkColumns },
  social: { links: checkSocialLinks, align: (v) => (v === "left" || v === "center" ? null : "Must be left or center.") },
  quote: { text: (v) => checkText(v, 2000), cite: (v) => checkText(v, 200) },
  list: { items: checkListItems, style: (v) => (v === "bullet" || v === "number" ? null : "Must be bullet or number.") },
  video: { url: (v) => checkUrl(v, false), thumbnail: (v) => checkUrl(v, false), alt: (v) => checkText(v, 300) },
  menu: { links: checkMenuLinks, align: (v) => (v === "left" || v === "center" ? null : "Must be left or center.") },
  divider: {},
  spacer: { height: (v) => (isInt(v) && v >= 4 && v <= 120 ? null : "Must be a whole number from 4 to 120.") },
  footer: { text: (v) => checkText(v, 1000), address: (v) => checkText(v, 300) },
};

const BOX_CHECKS = {
  background: (v: unknown) => (isLightColor(v) ? null : "Must be a light 6-digit hex colour, like #f4f4f6."),
  padding: (v: unknown) => (isInt(v) && v >= 0 && v <= 48 ? null : "Must be a whole number from 0 to 48."),
};
for (const type of BOXABLE) Object.assign(CHECKS[type], BOX_CHECKS);

/** The first problem with `value` as a list of blocks, or null if it is valid. */
export function validateBlocks(value: unknown): BlockError | null {
  if (!Array.isArray(value)) return { message: "Must be a list of blocks." };
  if (value.length > MAX_BLOCKS) return { message: `At most ${MAX_BLOCKS} blocks.` };
  for (const [index, block] of value.entries()) {
    const type = (block as { type?: unknown } | null)?.type;
    // Object.hasOwn, not `in`: "toString" or "constructor" must not count as a block type or field.
    if (typeof block !== "object" || block === null || Array.isArray(block) || typeof type !== "string" || !Object.hasOwn(BLOCK_FIELDS, type)) {
      return { index, field: "type", message: `Must be one of: ${BLOCK_TYPES.join(", ")}.` };
    }
    const fields = BLOCK_FIELDS[type as BlockType];
    const unknown = Object.keys(block).filter((k) => k !== "type" && !Object.hasOwn(fields, k)).sort();
    if (unknown.length) return { index, field: unknown[0], message: "Unknown field for this block type." };
    for (const [field, required] of Object.entries(fields)) {
      if (!Object.hasOwn(block, field)) {
        if (required) return { index, field, message: "This field is required." };
        continue;
      }
      const message = CHECKS[type as BlockType][field]((block as Record<string, unknown>)[field]);
      if (message) return { index, field, message };
    }
    if (type === "video" && !Object.hasOwn(block, "thumbnail") && !youtubeThumbnail((block as VideoBlock).url)) {
      return { index, field: "thumbnail", message: "Required unless the url is a YouTube video link." };
    }
  }
  return null;
}

/**
 * What still has to be filled in before a block can be saved, in words for
 * the editor ("add a link starting with https://"), or null.
 */
export function blockProblem(b: Block): string | null {
  if (b.type === "image" && !isHttpUrl(b.url)) return "add an image or an image URL";
  if (b.type === "image" && b.link && !isHttpUrl(b.link)) return "the link must start with https://";
  if (b.type === "button" && !isHttpUrl(b.url)) return "add a link starting with https://";
  if (b.type === "button" && b.color && !HEX_RE.test(b.color)) return "the colour must be like #2a64e0";
  if (b.type === "social" && b.links.length === 0) return "add at least one link";
  if (b.type === "video" && !isHttpUrl(b.url)) return "add the video's link, starting with https://";
  if (b.type === "video" && !b.thumbnail && !youtubeThumbnail(b.url)) return "add a thumbnail image (YouTube links have their own)";
  if (b.type === "video" && b.thumbnail && !isHttpUrl(b.thumbnail)) return "the thumbnail must start with https://";
  if (b.type === "menu") {
    const bad = b.links.find((l) => !l.label.trim() || !isHttpUrl(l.url));
    if (bad) return bad.label.trim() ? `add a link starting with https:// for ${bad.label}` : "every link needs a label";
  }
  if (b.type === "list" && b.items.some((item) => !item.trim())) return "fill in or remove the empty list item";
  if (b.type === "social") {
    const bad = b.links.find((l) => !isHttpUrl(l.url));
    if (bad) return `add a link starting with https:// for ${SOCIAL_LABELS[bad.network]}`;
  }
  return null;
}
