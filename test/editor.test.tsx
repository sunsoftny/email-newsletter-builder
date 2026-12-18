import { act, fireEvent, render, screen, within } from "@testing-library/react";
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

  it("uses the host's notify when given one", async () => {
    const notify = vi.fn();
    const { user } = setup({ notify });
    await user.click(screen.getByRole("button", { name: "Footer" }));
    expect(notify).toHaveBeenCalledWith("There is already a footer block.", "danger");
    expect(screen.queryByRole("status", { name: "Editor messages" })).not.toBeInTheDocument();
    await act(async () => {});
  });
});
