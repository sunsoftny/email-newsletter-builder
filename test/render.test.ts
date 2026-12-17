import cases from "../fixtures/render.json";
import { imagesWithoutAlt, renderHtml, renderText, textColorFor, validateBlocks, type Block } from "../src/server";

/** The rules for email HTML: no scripts, styles or classes; tables; inline styles; only web links. */
function lint(html: string) {
  expect(html.toLowerCase()).not.toContain("<script");
  expect(html.toLowerCase()).not.toContain("<style");
  expect(html).not.toContain("class=");
  expect(html).toContain("<table");
  for (const [, href] of html.matchAll(/href="([^"]*)"/g)) {
    expect(href.startsWith("https://") || href.startsWith("http://") || href === "{{unsubscribe_url}}", href).toBe(true);
  }
  for (const [, attrs] of html.matchAll(/<(?:p|h1|h2|td|a|img)\b([^>]*)>/g)) expect(attrs, attrs).toContain("style=");
}

describe("the shared render cases (fixtures/render.json)", () => {
  for (const c of cases.cases) {
    it(c.name, () => {
      const blocks = c.blocks as Block[];
      expect(validateBlocks(blocks)).toBeNull();
      expect(renderHtml(blocks, c.preview_text)).toBe(c.html);
      expect(renderText(blocks)).toBe(c.text);
      expect(imagesWithoutAlt(blocks)).toBe(c.images_without_alt);
      lint(c.html);
    });
  }
});

describe("renderHtml", () => {
  const ALL: Block[] = [
    { type: "heading", text: "What's <new> in {{first_name}}'s December", level: 1 },
    { type: "text", text: "Hi {{first_name}},\nhere is a first look & more." },
    { type: "image", url: "https://cdn.acme.com/a.png", alt: "Dashboard", link: "https://acme.com" },
    { type: "button", label: "Try it <early>", url: "https://acme.com/try?a=1&b=2", align: "center" },
    { type: "footer", text: "You get this because you signed up.", address: "1 Main St" },
  ];

  it("escapes text and keeps variables", () => {
    const out = renderHtml(ALL, "Preview line");
    expect(out).toContain("What&#x27;s &lt;new&gt; in {{first_name}}&#x27;s December</h1>");
    expect(out).toContain("Hi {{first_name}},<br>here is a first look &amp; more.");
    expect(out).toContain('href="https://acme.com/try?a=1&amp;b=2"');
    expect(out).toContain("You get this because you signed up.<br>1 Main St<br>");
    expect(out).toContain(">Preview line</div>");
  });

  it("always has the unsubscribe link", () => {
    expect(renderHtml([{ type: "text", text: "Hi" }])).toContain('href="{{unsubscribe_url}}"');
    expect(renderText([{ type: "text", text: "Hi" }])).toContain("Unsubscribe: {{unsubscribe_url}}");
  });

  it("picks readable button text", () => {
    expect(textColorFor("#f5f5f5")).toBe("#0e0e11");
    expect(textColorFor("#111111")).toBe("#ffffff");
  });
});
