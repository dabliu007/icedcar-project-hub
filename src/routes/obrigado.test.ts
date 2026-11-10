import { describe, expect, it } from "vitest";

import { Route } from "@/routes/obrigado";

const read = (search: Record<string, unknown>) =>
  (Route.options.validateSearch as (s: Record<string, unknown>) => Record<string, unknown>)(search);

describe("dados do pedido na página de obrigado", () => {
  it("keeps the paid total the checkout sends as a number", () => {
    expect(read({ valor: 197 })).toMatchObject({ valor: "197" });
    expect(read({ valor: "197.00" })).toMatchObject({ valor: "197.00" });
  });

  it("keeps the order number and the delivery date", () => {
    expect(read({ pedido: "IC123456", entrega: "chega em 5 dias úteis" })).toMatchObject({
      pedido: "IC123456",
      entrega: "chega em 5 dias úteis",
    });
  });
});
