import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { PAYMENT_BENEFICIARY, PAYMENT_BENEFICIARY_NOTICE, PAYMENT_BENEFICIARY_ROLE } from "@/lib/payment-beneficiary";
import { SafePurchaseNotice } from "@/components/safe-purchase-notice";
import { PixPayment } from "./pix-payment";
import { PixSecurityModal } from "./pix-security-modal";

afterEach(cleanup);

const noop = () => {};

describe("Beneficiário do Pix", () => {
  it("é a MANGOFY TECNOLOGIA, intermediadora oficial da plataforma", () => {
    expect(PAYMENT_BENEFICIARY).toBe("MANGOFY TECNOLOGIA");
    expect(PAYMENT_BENEFICIARY_ROLE).toBe("intermediadora oficial da nossa plataforma de ecommerce");
    expect(PAYMENT_BENEFICIARY_NOTICE).toBe(
      "MANGOFY TECNOLOGIA, intermediadora oficial da nossa plataforma de ecommerce",
    );
  });

  it("aparece com o papel da intermediadora no aviso que abre antes do Pix", () => {
    const { container } = render(<PixSecurityModal onConfirm={noop} onCancel={noop} />);

    expect(container.textContent).toContain("MANGOFY TECNOLOGIA");
    expect(container.textContent).toContain("intermediadora oficial da nossa plataforma de ecommerce");
  });

  it("aparece na tela do Pix", () => {
    const { container } = render(
      <PixPayment
        charge={{ transactionId: "test-1", orderRef: "ICTEST01", amount: 197, pixCode: "00020126TEST" }}
        onPaid={noop}
      />,
    );

    expect(container.textContent).toContain("MANGOFY TECNOLOGIA");
    expect(container.textContent).toContain("intermediadora oficial da nossa plataforma de ecommerce");
  });

  it("aparece no aviso de compra segura da loja", () => {
    const { container } = render(<SafePurchaseNotice />);

    expect(container.textContent).toContain("MANGOFY TECNOLOGIA");
    expect(container.textContent).toContain("intermediadora oficial da nossa plataforma de ecommerce");
  });
});
