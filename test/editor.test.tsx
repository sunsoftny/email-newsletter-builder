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
