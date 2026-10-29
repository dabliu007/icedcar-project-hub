import React from 'react'
import { Text } from '@react-email/components'
import type { TemplateEntry } from './registry'
import { OrderLayout, paragraph, previewOrder, type OrderEmailProps } from './order-layout'
const Email = (props: OrderEmailProps) => <OrderLayout {...props} title="Pedido concluído" preview="Seu pedido foi marcado como entregue."><Text style={paragraph}>Nossa equipe marcou o seu pedido como entregue. Obrigado por escolher a IcedCar!</Text><Text style={paragraph}>Se o produto ainda não chegou ou você precisa de ajuda com o pedido, fale com nossa equipe pelo mesmo WhatsApp utilizado na personalização.</Text></OrderLayout>
export const template = { component: Email, subject: 'IcedCar — pedido concluído', displayName: 'Pedido concluído', previewData: previewOrder } satisfies TemplateEntry