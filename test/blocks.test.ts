import { readFileSync } from "node:fs";
import path from "node:path";

import { BLOCK_FIELDS, BLOCK_LABELS, blockProblem, fillSample, MAX_BLOCKS, newBlock, PALETTE, STARTER, validateBlocks, youtubeThumbnail } from "../src/server";

const error = (value: unknown) => validateBlocks(value);

describe("validateBlocks", () => {
  it("applies the rules, naming the block and field", () => {
    expect(error([{ type: "carousel" }])).toEqual({
      index: 0,
      field: "type",
      message: "Must be one of: heading, text, image, button, columns, social, quote, list, video, menu, divider, spacer, footer.",
    });
    expect(error([{ type: "text", text: "x", font: "Comic" }])).toMatchObject({ index: 0, field: "font", message: "Unknown field for this block type." });
    expect(error([{ type: "image", url: "javascript:alert(1)" }])).toMatchObject({ field: "url", message: "Must be an http(s) URL." });
    expect(error([{ type: "image", url: "https://a.io/{{x}}" }])).toMatchObject({ field: "url" });
    expect(error([{ type: "button", label: "x", url: "https://a.io", color: "red" }])).toMatchObject({ field: "color" });
    expect(error([{ type: "button", label: "x", url: "https://a.io", align: "right" }])).toMatchObject({ field: "align" });
    expect(error([{ type: "button", label: "x", url: "https://a.io", radius: 30 }])).toMatchObject({ field: "radius" });
    expect(error([{ type: "button", label: "x", url: "https://a.io", radius: true }])).toMatchObject({ field: "radius" });
    expect(error([{ type: "columns", columns: [{ text: "a" }] }])).toMatchObject({ field: "columns", message: "Must be exactly 2 columns." });
    expect(error([{ type: "columns", columns: [{ x: 1 }, {}] }])).toMatchObject({ message: "Each column has only 'heading' and 'text'." });
    expect(error([{ type: "heading", text: "x", level: 3 }])).toMatchObject({ field: "level" });
    expect(error([{ type: "text", text: "x", background: "#eef3fd", padding: 24 }])).toBeNull();
    expect(error([{ type: "text", text: "x", background: "#0e0e11" }])).toMatchObject({ field: "background", message: "Must be a light 6-digit hex colour, like #f4f4f6." });
    expect(error([{ type: "text", text: "x", padding: 49 }])).toMatchObject({ field: "padding", message: "Must be a whole number from 0 to 48." });
    expect(error([{ type: "divider", background: "#f4f4f6" }])).toMatchObject({ field: "background", message: "Unknown field for this block type." });
    expect(error([{ type: "footer", padding: 8 }])).toMatchObject({ field: "padding" });
    expect(error([{ type: "image", url: "https://a.io/x.png", width: 160, align: "left" }])).toBeNull();
    expect(error([{ type: "image", url: "https://a.io/x.png", width: 79 }])).toMatchObject({ field: "width", message: "Must be a whole number from 80 to 536." });
    expect(error([{ type: "image", url: "https://a.io/x.png", width: 537 }])).toMatchObject({ field: "width" });
    expect(error([{ type: "image", url: "https://a.io/x.png", width: 100.5 }])).toMatchObject({ field: "width" });
    expect(error([{ type: "image", url: "https://a.io/x.png", align: "right" }])).toMatchObject({ field: "align", message: "Must be left or center." });
    expect(error([{ type: "heading" }])).toMatchObject({ field: "text", message: "This field is required." });
    expect(error([{ type: "heading", text: "x".repeat(201) }])).toMatchObject({ message: "At most 200 characters." });
    expect(error(Array(MAX_BLOCKS + 1).fill({ type: "divider" }))).toEqual({ message: "At most 60 blocks." });
    expect(error("nope")).toEqual({ message: "Must be a list of blocks." });
  });

  it("checks social links", () => {
    const social = (extra: Record<string, unknown>) => error([{ type: "social", ...extra }]);
    expect(social({ links: [{ network: "x", url: "https://x.com/acme" }] })).toBeNull();
    expect(social({ links: [{ network: "x", url: "https://x.com/acme" }], align: "left" })).toBeNull();
    expect(social({})).toMatchObject({ field: "links", message: "This field is required." });
    expect(social({ links: [] })).toMatchObject({ field: "links", message: "Must be 1 to 8 links." });
    expect(social({ links: Array(9).fill({ network: "x", url: "https://x.com" }) })).toMatchObject({ message: "Must be 1 to 8 links." });
    expect(social({ links: [{ network: "x" }] })).toMatchObject({ message: "Each link has exactly 'network' and 'url'." });
    expect(social({ links: [{ network: "x", url: "https://x.com", label: "Hi" }] })).toMatchObject({ message: "Each link has exactly 'network' and 'url'." });
    expect(social({ links: [{ network: "myspace", url: "https://x.com" }] })).toMatchObject({
      field: "links",
      message: "Link 1: network must be one of: facebook, instagram, linkedin, x, youtube, tiktok, github, website.",
    });
    expect(social({ links: [{ network: "x", url: "https://x.com" }, { network: "x", url: "javascript:alert(1)" }] })).toMatchObject({ message: "Link 2: Must be an http(s) URL." });
    expect(social({ links: [{ network: "x", url: "https://x.com" }], align: "full" })).toMatchObject({ field: "align", message: "Must be left or center." });
  });

  it("is not fooled by built-in object properties", () => {
    expect(error([{ type: "toString" }])).toMatchObject({ index: 0, field: "type" });
    expect(error([{ type: "constructor" }])).toMatchObject({ index: 0, field: "type" });
    expect(error([{ type: "text", text: "x", constructor: "y" }])).toMatchObject({ field: "constructor", message: "Unknown field for this block type." });
    expect(error([{ type: "text", text: "x", toString: "y" }])).toMatchObject({ field: "toString" });
    expect(error([{ type: "columns", columns: [{ text: "a", constructor: 1 }, {}] }])).toMatchObject({ message: "Each column has only 'heading' and 'text'." });
  });

  it("counts characters, not UTF-16 units", () => {
    expect(error([{ type: "heading", text: "🎉".repeat(200) }])).toBeNull();
  });

  it("accepts every new block once its required parts are filled in", () => {
    for (const type of PALETTE) {
      const b = newBlock(type);
      if (b.type === "image") b.url = "https://a.io/x.png";
      if (b.type === "button") b.url = "https://a.io";
      if (b.type === "social") b.links = b.links.map((l) => ({ ...l, url: "https://a.io" }));
      if (b.type === "menu") b.links = b.links.map((l) => ({ ...l, url: "https://a.io" }));
      if (b.type === "video") b.url = "https://youtu.be/dQw4w9WgXcQ";
      expect(validateBlocks([b]), type).toBeNull();
      expect(blockProblem(b), type).toBeNull();
    }
  });

  it("checks the new blocks like the server does", () => {
    expect(error([{ type: "text", text: "x", align: "justify" }])).toMatchObject({ field: "align", message: "Must be left, center or right." });
    expect(error([{ type: "heading", text: "x", align: "right" }])).toBeNull();
    expect(error([{ type: "quote" }])).toMatchObject({ field: "text", message: "This field is required." });
    expect(error([{ type: "quote", text: "x", cite: "y".repeat(201) }])).toMatchObject({ field: "cite", message: "At most 200 characters." });
    expect(error([{ type: "list", items: [] }])).toMatchObject({ field: "items", message: "Must be 1 to 20 items." });
    expect(error([{ type: "list", items: ["a", 5] }])).toMatchObject({ message: "Item 2: Must be a string." });
    expect(error([{ type: "list", items: ["a"], style: "roman" }])).toMatchObject({ field: "style", message: "Must be bullet or number." });
    expect(error([{ type: "video", url: "https://vimeo.com/1" }])).toMatchObject({
      field: "thumbnail",
      message: "Required unless the url is a YouTube video link.",
    });
    expect(error([{ type: "video", url: "https://vimeo.com/1", thumbnail: "https://a.io/t.jpg" }])).toBeNull();
    expect(error([{ type: "video", url: "https://youtu.be/x", thumbnail: "javascript:x" }])).toMatchObject({ field: "thumbnail" });
    expect(error([{ type: "menu", links: [] }])).toMatchObject({ message: "Must be 1 to 8 links." });
    expect(error([{ type: "menu", links: [{ label: " ", url: "https://a.io" }] }])).toMatchObject({ message: "Link 1: label must be 1 to 40 characters." });
    expect(error([{ type: "menu", links: [{ label: "A" }] }])).toMatchObject({ message: "Each link has exactly 'label' and 'url'." });
    expect(error([{ type: "quote", text: "x", background: "#fdf6e3", padding: 8 }])).toBeNull();
  });

  it("finds YouTube thumbnails like the server does", () => {
    const thumb = "https://img.youtube.com/vi/dQw4w9WgXcQ/hqdefault.jpg";
    for (const url of [
      "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
      "https://youtube.com/watch?feature=x&v=dQw4w9WgXcQ",
      "https://youtu.be/dQw4w9WgXcQ?t=3",
      "https://m.youtube.com/shorts/dQw4w9WgXcQ",
      "https://www.youtube.com/embed/dQw4w9WgXcQ",
    ]) {
      expect(youtubeThumbnail(url), url).toBe(thumb);
    }
    for (const url of ["https://vimeo.com/1", "https://youtu.be/short", "https://evil.com/youtube.com/watch?v=dQw4w9WgXcQ", "https://youtu.be/dQw4w9WgXcQxyz"]) {
      expect(youtubeThumbnail(url), url).toBeNull();
    }
    expect(validateBlocks(STARTER.map((b) => (b.type === "button" ? { ...b, url: "https://a.io" } : b)))).toBeNull();
  });
});

describe("the model", () => {
  it("labels every block type, and fixtures/schema.json lists the same fields", () => {
    expect(Object.keys(BLOCK_LABELS)).toEqual(Object.keys(BLOCK_FIELDS));
    const schema = JSON.parse(readFileSync(path.join(__dirname, "../fixtures/schema.json"), "utf8"));
    expect(schema).toEqual({ max_blocks: MAX_BLOCKS, blocks: BLOCK_FIELDS });
  });

  it("explains what a block still needs", () => {
    expect(blockProblem({ type: "image", url: "" })).toBe("add an image or an image URL");
    expect(blockProblem({ type: "image", url: "https://a.io/x.png", link: "ftp://x" })).toBe("the link must start with https://");
    expect(blockProblem({ type: "button", label: "Go", url: "https://" })).toBe("add a link starting with https://");
    expect(blockProblem({ type: "button", label: "Go", url: "https://a.io", color: "#12" })).toBe("the colour must be like #2a64e0");
    expect(blockProblem({ type: "social", links: [{ network: "x", url: "https://x.com" }, { network: "github", url: "https://" }] })).toBe("add a link starting with https:// for GitHub");
    expect(blockProblem({ type: "social", links: [] })).toBe("add at least one link");
    expect(blockProblem({ type: "text", text: "" })).toBeNull();
  });

  it("fills in a sample contact", () => {
    expect(fillSample("Hi {{ first_name }} {{last_name}} <{{email}}>", "Sam")).toBe("Hi Sam Doe <jane@example.com>");
  });
});
