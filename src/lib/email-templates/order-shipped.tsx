import React from 'react'
import { Text } from '@react-email/components'
import type { TemplateEntry } from './registry'
import { OrderLayout, paragraph, previewOrder, type OrderEmailProps } from './order-layout'
const Email = (props: OrderEmailProps) => <OrderLayout {...props} title="Seu cooler foi enviado" preview="Seu pedido foi despachado. Confira o código de rastreio."><Text style={paragraph}>Seu pedido foi marcado como enviado pela nossa equipe.</Text><Text style={paragraph}>Código de rastreio: <strong>{props.trackingCode || 'A equipe enviará o código pelo WhatsApp da compra.'}</strong></Text><Text style={paragraph}>Guarde este código para acompanhar a entrega junto à transportadora. As primeiras movimentações podem aparecer após a atualização do transporte.</Text></OrderLayout>
export const template = { component: Email, subject: 'IcedCar — seu cooler foi enviado', displayName: 'Produto enviado', previewData: previewOrder } satisfies TemplateEntry