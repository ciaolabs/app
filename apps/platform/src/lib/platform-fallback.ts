import type { NextRequest } from "next/server";

export const platformPagesOrigin = "https://platform.ciaobang.pages.dev";

export function pagesCallbackUri(request: NextRequest) {
  if (
    request.nextUrl.hostname === "ciao-platform.vercel.app" &&
    request.headers.get("x-ciao-pages-origin") === platformPagesOrigin
  ) {
    return `${platformPagesOrigin}/callback`;
  }
  return undefined;
}
