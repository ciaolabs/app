import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { LazyAiSearchBar } from "./lazy-ai-search-bar";

const loaded = vi.hoisted(() => vi.fn());
vi.mock("./ai-chat", () => {
  loaded();
  return { AiSearchBar: ({ initialInput }: { initialInput: string }) => (
    <output>Opened with {initialInput}</output>
  ) };
});

describe("lazy assist", () => {
  it("keeps the input usable until submission and ignores unrelated gestures", async () => {
    render(<LazyAiSearchBar />);
    const input = screen.getByPlaceholderText("Ask Ciao!");
    fireEvent.scroll(window);
    fireEvent.pointerMove(window);
    fireEvent.touchStart(window);
    fireEvent.keyDown(document, { key: "a" });
    await vi.dynamicImportSettled();
    expect(loaded).not.toHaveBeenCalled();
    fireEvent.keyDown(document, { ctrlKey: true, key: "i" });
    expect(input).toHaveFocus();
    fireEvent.change(input, { target: { value: "Hello" } });
    await vi.dynamicImportSettled();
    expect(input).toHaveFocus();
    fireEvent.keyDown(input, { key: "Enter" });
    expect(await screen.findByText("Opened with Hello")).toBeInTheDocument();
  });

  it("opens on the first button click even without a prompt", async () => {
    render(<LazyAiSearchBar />);
    fireEvent.click(screen.getByRole("button", { name: "Ask Ciao!" }));
    expect(await screen.findByText("Opened with")).toBeInTheDocument();
  });
});
