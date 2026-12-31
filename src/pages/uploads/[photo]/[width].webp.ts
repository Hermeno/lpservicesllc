import type { APIRoute } from 'astro'
import { photoFile } from '../../../data/uploads'

export const GET: APIRoute = ({ params }) => {
  const file = photoFile(`/uploads/${params.photo}`, Number(params.width))
  if (!file) return new Response(null, { status: 404 })

  return new Response(file, {
    headers: { 'Content-Type': 'image/webp', 'Cache-Control': 'public, max-age=31536000, immutable' },
  })
}
