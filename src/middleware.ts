import { defineMiddleware } from 'astro:middleware'
import { isSignedIn } from './admin/auth'
import { content } from './data/content'

export const onRequest = defineMiddleware(async ({ cookies, isPrerendered, locals, redirect, request, routePattern }, next) => {
  if (isPrerendered) return next()

  // A preview arrives here twice, the second time with the texts the owner is still writing.
  locals.content ??= content()

  const isPanel = routePattern.startsWith('/admin')
  if (isPanel && routePattern !== '/admin/login' && !isSignedIn(cookies)) {
    return request.method === 'GET'
      ? redirect('/admin/login/')
      : new Response('Sua sessão terminou. Entre de novo em outra aba e depois clique em Salvar aqui.', { status: 401 })
  }

  const response = await next()
  response.headers.set('X-Content-Type-Options', 'nosniff')
  response.headers.set('X-Frame-Options', 'SAMEORIGIN')
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin')
  if (isPanel) response.headers.set('Cache-Control', 'no-store')
  return response
})
