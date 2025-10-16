import { Resend } from 'resend'
import { env } from '@/lib/env'

const resendKey = env.RESEND_API_KEY

type ResendLike = {
  emails: {
    send: (payload: Parameters<Resend['emails']['send']>[0]) => Promise<ReturnType<Resend['emails']['send']>>
  }
}

const createStubbedResend = (): ResendLike => ({
  emails: {
    async send(payload) {
      console.warn('[email] Resend API key missing. Skipping email send.', {
        to: payload.to,
        subject: (payload as { subject?: string }).subject,
      })
      return { data: null, error: null } as ReturnType<Resend['emails']['send']>
    },
  },
})

export const resend: ResendLike = resendKey ? new Resend(resendKey) : createStubbedResend()

export async function sendHotDealAlert(
  to: string,
  dealTitle: string,
  dealUrl: string,
  temperature: number
) {
  await resend.emails.send({
    from: 'alerts@yourdomain.com',
    to,
    subject: `🔥 Hot Deal Alert: ${dealTitle}`,
    html: `
      <h1>New Hot Deal!</h1>
      <h2>${dealTitle}</h2>
      <p>Temperature: ${temperature}°</p>
      <a href="${dealUrl}">View Deal</a>
    `,
  })
}

export async function sendWelcomeEmail(to: string, username: string) {
  await resend.emails.send({
    from: 'welcome@yourdomain.com',
    to,
    subject: 'Welcome to Morocco Deals!',
    html: `
      <h1>Welcome ${username}!</h1>
      <p>Start discovering the hottest deals in Morocco.</p>
    `,
  })
}
