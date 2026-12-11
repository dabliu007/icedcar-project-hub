import { createContext, useContext } from 'react'

// Beneficiário exibido ao cliente nos avisos de pagamento (checkout, políticas e rodapé).
// Fonte única: nunca escrever o nome à mão em um componente.
export const PAYMENT_BENEFICIARY = "PAGAR ME";

export const PAYMENT_BENEFICIARY_ROLE = "intermediadora oficial da nossa plataforma de ecommerce";

// Frase completa usada nos avisos: nome + papel da intermediadora.
export const PAYMENT_BENEFICIARY_NOTICE = `${PAYMENT_BENEFICIARY}, ${PAYMENT_BENEFICIARY_ROLE}`;

export const PaymentBeneficiaryContext = createContext(PAYMENT_BENEFICIARY)
export const usePaymentBeneficiary = () => useContext(PaymentBeneficiaryContext)

export function validatePaymentBeneficiary(value: unknown): string {
  if (typeof value !== 'string' || /[\u0000-\u001f\u007f]/.test(value)) throw new Error('Informe um nome válido para o beneficiário.')
  const name = value.trim().replace(/\s+/g, ' ')
  if (name.length < 2 || name.length > 120) throw new Error('O nome do beneficiário deve ter entre 2 e 120 caracteres.')
  return name
}
