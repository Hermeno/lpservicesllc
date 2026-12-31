import { randomUUID } from 'node:crypto'
import sharp from 'sharp'
import { db } from './database'
import { PHOTO_TYPES, resize, widthsOf } from './photos'

const LARGEST = 1920
const DAY = 24 * 60 * 60 * 1000

/** Returns the address of the photo, or nothing when the file is not a photo this site can show. */
export async function addPhoto(file: File) {
  const image = Buffer.from(await file.arrayBuffer())
  const original = await sharp(image).metadata().catch(() => undefined)
  if (!original || !PHOTO_TYPES.includes(`image/${original.format}`)) return

  const { width, height } = original.autoOrient
  const scale = Math.min(1, LARGEST / Math.max(width, height))
  const photo = `/uploads/${randomUUID()}-${Math.round(width * scale)}x${Math.round(height * scale)}`
  const insert = db().prepare('insert into photo (photo, width, file, added) values (?, ?, ?, ?)')
  for (const size of widthsOf(photo)) insert.run(photo, size, await resize(image, size), Date.now())
  return photo
}

export function photoFile(photo: string, width: number) {
  return db().prepare('select file from photo where photo = ? and width = ?').get(photo, width)?.file as Uint8Array<ArrayBuffer> | undefined
}

/** Photos that were sent but are on no page. The day is there for the ones still waiting for “Salvar”. */
export function deleteUnusedPhotos() {
  db()
    .prepare('delete from photo where added < ? and not exists (select 1 from setting where instr(value, photo.photo))')
    .run(Date.now() - DAY)
}
