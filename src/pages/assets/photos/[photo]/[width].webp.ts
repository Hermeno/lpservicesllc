import { readdirSync } from 'node:fs'
import type { APIRoute, GetStaticPaths } from 'astro'
import { resize, widthsOf } from '../../../../data/photos'

export const prerender = true

const FOLDER = 'src/assets/photos'

export const getStaticPaths: GetStaticPaths = () =>
  readdirSync(FOLDER)
    .map((file) => file.replace('.jpg', ''))
    .flatMap((photo) => widthsOf(photo).map((width) => ({ params: { photo, width: String(width) } })))

export const GET: APIRoute = async ({ params }) =>
  new Response(new Uint8Array(await resize(`${FOLDER}/${params.photo}.jpg`, Number(params.width))))
