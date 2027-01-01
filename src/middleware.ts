import { SERVER_URL } from 'astro:env/client'
import { defineMiddleware } from 'astro:middleware'
import { signedInUser } from './admin/auth'
import { content } from './data/content'

/** A long request for an estimate takes about 10 KB. Only the panel sends more, and a huge form can stop a small server. */
const VISITOR_LIMIT = 100 * 1024

export const onRequest = defineMiddleware(async ({ cookies, isPrerendered, locals, redirect, request, routePattern }, next) => {
  // The server is built without the disk where the data is, and robots.txt and the photos do not need it.
  if (isPrerendered && !SERVER_URL) return next()

  // A preview arrives here twice, the second time with the texts the owner is still writing.
  locals.content ??= content()
  if (isPrerendered) return next()

  const isPanel = routePattern.startsWith('/admin')
  if (isPanel) locals.user = signedInUser(cookies)

  if (isPanel && !locals.user && routePattern !== '/admin/login') {
    return request.method === 'GET'
      ? redirect('/admin/login/')
      : new Response('Sua sessão terminou. Entre de novo em outra aba e depois clique em Salvar aqui.', { status: 401 })
  }

  const size = Number(request.headers.get('content-length') ?? (request.body ? Infinity : 0))
  if (!locals.user && size > VISITOR_LIMIT) return new Response(null, { status: 413 })

  const response = await next()
  response.headers.set('X-Content-Type-Options', 'nosniff')
  response.headers.set('X-Frame-Options', 'SAMEORIGIN')
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin')
  if (isPanel) response.headers.set('Cache-Control', 'no-store')
  return response
})
