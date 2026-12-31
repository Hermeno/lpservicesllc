import type { APIRoute } from 'astro'
import { addPhoto } from '../../data/uploads'

/** Receives a photo and answers with its address. */
export const POST: APIRoute = async ({ request }) => {
  const file = (await request.formData()).get('photo')
  const photo = file instanceof File && (await addPhoto(file))
  return photo ? new Response(photo) : new Response('Essa foto não abriu. Use uma foto em JPG, PNG ou WebP.', { status: 400 })
}
