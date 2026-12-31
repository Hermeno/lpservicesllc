import type { APIRoute } from 'astro'
import { tooMany } from '../data/limit'
import { addRequest, requestsToday } from '../data/requests'

const DAILY_LIMIT = 300

/** Receives the estimate form. */
export const POST: APIRoute = async (context) => {
  const form = await context.request.formData()
  const done = context.redirect('/contact/?sent#estimate', 303)

  // Only robots fill in the hidden field.
  if (form.get('website')) return done

  if (tooMany('request', 5, context) || requestsToday() >= DAILY_LIMIT) {
    const { phone } = context.locals.content.business.contacts
    return new Response(`We can't take another request online right now. Please call ${phone}.`, { status: 429 })
  }

  return addRequest(form) ? done : new Response('Please fill in your name, phone, and ZIP code.', { status: 400 })
}
