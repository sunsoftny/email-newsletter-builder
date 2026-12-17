import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { blockProblem, LayoutPicker, LAYOUTS, STARTER, validateBlocks, type Block } from "../src";
import { LAYOUTS as SERVER_LAYOUTS } from "../src/server";

describe("LAYOUTS", () => {
  it("are valid once their button links are filled in, with unique ids and the footer last", () => {
    expect(new Set(LAYOUTS.map((l) => l.id)).size).toBe(LAYOUTS.length);
    for (const layout of LAYOUTS) {
      // The only thing left to do: the editor asks for each button's link.
      for (const b of layout.blocks) expect(blockProblem(b), `${layout.id} ${b.type}`).toBe(b.type === "button" ? "add a link starting with https://" : null);
      const filled = layout.blocks.map((b): Block => (b.type === "button" ? { ...b, url: "https://acme.com" } : b));
      expect(validateBlocks(filled), layout.id).toBeNull();
      const footer = layout.blocks.findIndex((b) => b.type === "footer");
      expect(footer === -1 || footer === layout.blocks.length - 1, layout.id).toBe(true);
      expect(layout.name.length).toBeGreaterThan(0);
      expect(layout.description.length).toBeGreaterThan(0);
    }
  });

  it("start with Blank and Simple, which is the starter newsletter", () => {
    expect(LAYOUTS.map((l) => l.id).slice(0, 2)).toEqual(["blank", "simple"]);
    expect(LAYOUTS[0].blocks).toEqual([]);
    expect(LAYOUTS[1].blocks).toEqual(STARTER);
  });

  it("are available without React too", () => {
    expect(SERVER_LAYOUTS).toBe(LAYOUTS);
  });
});

describe("LayoutPicker", () => {
  it("lists every layout with a sketch, and hands back a copy of the one picked", async () => {
    const onPick = vi.fn();
    render(<LayoutPicker onPick={onPick} />);
    const options = screen.getAllByRole("button");
    expect(options.map((o) => o.getAttribute("aria-label"))).toEqual(LAYOUTS.map((l) => `${l.name}: ${l.description}`));
    const digest = screen.getByRole("button", { name: /^Monthly digest/ });
    // The sketch draws one shape per block (no footer shape: it is always there).
    const digestLayout = LAYOUTS.find((l) => l.id === "digest")!;
    expect(within(digest).getAllByTestId("sketch-block")).toHaveLength(digestLayout.blocks.filter((b) => b.type !== "footer").length);
    await userEvent.click(digest);
    const picked = onPick.mock.calls[0][0];
    expect(picked).toEqual(digestLayout);
    // A copy: editing it must not change the shared layout.
    expect(picked.blocks).not.toBe(digestLayout.blocks);
    expect(picked.blocks[0]).not.toBe(digestLayout.blocks[0]);
  });

  it("can offer a chosen set", () => {
    render(<LayoutPicker onPick={() => {}} layouts={LAYOUTS.slice(0, 2)} />);
    expect(screen.getAllByRole("button")).toHaveLength(2);
  });
});
