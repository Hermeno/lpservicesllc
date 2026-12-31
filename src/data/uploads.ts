import { randomUUID } from 'node:crypto'
import sharp from 'sharp'
import { db } from './database'
import { PHOTO_TYPES, resize, widthsOf } from './photos'

const LARGEST = 1920

/**
 * Returns the address of the photo, or nothing when the file is not a photo this site can show.
 * shortcut: a photo taken off the site stays in the database, about 1 MB each; delete the unused ones if the disk ever gets full.
 */
export async function addPhoto(file: File) {
  const image = Buffer.from(await file.arrayBuffer())
  const original = await sharp(image).metadata().catch(() => undefined)
  if (!original || !PHOTO_TYPES.includes(`image/${original.format}`)) return

  const { width, height } = original.autoOrient
  const scale = Math.min(1, LARGEST / Math.max(width, height))
  const photo = `/uploads/${randomUUID()}-${Math.round(width * scale)}x${Math.round(height * scale)}`
  const insert = db().prepare('insert into photo (photo, width, file) values (?, ?, ?)')
  for (const size of widthsOf(photo)) insert.run(photo, size, await resize(image, size))
  return photo
}

export function photoFile(photo: string, width: number) {
  return db().prepare('select file from photo where photo = ? and width = ?').get(photo, width)?.file as Uint8Array<ArrayBuffer> | undefined
}
