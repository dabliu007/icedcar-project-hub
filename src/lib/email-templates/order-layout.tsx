import React from 'react'
import { Body, Container, Head, Heading, Html, Preview, Text, Section, Hr, Button } from '@react-email/components'

export interface OrderEmailProps {
  name?: string
  orderRef?: string
  amount?: number
  items?: { title: string; quantity: number }[]
  trackingCode?: string
}
export const previewOrder = { name: 'Marina', orderRef: 'ICEXEMPLO', amount: 198.09, items: [{ title: 'Cooler personalizado 45L', quantity: 1 }], trackingCode: 'CODIGO-EXEMPLO' }
export function OrderLayout({ name, orderRef, amount, items, title, preview, children, action }: OrderEmailProps & { title: string; preview: string; children: React.ReactNode; action?: { label: string; href: string } }) {
  return <Html lang="pt-BR"><Head /><Preview>{preview}</Preview><Body style={styles.body}><Container style={styles.container}>
    <Text style={styles.brand}>IcedCar</Text><Hr style={styles.line} /><Text style={styles.eyebrow}>PEDIDO {orderRef || 'ICEDCAR'}</Text>
    <Heading style={styles.heading}>{title}</Heading><Text style={styles.text}>Olá{name ? `, ${name.split(' ')[0]}` : ''}!</Text>
    {children}
    <Section style={styles.summary}>{items?.map((item, i) => <Text key={i} style={styles.item}>{item.quantity} × {item.title}</Text>)}{typeof amount === 'number' && <Text style={styles.total}>Total do pedido: {amount.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</Text>}</Section>
    {action && <Button href={action.href} style={styles.button}>{action.label}</Button>}
    <Hr style={styles.line} /><Text style={styles.footer}>IcedCar · Cooler personalizado<br />www.icecar.com.br</Text>
  </Container></Body></Html>
}
export const paragraph = { fontSize: '15px', lineHeight: '24px', color: '#202528' }
const styles = {
  body: { backgroundColor: '#ffffff', fontFamily: 'Arial, sans-serif', margin: '0' },
  container: { maxWidth: '560px', padding: '32px 24px' },
  brand: { color: '#ee5b1d', fontWeight: '800', fontSize: '28px', margin: '0 0 24px' },
  line: { borderColor: '#e5e7eb', margin: '24px 0' },
  eyebrow: { color: '#6b7076', fontSize: '11px', margin: '24px 0 8px' },
  heading: { color: '#202528', fontSize: '26px', lineHeight: '34px', margin: '0 0 24px' },
  text: paragraph,
  summary: { backgroundColor: '#f5f5f5', padding: '16px', borderRadius: '6px', margin: '24px 0' },
  item: { color: '#202528', fontSize: '14px', margin: '0 0 8px' },
  total: { color: '#202528', fontSize: '16px', fontWeight: '700', margin: '8px 0 0' },
  button: { backgroundColor: '#ee5b1d', color: '#ffffff', padding: '14px 22px', borderRadius: '6px', fontSize: '14px', fontWeight: '700' },
  footer: { color: '#6b7076', fontSize: '12px', lineHeight: '20px' },
}