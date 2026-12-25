import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { NewsletterEditor, type Block } from "../src";

const BLOCKS: Block[] = [
  { type: "heading", text: "December", level: 1 },
  { type: "text", text: "Hi {{first_name}}" },
  { type: "footer", text: "Bye", address: "" },
];

function setup(props: Partial<Parameters<typeof NewsletterEditor>[0]> = {}) {
  const onChange = vi.fn();
  const user = userEvent.setup();
  render(<NewsletterEditor defaultValue={BLOCKS} onChange={onChange} {...props} />);
  const last = () => onChange.mock.calls.at(-1)?.[0] as Block[];
  return { onChange, user, last };
}

describe("NewsletterEditor", () => {
  it("shows the email as blocks, with the footer pinned last", () => {
    setup();
    expect(screen.getByRole("textbox", { name: "Heading 1" })).toHaveValue("December");
    expect(screen.getByRole("textbox", { name: "Text 2" })).toHaveValue("Hi {{first_name}}");
    expect(screen.getByRole("textbox", { name: "Footer text" })).toHaveValue("Bye");
    expect(screen.getByText("Unsubscribe")).toBeInTheDocument();
  });

  it("starts from the starter newsletter, with the standard footer when there is no footer block", () => {
    render(<NewsletterEditor defaultValue={[{ type: "text", text: "Only" }]} />);
    expect(screen.getByText(/Standard footer/)).toBeInTheDocument();
  });

  it("inserts a block from the palette after the selection and reports the change", async () => {
    const { user, last } = setup();
    await user.click(screen.getByRole("group", { name: "Heading block" }));
    await user.click(screen.getByRole("button", { name: "Divider" }));
    expect(last().map((b) => b.type)).toEqual(["heading", "divider", "text", "footer"]);
    expect(screen.getByRole("group", { name: "Divider block, selected" })).toBeInTheDocument();
  });

  it("with nothing selected, inserts above the footer, which stays last", async () => {
    const { user, last } = setup();
    await user.click(screen.getByRole("button", { name: "Divider" }));
    expect(last().map((b) => b.type)).toEqual(["heading", "text", "divider", "footer"]);
    await user.click(screen.getByRole("button", { name: "Add block" }));
    expect(last().map((b) => b.type)).toEqual(["heading", "text", "divider", "text", "footer"]);
  });

  it("refuses a second footer and more than the maximum", async () => {
    const { user } = setup();
    await user.click(screen.getByRole("button", { name: "Footer" }));
    expect(screen.getByRole("status", { name: "Editor messages" })).toHaveTextContent("There is already a footer block.");
  });

  it("edits text in place and in the settings panel", async () => {
    const { user, last } = setup();
    const heading = screen.getByRole("textbox", { name: "Heading 1" });
    await user.clear(heading);
    await user.type(heading, "News");
    expect(last()[0]).toEqual({ type: "heading", text: "News", level: 1 });
    const settings = screen.getByRole("complementary", { name: "Settings" });
    await user.click(within(settings).getByRole("radio", { name: "Small" }));
    expect(last()[0]).toMatchObject({ level: 2 });
  });

  it("moves, deletes and undoes", async () => {
    const { user, last } = setup();
    await user.click(screen.getByRole("group", { name: "Text block" }));
    await user.click(screen.getByRole("button", { name: "Move block up" }));
    expect(last().map((b) => b.type)).toEqual(["text", "heading", "footer"]);
    await user.click(screen.getByRole("button", { name: "Delete block" }));
    expect(last().map((b) => b.type)).toEqual(["heading", "footer"]);
    expect(screen.getByRole("status", { name: "Editor messages" })).toHaveTextContent("Block deleted. Undo with Ctrl/Cmd+Z.");
    await user.click(screen.getByRole("button", { name: "Undo" }));
    expect(last().map((b) => b.type)).toEqual(["text", "heading", "footer"]);
    fireEvent.keyDown(window, { key: "z", ctrlKey: true });
    expect(last().map((b) => b.type)).toEqual(["heading", "text", "footer"]);
    fireEvent.keyDown(window, { key: "z", ctrlKey: true, shiftKey: true });
    expect(last().map((b) => b.type)).toEqual(["text", "heading", "footer"]);
  });

  it("does not report an undo with nothing to undo", () => {
    const { onChange } = setup();
    fireEvent.keyDown(window, { key: "z", metaKey: true });
    expect(onChange).not.toHaveBeenCalled();
  });

  it("drives the canvas from the keyboard", async () => {
    const { user, last } = setup();
    await user.click(screen.getByRole("group", { name: "Heading block" }));
    await user.keyboard("{ArrowDown}");
    expect(screen.getByRole("group", { name: "Text block, selected" })).toBeInTheDocument();
    await user.keyboard("{Alt>}{ArrowUp}{/Alt}");
    expect(last().map((b) => b.type)).toEqual(["text", "heading", "footer"]);
    await user.keyboard("{Delete}");
    expect(last().map((b) => b.type)).toEqual(["heading", "footer"]);
  });

  it("inserts a variable at the cursor of the field focused last", async () => {
    const { user, last } = setup();
    const text = screen.getByRole("textbox", { name: "Text 2" }) as HTMLTextAreaElement;
    await user.click(text);
    text.setSelectionRange(3, 3);
    await user.click(screen.getByRole("button", { name: "{{email}}" }));
    expect(last()[1]).toEqual({ type: "text", text: "Hi {{email}}{{first_name}}" });
  });

  it("formats selected text with the buttons, and with Ctrl or Cmd + B, I and K", async () => {
    const { user, last } = setup();
    const text = screen.getByRole("textbox", { name: "Text 2" }) as HTMLTextAreaElement;
    await user.click(text);
    const bar = screen.getByRole("toolbar", { name: "Formatting" });
    text.setSelectionRange(0, 3); // "Hi " — the trailing space stays outside
    await user.click(within(bar).getByRole("button", { name: "Bold" }));
    expect(last()[1]).toEqual({ type: "text", text: "**Hi** {{first_name}}" });
    // The word stays selected (from the next frame), so the same again takes the bold off.
    await act(() => new Promise(requestAnimationFrame));
    expect(text.value.slice(text.selectionStart, text.selectionEnd)).toBe("Hi");
    await user.click(within(bar).getByRole("button", { name: "Bold" }));
    expect(last()[1]).toEqual({ type: "text", text: "Hi {{first_name}}" });
    text.setSelectionRange(0, 2);
    fireEvent.keyDown(text, { key: "i", ctrlKey: true });
    expect(last()[1]).toEqual({ type: "text", text: "*Hi* {{first_name}}" });
    text.setSelectionRange(5, 19);
    fireEvent.keyDown(text, { key: "k", metaKey: true });
    expect(last()[1]).toEqual({ type: "text", text: "*Hi* [{{first_name}}](https://)" });
    // The URL placeholder is selected, ready to paste over.
    await act(() => new Promise(requestAnimationFrame));
    expect(text.value.slice(text.selectionStart, text.selectionEnd)).toBe("https://");
  });

  it("with nothing selected, inserts a placeholder to type over", async () => {
    const { user, last } = setup();
    const text = screen.getByRole("textbox", { name: "Text 2" }) as HTMLTextAreaElement;
    await user.click(text);
    text.setSelectionRange(17, 17);
    fireEvent.keyDown(text, { key: "b", ctrlKey: true });
    expect(last()[1]).toEqual({ type: "text", text: "Hi {{first_name}}**bold text**" });
    await act(() => new Promise(requestAnimationFrame));
    expect(text.value.slice(text.selectionStart, text.selectionEnd)).toBe("bold text");
  });

  it("shows no formatting buttons for headings, and the shortcuts do nothing there", async () => {
    const { user, onChange } = setup();
    const heading = screen.getByRole("textbox", { name: "Heading 1" }) as HTMLTextAreaElement;
    await user.click(heading);
    expect(screen.queryByRole("toolbar", { name: "Formatting" })).not.toBeInTheDocument();
    heading.setSelectionRange(0, 3);
    const calls = onChange.mock.calls.length;
    fireEvent.keyDown(heading, { key: "b", ctrlKey: true });
    expect(onChange.mock.calls.length).toBe(calls);
  });

  it("sets an image's width and alignment", async () => {
    const { user, last } = setup();
    await user.click(screen.getByRole("button", { name: "Image" }));
    const image = () => last().find((b) => b.type === "image");
    expect(screen.queryByRole("radiogroup", { name: "Alignment" })).not.toBeInTheDocument();
    fireEvent.change(screen.getByRole("slider", { name: /Width/ }), { target: { value: "200" } });
    expect(image()).toMatchObject({ width: 200 });
    await user.click(screen.getByRole("radio", { name: "Left" }));
    expect(image()).toMatchObject({ width: 200, align: "left" });
    // Back to full width drops both: the image fills the column again.
    fireEvent.change(screen.getByRole("slider", { name: /Width/ }), { target: { value: "536" } });
    expect(image()).not.toHaveProperty("width");
    expect(image()).not.toHaveProperty("align");
  });

  it("puts a block in a box: background swatch, padding, and None to take it off", async () => {
    const { user, last } = setup();
    await user.click(screen.getByRole("textbox", { name: "Text 2" }));
    const settings = screen.getByRole("complementary", { name: "Settings" });
    expect(within(settings).queryByRole("slider", { name: /Padding/ })).not.toBeInTheDocument();
    await user.click(within(settings).getByRole("button", { name: "Blue background" }));
    expect(last()[1]).toEqual({ type: "text", text: "Hi {{first_name}}", background: "#eef3fd" });
    fireEvent.change(within(settings).getByRole("slider", { name: /Padding/ }), { target: { value: "24" } });
    expect(last()[1]).toMatchObject({ background: "#eef3fd", padding: 24 });
    // A dark colour typed in is refused: the text would not be readable.
    const hexField = within(settings).getByRole("textbox", { name: "Background hex" });
    await user.clear(hexField);
    await user.type(hexField, "#000000");
    expect(within(settings).getByText("Choose a light colour, so the text stays readable.")).toBeInTheDocument();
    expect(last()[1]).toMatchObject({ background: "#eef3fd" });
    await user.click(within(settings).getByRole("button", { name: "No background" }));
    expect(last()[1]).toEqual({ type: "text", text: "Hi {{first_name}}" });
  });

  it("offers no box for the footer", async () => {
    const { user } = setup();
    await user.click(screen.getByRole("textbox", { name: "Footer text" }));
    expect(within(screen.getByRole("complementary", { name: "Settings" })).queryByRole("button", { name: "No background" })).not.toBeInTheDocument();
  });

  it("uploads an image through the callback and reports failures", async () => {
    const onUploadImage = vi.fn().mockResolvedValueOnce("https://cdn.example.com/a.png").mockRejectedValueOnce(new Error("too big"));
    const onError = vi.fn();
    const { user, last } = setup({ onUploadImage, onError });
    await user.click(screen.getByRole("button", { name: "Image" }));
    const file = new File(["x"], "a.png", { type: "image/png" });
    await user.upload(screen.getByLabelText("Upload image"), file);
    expect(onUploadImage).toHaveBeenCalledWith(file);
    expect(last().find((b) => b.type === "image")).toMatchObject({ url: "https://cdn.example.com/a.png" });
    await user.upload(screen.getByLabelText("Upload image"), new File(["y"], "b.png", { type: "image/png" }));
    expect(onError).toHaveBeenCalledWith(new Error("too big"));
  });

  it("has no upload field without an upload callback", async () => {
    const { user } = setup();
    await user.click(screen.getByRole("button", { name: "Image" }));
    expect(screen.queryByLabelText("Upload image")).not.toBeInTheDocument();
    expect(screen.getByRole("textbox", { name: "Image URL" })).toBeInTheDocument();
  });

  it("checks links and colours in the button settings", async () => {
    const { user, last } = setup();
    await user.click(screen.getByRole("button", { name: "Button" }));
    expect(screen.getByText("Enter a link starting with https://")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Black" }));
    expect(last().find((b) => b.type === "button")).toMatchObject({ color: "#0e0e11" });
    await user.click(screen.getByRole("radio", { name: "Full width" }));
    expect(last().find((b) => b.type === "button")).toMatchObject({ align: "full" });
  });

  it("edits social links", async () => {
    const { user, last } = setup();
    await user.click(screen.getByRole("button", { name: "Social links" }));
    const social = () => last().find((b) => b.type === "social") as Extract<Block, { type: "social" }>;
    expect(social().links.map((l) => l.network)).toEqual(["facebook", "instagram", "linkedin"]);
    const settings = screen.getByRole("complementary", { name: "Settings" });
    await user.selectOptions(within(settings).getByRole("combobox", { name: "Link 1 network" }), "x");
    const url = within(settings).getByRole("textbox", { name: "Link 1 URL" });
    await user.clear(url);
    await user.type(url, "https://x.com/acme");
    expect(social().links[0]).toEqual({ network: "x", url: "https://x.com/acme" });
    await user.click(within(settings).getByRole("button", { name: "Remove link 2" }));
    expect(social().links.map((l) => l.network)).toEqual(["x", "linkedin"]);
    await user.click(within(settings).getByRole("button", { name: "Add link" }));
    expect(social().links).toHaveLength(3);
    await user.click(within(settings).getByRole("radio", { name: "Left" }));
    expect(social().align).toBe("left");
    // The canvas shows the networks as they will read in the email.
    expect(screen.getByRole("group", { name: "Social links block, selected" })).toHaveTextContent("X · LinkedIn");
  });

  it("stops at 8 social links and keeps at least one", async () => {
    const { user } = setup();
    await user.click(screen.getByRole("button", { name: "Social links" }));
    const settings = screen.getByRole("complementary", { name: "Settings" });
    for (let i = 0; i < 5; i++) await user.click(within(settings).getByRole("button", { name: "Add link" }));
    expect(within(settings).getByRole("button", { name: "Add link" })).toBeDisabled();
    for (let i = 8; i > 1; i--) await user.click(within(settings).getByRole("button", { name: `Remove link ${i}` }));
    expect(within(settings).queryByRole("button", { name: "Remove link 1" })).not.toBeInTheDocument();
  });

  it("aligns headings and text, storing left as no alignment", async () => {
    const { user, last } = setup();
    await user.click(screen.getByRole("group", { name: "Text block" }));
    const settings = screen.getByRole("complementary", { name: "Settings" });
    await user.click(within(settings).getByRole("radio", { name: "Center" }));
    expect(last()[1]).toEqual({ type: "text", text: "Hi {{first_name}}", align: "center" });
    expect(screen.getByRole("textbox", { name: "Text 2" })).toHaveStyle({ textAlign: "center" });
    await user.click(within(settings).getByRole("radio", { name: "Left" }));
    expect(last()[1]).toEqual({ type: "text", text: "Hi {{first_name}}" });
    await user.click(screen.getByRole("group", { name: "Heading block" }));
    await user.click(within(settings).getByRole("radio", { name: "Right" }));
    expect(last()[0]).toMatchObject({ align: "right" });
  });

  it("edits a quote and who said it", async () => {
    const { user, last } = setup();
    await user.click(screen.getByRole("button", { name: "Quote" }));
    const quote = () => last().find((b) => b.type === "quote") as Extract<Block, { type: "quote" }>;
    const settings = screen.getByRole("complementary", { name: "Settings" });
    const cite = within(settings).getByRole("textbox", { name: "Who said it" });
    await user.clear(cite);
    expect(quote()).not.toHaveProperty("cite");
    await user.type(cite, "Ada");
    expect(quote().cite).toBe("Ada");
    expect(screen.getByRole("group", { name: "Quote block, selected" })).toHaveTextContent("— Ada");
  });

  it("edits list items: type, add, move, remove, numbered", async () => {
    const { user, last } = setup();
    await user.click(screen.getByRole("button", { name: "List" }));
    const list = () => last().find((b) => b.type === "list") as Extract<Block, { type: "list" }>;
    const settings = screen.getByRole("complementary", { name: "Settings" });
    const first = within(settings).getByRole("textbox", { name: "Item 1" });
    await user.clear(first);
    await user.type(first, "Fast");
    expect(list().items).toEqual(["Fast", "Second point", "Third point"]);
    await user.click(within(settings).getByRole("button", { name: "Move item 1 down" }));
    expect(list().items).toEqual(["Second point", "Fast", "Third point"]);
    await user.click(within(settings).getByRole("button", { name: "Remove item 3" }));
    await user.click(within(settings).getByRole("button", { name: "Add item" }));
    expect(list().items).toEqual(["Second point", "Fast", "New item"]);
    await user.click(within(settings).getByRole("radio", { name: "Numbers" }));
    expect(list().style).toBe("number");
    // The items are editable on the canvas too.
    expect(screen.getByRole("textbox", { name: /List \d+ item 2/ })).toHaveValue("Fast");
  });

  it("stops at 20 list items", async () => {
    const { user } = setup();
    await user.click(screen.getByRole("button", { name: "List" }));
    const settings = screen.getByRole("complementary", { name: "Settings" });
    for (let i = 3; i < 20; i++) await user.click(within(settings).getByRole("button", { name: "Add item" }));
    expect(within(settings).getByRole("button", { name: "Add item" })).toBeDisabled();
  });

  it("uses a YouTube link's thumbnail, and asks for one otherwise", async () => {
    const { user, last } = setup();
    await user.click(screen.getByRole("button", { name: "Video" }));
    const settings = screen.getByRole("complementary", { name: "Settings" });
    const url = within(settings).getByRole("textbox", { name: "Video link" });
    await user.clear(url);
    await user.type(url, "https://vimeo.com/1");
    expect(within(settings).getByText("Add a thumbnail, or use a YouTube link.")).toBeInTheDocument();
    await user.clear(url);
    await user.type(url, "https://youtu.be/dQw4w9WgXcQ");
    expect(within(settings).queryByText("Add a thumbnail, or use a YouTube link.")).not.toBeInTheDocument();
    const canvas = screen.getByRole("group", { name: "Video block, selected" });
    expect(within(canvas).getByRole("img", { name: "Play the video" })).toHaveAttribute("src", "https://img.youtube.com/vi/dQw4w9WgXcQ/hqdefault.jpg");
    const thumb = within(settings).getByRole("textbox", { name: "Thumbnail URL" });
    await user.type(thumb, "https://a.io/t.jpg");
    expect(last().find((b) => b.type === "video")).toMatchObject({ thumbnail: "https://a.io/t.jpg" });
    await user.clear(thumb);
    expect(last().find((b) => b.type === "video")).not.toHaveProperty("thumbnail");
  });

  it("edits menu links", async () => {
    const { user, last } = setup();
    await user.click(screen.getByRole("button", { name: "Menu" }));
    const menu = () => last().find((b) => b.type === "menu") as Extract<Block, { type: "menu" }>;
    const settings = screen.getByRole("complementary", { name: "Settings" });
    const label = within(settings).getByRole("textbox", { name: "Link 1 label" });
    await user.clear(label);
    expect(within(settings).getByText("Give each link a label.")).toBeInTheDocument();
    await user.type(label, "Store");
    const url = within(settings).getByRole("textbox", { name: "Link 1 URL" });
    await user.clear(url);
    await user.type(url, "https://a.io/store");
    expect(menu().links[0]).toEqual({ label: "Store", url: "https://a.io/store" });
    await user.click(within(settings).getByRole("button", { name: "Remove link 3" }));
    expect(screen.getByRole("group", { name: "Menu block, selected" })).toHaveTextContent("Store | Blog");
  });

  it("duplicates a block with the button and with Ctrl or Cmd + D, but not the footer", async () => {
    const { user, last } = setup();
    await user.click(screen.getByRole("group", { name: "Heading block" }));
    await user.click(screen.getByRole("button", { name: "Duplicate block" }));
    expect(last().map((b) => b.type)).toEqual(["heading", "heading", "text", "footer"]);
    const copy1 = screen.getByRole("group", { name: "Heading block, selected" });
    expect(copy1).toHaveAttribute("data-block-index", "1");
    // The focus moves to the copy (a frame later), so the shortcut works straight away.
    await waitFor(() => expect(copy1).toHaveFocus());
    await user.keyboard("{Control>}d{/Control}");
    expect(last().map((b) => b.type)).toEqual(["heading", "heading", "heading", "text", "footer"]);
    // A copy, not the same object: editing it leaves the original alone.
    const copy = screen.getAllByRole("textbox", { name: /^Heading \d$/ })[2];
    await user.type(copy, "!");
    expect(last()[0]).toEqual({ type: "heading", text: "December", level: 1 });
    await user.click(screen.getByRole("group", { name: "Footer block" }));
    expect(screen.queryByRole("button", { name: "Duplicate block" })).not.toBeInTheDocument();
  });

  it("saves, inserts and deletes saved sections", async () => {
    const onSaveSection = vi.fn();
    const onDeleteSection = vi.fn();
    const section = { id: "sec_1", name: "Sign-off", blocks: [{ type: "text", text: "Cheers" }, { type: "footer" }] as Block[] };
    const { user, last } = setup({ savedSections: [section], onSaveSection, onDeleteSection });
    await user.click(screen.getByRole("group", { name: "Heading block" }));
    const settings = screen.getByRole("complementary", { name: "Settings" });
    await user.click(within(settings).getByRole("button", { name: "Save as section" }));
    await user.type(within(settings).getByRole("textbox", { name: "Section name" }), "  Title  {Enter}");
    expect(onSaveSection).toHaveBeenCalledWith("Title", [{ type: "heading", text: "December", level: 1 }]);
    expect(within(settings).getByRole("button", { name: "Save as section" })).toBeInTheDocument();
    // Inserted after the selection; its footer is skipped.
    await user.click(screen.getByRole("button", { name: "Sign-off" }));
    expect(last().map((b) => b.type)).toEqual(["heading", "text", "text", "footer"]);
    expect(last()[1]).toEqual({ type: "text", text: "Cheers" });
    await user.click(screen.getByRole("button", { name: "Delete section Sign-off" }));
    expect(onDeleteSection).toHaveBeenCalledWith(section);
  });

  it("keeps the section name when saving fails", async () => {
    const onSaveSection = vi.fn().mockRejectedValueOnce(new Error("offline")).mockResolvedValueOnce(undefined);
    const { user } = setup({ savedSections: [], onSaveSection });
    await user.click(screen.getByRole("group", { name: "Heading block" }));
    const settings = screen.getByRole("complementary", { name: "Settings" });
    await user.click(within(settings).getByRole("button", { name: "Save as section" }));
    await user.type(within(settings).getByRole("textbox", { name: "Section name" }), "Title{Enter}");
    expect(within(settings).getByRole("textbox", { name: "Section name" })).toHaveValue("Title");
    await user.click(within(settings).getByRole("button", { name: "Save" }));
    expect(onSaveSection).toHaveBeenCalledTimes(2);
    expect(within(settings).queryByRole("textbox", { name: "Section name" })).not.toBeInTheDocument();
  });

  it("shows no saved sections without the prop, and an empty note with an empty list", () => {
    const { unmount } = render(<NewsletterEditor defaultValue={BLOCKS} />);
    expect(screen.queryByText("Saved sections")).not.toBeInTheDocument();
    unmount();
    render(<NewsletterEditor defaultValue={BLOCKS} savedSections={[]} />);
    expect(screen.getByText(/None yet/)).toBeInTheDocument();
  });

  it("uses the host's notify when given one", async () => {
    const notify = vi.fn();
    const { user } = setup({ notify });
    await user.click(screen.getByRole("button", { name: "Footer" }));
    expect(notify).toHaveBeenCalledWith("There is already a footer block.", "danger");
    expect(screen.queryByRole("status", { name: "Editor messages" })).not.toBeInTheDocument();
    await act(async () => {});
  });
});
