import sharp from 'sharp'

// Otherwise every size of a large photo stays in memory, more than a small server has.
sharp.cache(false)

// A photo is a folder with one file per width: /assets/photos/gray-painted-deck-1200x800/720.webp
// Its full size is part of the name, so a page can save the space before the photo arrives.
const WIDTHS = [480, 720, 1080, 1440, 1920]

/** What the panel accepts. An iPhone turns its own format into JPEG by itself. */
export const PHOTO_TYPES = ['image/jpeg', 'image/png', 'image/webp']

export function sizeOf(photo: string) {
  const [width, height] = photo.slice(photo.lastIndexOf('-') + 1).split('x').map(Number)
  return { width, height }
}

export function widthsOf(photo: string) {
  const { width } = sizeOf(photo)
  return [...WIDTHS.filter((smaller) => smaller < width), width]
}

/** The largest file of a photo that is not wider than asked. */
export function fileOf(photo: string, widest = Infinity) {
  return `${photo}/${widthsOf(photo).findLast((width) => width <= widest)}.webp`
}

/**
 * Phones save photos with small faults that every browser forgives, so sharp forgives them too.
 * Effort 2 takes a third less time than the usual 4, for files only 4% larger.
 */
export function resize(image: string | Buffer, width: number) {
  return sharp(image, { failOn: 'none' }).autoOrient().resize(width).webp({ quality: 60, effort: 2 }).toBuffer()
}
