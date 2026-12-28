import { makeAuthProxy } from "@ciaobang/auth/proxy";

import { pagesCallbackUri } from "@/lib/platform-fallback";

export default makeAuthProxy(pagesCallbackUri);

export const config = {
  matcher: [
    "/((?!_next|[^/]+\\.avif$|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    "/(api|trpc)(.*)",
  ],
};
