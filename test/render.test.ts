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

  it("renders social links as a row of named links", () => {
    const blocks: Block[] = [{ type: "social", links: [{ network: "instagram", url: "https://instagram.com/acme" }, { network: "x", url: "https://x.com/acme?a=1&b=2" }] }];
    const out = renderHtml(blocks);
    lint(out);
    expect(out).toContain('<td align="center"');
    expect(out).toContain('<a href="https://instagram.com/acme" style="color:#33343a;font-weight:600;text-decoration:underline;">Instagram</a>');
    expect(out).toContain('href="https://x.com/acme?a=1&amp;b=2"');
    expect(out).toContain("&middot;");
    expect(renderHtml([{ ...blocks[0], align: "left" } as Block])).toContain('<td align="left"');
    expect(renderText(blocks)).toContain("Instagram: https://instagram.com/acme\nX: https://x.com/acme?a=1&b=2");
  });

  it("stacks columns on narrow screens without CSS, with a fixed table for Outlook", () => {
    const out = renderHtml([{ type: "columns", columns: [{ heading: "One", text: "First" }, { heading: "Two", text: "Second" }] }]);
    lint(out);
    // At most half of the 534px content width each: side by side on desktop, wrapped on a phone.
    const column = '<div style="display:inline-block;width:100%;max-width:266px;vertical-align:top;';
    expect(out.split(column)).toHaveLength(3);
    expect(out).not.toContain('width="50%"');
    expect(out.split("<!--[if mso]>")).toHaveLength(4);
    expect(out).toContain('<td width="266" valign="top" style="padding:0;">');
    expect(out.indexOf("First")).toBeLessThan(out.indexOf("Second"));
  });

  it("formats bold, italic and links in text and column text, and nothing else", () => {
    const out = renderHtml([
      { type: "text", text: "Hi **{{first_name}}**, *new* [docs](https://a.io/d?a=1&b=2) **[Shop](https://a.io/s)**" },
      { type: "columns", columns: [{ heading: "**H**", text: "See *this*" }, {}] },
      { type: "heading", text: "**Plain**" },
    ]);
    lint(out);
    const a = (href: string, label: string) => `<a href="${href}" style="color:#2a64e0;text-decoration:underline;">${label}</a>`;
    expect(out).toContain(`Hi <strong>{{first_name}}</strong>, <em>new</em> ${a("https://a.io/d?a=1&amp;b=2", "docs")} <strong>${a("https://a.io/s", "Shop")}</strong>`);
    expect(out).toContain("See <em>this</em>");
    expect(out).toContain(">**H**</p>");
    expect(out).toContain(">**Plain**</h1>");
  });

  it("leaves markup that is not well formed as typed", () => {
    const body = (text: string) => renderHtml([{ type: "text", text }]).split('<p style="margin:0 0 16px 0;">')[1].split("</p>")[0];
    expect(body("5 * 3 * 2 and ** spaced **")).toBe("5 * 3 * 2 and ** spaced **");
    expect(body("[x](javascript:alert(1)) [z]({{unsubscribe_url}})")).toBe("[x](javascript:alert(1)) [z]({{unsubscribe_url}})");
    expect(body('[a](https://x.io/"onmouseover=) *<b>*')).toBe("[a](https://x.io/&quot;onmouseover=) <em>&lt;b&gt;</em>");
    expect(body("**two\nlines**")).toBe("**two<br>lines**");
  });

  it("drops the markers in the text version and spells links out", () => {
    expect(renderText([{ type: "text", text: "Hi **you**, *new* [docs](https://a.io/d)" }])).toMatch(/^Hi you, new docs \(https:\/\/a\.io\/d\)\n\n/);
  });

  it("sizes and aligns narrower images, and only the image is the link", () => {
    expect(renderHtml([{ type: "image", url: "https://a.io/x.png", width: 536, align: "left" }])).toBe(renderHtml([{ type: "image", url: "https://a.io/x.png" }]));
    const out = renderHtml([
      { type: "image", url: "https://a.io/logo.png", width: 160 },
      { type: "image", url: "https://a.io/l.png", width: 200, align: "left", link: "https://a.io" },
    ]);
    lint(out);
    expect(out).toContain('<td align="center" style="padding:0;"><img src="https://a.io/logo.png" alt="" width="160" style="display:block;width:100%;max-width:160px;height:auto;border:0;border-radius:6px;margin:0 auto;">');
    expect(out).toContain('<td align="left" style="padding:0;"><a href="https://a.io" style="display:inline-block;"><img src="https://a.io/l.png" alt="" width="200" ');
  });

  it("centres a centred button outside Outlook too", () => {
    // align="center" alone is undone by an inline margin of 0 in browser-based clients.
    const out = renderHtml([{ type: "button", label: "Go", url: "https://a.io", align: "center" }, { type: "button", label: "Left", url: "https://a.io" }]);
    expect(out).toContain('align="center" style="margin:8px auto 20px auto;"');
    expect(out).toContain('align="left" style="margin:8px 0 20px 0;"');
  });

  it("picks readable button text", () => {
    expect(textColorFor("#f5f5f5")).toBe("#0e0e11");
    expect(textColorFor("#111111")).toBe("#ffffff");
  });
});

describe("renderHtml without validation first", () => {
  // Callers should validate, but the renderer must not emit markup from bad input either.
  const evil = (b: Record<string, unknown>) => renderHtml([b as unknown as Block]);

  it("keeps style values to the allowed ones", () => {
    const out = evil({ type: "button", label: "Go", url: "https://a.io", color: 'red;"><script>alert(1)</script>', radius: '0"><img onerror=x>' });
    expect(out).not.toMatch(/<script|onerror/);
    expect(out).toContain("background:#2a64e0;border-radius:6px;");
    expect(evil({ type: "spacer", height: '1px"><script>' })).toContain("height:24px;");
    expect(evil({ type: "spacer", height: 500 })).toContain("height:24px;");
    expect(evil({ type: "heading", text: "x", level: 'script><script>alert(1)</script' })).toContain("<h1 ");
  });

  it("keeps image widths in range", () => {
    const out = renderHtml([{ type: "image", url: "https://a.io/x.png", width: 9999, align: "right" } as unknown as Block]);
    expect(out).toContain('width="536"');
    expect(out).not.toContain("9999");
    expect(out).not.toContain("right");
  });

  it("keeps box backgrounds light and padding in range", () => {
    const out = renderHtml([
      { type: "text", text: "dark", background: "#000000" },
      { type: "text", text: "bad", background: "red;x:y" },
      { type: "text", text: "big", padding: 999 },
      { type: "divider", background: "#f4f4f6" },
    ] as unknown as Block[]);
    expect(out).not.toContain("#000000");
    expect(out).not.toContain("red;");
    expect(out).not.toContain("999");
    expect(out).toContain('<p style="margin:0 0 16px 0;">dark</p>');
    expect(out).not.toMatch(/bgcolor/);
  });

  it("drops links that are not http(s)", () => {
    const out = renderHtml([
      { type: "button", label: "Go", url: "javascript:alert(1)" },
      { type: "image", url: "javascript:alert(2)", alt: "x", link: "data:text/html,<script>" },
    ]);
    expect(out).not.toMatch(/javascript:|data:/);
    expect(renderText([{ type: "button", label: "Go", url: "javascript:alert(1)" }])).not.toContain("javascript:");
  });

  it("drops social links with an unknown network or a bad URL", () => {
    const out = evil({ type: "social", links: [{ network: "x", url: "javascript:alert(1)" }, { network: "<b>", url: "https://a.io" }, { network: "github", url: "https://github.com/acme" }], align: '"><script>' });
    expect(out).not.toMatch(/javascript:|<b>|<script/);
    expect(out).toContain(">GitHub</a>");
    expect(out).toContain('<td align="center"');
    expect(evil({ type: "social", links: "nope" })).not.toContain("undefined");
  });

  it("skips blocks of unknown types", () => {
    expect(evil({ type: "toString" })).not.toContain("undefined");
  });
});

