import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { HISTORY_LIMIT, useHistory } from "../src/history";

describe("useHistory", () => {
  it("undoes and redoes, and a new change clears redo", () => {
    const { result } = renderHook(() => useHistory(0));
    act(() => result.current.set(1));
    act(() => result.current.set((n) => n + 1));
    act(() => result.current.undo());
    expect(result.current.value).toBe(1);
    act(() => result.current.redo());
    expect(result.current.value).toBe(2);
    act(() => result.current.undo());
    act(() => result.current.set(9));
    expect(result.current.canRedo).toBe(false);
  });

  it("typing in one field within a second is one step", () => {
    const { result } = renderHook(() => useHistory(""));
    for (const v of ["H", "He", "Hel"]) act(() => result.current.set(v, "block-0"));
    act(() => result.current.set("Hel!", "block-1"));
    act(() => result.current.undo());
    expect(result.current.value).toBe("Hel");
    act(() => result.current.undo());
    expect(result.current.value).toBe("");
  });

  it(`keeps at least ${HISTORY_LIMIT} steps`, () => {
    const { result } = renderHook(() => useHistory(0));
    for (let i = 1; i <= 60; i++) act(() => result.current.set(i));
    for (let i = 0; i < HISTORY_LIMIT; i++) act(() => result.current.undo());
    expect(result.current.value).toBe(10);
    expect(result.current.canUndo).toBe(false);
  });
});
