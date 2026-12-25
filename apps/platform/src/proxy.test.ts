// @vitest-environment node
import { unstable_doesMiddlewareMatch } from "next/experimental/testing/server";
import { expect, it, vi } from "vitest";
import { config } from "./proxy";

vi.mock("@ciaobang/auth/proxy", () => ({ makeAuthProxy: () => vi.fn() }));

it("skips public artwork but still matches pages and APIs", () => {
  for (const url of ["/connector-blob.avif", "/hero-sun-light-sm.avif"]) {
    expect(unstable_doesMiddlewareMatch({ config, url })).toBe(false);
  }
  for (const url of ["/app", "/app/account", "/sign-in", "/callback", "/surveys", "/api/asset.avif"]) {
    expect(unstable_doesMiddlewareMatch({ config, url })).toBe(true);
  }
});
