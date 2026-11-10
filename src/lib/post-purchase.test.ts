import { QueryClient } from "@tanstack/react-query";
import { createRouter, rootRouteId } from "@tanstack/react-router";
import { describe, expect, it } from "vitest";

import { routeTree } from "@/routeTree.gen";
import { POST_PURCHASE_ROUTE } from "./post-purchase";

// Match routes without running loaders: jsdom has no server or network here.
const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });

describe("pós-compra", () => {
  it("confirms the purchase on the thank-you page", () => {
    expect(POST_PURCHASE_ROUTE).toBe("/obrigado");
    expect(router.matchRoutes(POST_PURCHASE_ROUTE).at(-1)?.routeId).not.toBe(rootRouteId);
  });

  it("no longer sends the buyer to the import invoice page", () => {
    expect(router.matchRoutes("/nota-fiscal").at(-1)?.routeId).toBe(rootRouteId);
  });
});
