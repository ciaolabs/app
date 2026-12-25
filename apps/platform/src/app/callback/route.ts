import { handleAuth } from "@workos-inc/authkit-nextjs";
import type { NextRequest } from "next/server";

import { pagesCallbackUri, platformPagesOrigin } from "@/lib/platform-fallback";
import { routes } from "@/lib/routes";

const options: NonNullable<Parameters<typeof handleAuth>[0]> = {
  returnPathname: routes.surveys,
  onError: ({ error }) => {
    const message = error instanceof Error ? error.message : String(error);
    console.error("[callback] auth error:", message);
    return new Response(
      JSON.stringify({ error: { message: "Something went wrong", description: message } }),
      { status: 500, headers: { "Content-Type": "application/json" } },
    );
  },
};

const handlePrimaryCallback = handleAuth(options);
const handlePagesCallback = handleAuth({ ...options, baseURL: platformPagesOrigin });

export const GET = (request: NextRequest) =>
  pagesCallbackUri(request) ? handlePagesCallback(request) : handlePrimaryCallback(request);
