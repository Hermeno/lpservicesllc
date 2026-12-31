import type { APIRoute } from 'astro'
import { forms, isSection } from '../../admin/forms'
import { read } from '../../admin/read'

/** Answers with a page of the site as it would be with what is in the form, without saving anything. */
export const POST: APIRoute = async ({ locals, request, rewrite, url }) => {
  const section = url.searchParams.get('section') ?? undefined
  if (!isSection(section)) return new Response(null, { status: 404 })

  const draft = read(section, await request.clone().formData(), { draft: true })
  locals.content = { ...locals.content, [section]: draft }
  return rewrite(forms[section].path)
}
