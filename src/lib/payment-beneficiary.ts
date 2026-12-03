// Beneficiário exibido ao cliente nos avisos de pagamento (checkout, políticas e rodapé).
// Fonte única: nunca escrever o nome à mão em um componente.
export const PAYMENT_BENEFICIARY = 'MANGOFY TECNOLOGIA LTDA'

export const PAYMENT_BENEFICIARY_ROLE = 'intermediadora oficial da nossa plataforma de ecommerce'

// Frase completa usada nos avisos: nome + papel da intermediadora.
export const PAYMENT_BENEFICIARY_NOTICE = `${PAYMENT_BENEFICIARY}, ${PAYMENT_BENEFICIARY_ROLE}`
