import type { APIRoute } from 'astro'
import { signOut } from '../../admin/auth'

export const POST: APIRoute = ({ cookies, redirect }) => {
  signOut(cookies)
  return redirect('/admin/login/', 303)
}
