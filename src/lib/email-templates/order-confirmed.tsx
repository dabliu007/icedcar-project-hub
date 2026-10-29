import React from 'react'
import { Text } from '@react-email/components'
import type { TemplateEntry } from './registry'
import { OrderLayout, paragraph, previewOrder, type OrderEmailProps } from './order-layout'
const Email = (props: OrderEmailProps) => <OrderLayout {...props} title="Pagamento confirmado" preview="Seu pagamento foi confirmado. Vamos acompanhar a personalização juntos."><Text style={paragraph}>Recebemos a confirmação do pagamento do seu pedido.</Text><Text style={paragraph}>Nossa equipe acompanha a personalização com você pelo WhatsApp da compra, por vídeos ou vídeo chamada. O cooler só será despachado após você aprovar a personalização.</Text><Text style={paragraph}>Você receberá o código de rastreio pelo WhatsApp ou por e-mail.</Text></OrderLayout>
export const template = { component: Email, subject: 'IcedCar — pagamento confirmado', displayName: 'Pedido confirmado', previewData: previewOrder } satisfies TemplateEntry