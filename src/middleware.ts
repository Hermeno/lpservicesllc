import { defineMiddleware } from 'astro:middleware'
import { content } from './data/content'

export const onRequest = defineMiddleware(async ({ isPrerendered, locals }, next) => {
  if (isPrerendered) return next()

  locals.content = content()
  const response = await next()
  response.headers.set('X-Content-Type-Options', 'nosniff')
  response.headers.set('X-Frame-Options', 'SAMEORIGIN')
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin')
  return response
})
