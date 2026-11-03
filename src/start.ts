import { createStart, createCsrfMiddleware, createMiddleware } from "@tanstack/react-start";

import { renderErrorPage } from "./lib/error-page";
import { attachSupabaseAuth } from "@/integrations/supabase/auth-attacher";
import { ADMIN_KEY_HEADER, storedAdminKey } from "@/lib/admin-access";

// Sends the owner's private admin-link code (if saved on this device) so admin server
// functions work outside the preview; they still verify login and admin role.
const attachAdminKey = createMiddleware({ type: "function" }).client(async ({ next }) => {
  const key = storedAdminKey();
  return next(key ? { headers: { [ADMIN_KEY_HEADER]: key } } : undefined);
});

const errorMiddleware = createMiddleware().server(async ({ next, request }) => {
  if (new URL(request.url).pathname.startsWith("/lovable/")) {
    return next();
  }
  try {
    return await next();
  } catch (error) {
    if (error != null && typeof error === "object" && "statusCode" in error) {
      throw error;
    }
    console.error(error);
    return new Response(renderErrorPage(), {
      status: 500,
      headers: { "content-type": "text/html; charset=utf-8" },
    });
  }
});

// Start installs this automatically when src/start.ts is absent; defining the
// file opts out, so re-add it explicitly to keep server functions protected
// from cross-site requests.
const csrfMiddleware = createCsrfMiddleware({
  filter: (ctx) => ctx.handlerType === "serverFn",
});

export const startInstance = createStart(() => ({
  functionMiddleware: [attachSupabaseAuth, attachAdminKey],
  requestMiddleware: [errorMiddleware, csrfMiddleware],
}));
