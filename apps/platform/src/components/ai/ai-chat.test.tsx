import { StrictMode } from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { AiSearchBar } from "./ai-chat";

const sendMessage = vi.hoisted(() => vi.fn());
vi.mock("@ai-sdk/react", () => ({
  useChat: () => ({ status: "ready", messages: [], sendMessage }),
}));
vi.mock("@lottiefiles/dotlottie-react", () => ({
  setWasmUrl: vi.fn(),
  DotLottieReact: () => null,
}));

afterEach(() => {
  localStorage.clear();
  sendMessage.mockReset();
});

it("sends the first prompt once across effect replays", () => {
  localStorage.setItem("ciao-ai-key-google", "test-only");
  render(<StrictMode><AiSearchBar initialInput=" First question " /></StrictMode>);
  expect(sendMessage).toHaveBeenCalledExactlyOnceWith({ text: "First question" });
});

it("keeps the draft when the participant needs to configure a key", () => {
  render(<AiSearchBar initialInput="First question" />);
  expect(sendMessage).not.toHaveBeenCalled();
  fireEvent.click(screen.getByTitle("Collapse"));
  expect(screen.getByPlaceholderText("Ask Ciao!")).toHaveValue("First question");
});
