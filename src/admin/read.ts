import type { Content, Section } from '../data/content'
import { groupsOf, type Field } from './forms'

/** What is wrong with a form, in words the owner can act on. */
export class InvalidForm extends Error {}

const PATTERNS: Partial<Record<NonNullable<Field['type']>, RegExp>> = {
  tel: /^\(\d{3}\) \d{3}-\d{4}$/,
  email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  url: /^https:\/\/[\w-]+(\.[\w-]+)+(\/\S*)?$/,
  photo: /^\/(assets\/photos|uploads)\/[\w-]+-\d+x\d+$/,
  range: /^\d{1,3}(\.\d+)?$/,
  state: /^[A-Z]{2}$/,
}

/** The owner may write these any way they like; the site keeps them in one. */
const FORMATS: Partial<Record<NonNullable<Field['type']>, (value: string) => string>> = {
  tel: (phone) => phone.replace(/\D/g, '').replace(/^1?(\d{3})(\d{3})(\d{4})$/, '($1) $2-$3'),
  url: (link) => link && link.replace(/^(https?:\/\/)?/i, 'https://'),
  state: (state) => state.toUpperCase(),
}

/** “Interior painting” → interior-painting, or interior-painting-2 when another service already has it. */
function newSlug(name: string, taken: string[]) {
  let slug = name.toLowerCase().replace(/[^a-z\d]+/g, '-').replace(/^-|-$/g, '')
  while (taken.includes(slug)) slug += '-2'
  return slug
}

function clean({ type = 'text' }: Field, entry: FormDataEntryValue) {
  const value = String(entry).replaceAll('\r\n', '\n').trim()
  return FORMATS[type]?.(value) ?? value
}

function check({ label, type = 'text', max = Infinity, optional }: Field, value: string) {
  if (type === 'slug') return
  if (!value && !optional) throw new InvalidForm(`Falta preencher “${label}”.`)
  if (value.length > max) throw new InvalidForm(`“${label}” passa de ${max} letras.`)
  if (value && PATTERNS[type]?.test(value) === false) throw new InvalidForm(`“${label}” não está certo.`)
}

/** Reads a page of the panel. A draft may be incomplete: it is only for the owner to look at. */
export function read<S extends Section>(section: S, form: FormData, { draft = false } = {}) {
  const valuesOf = (prefix: string, fields: Record<string, Field>, i = 0) =>
    Object.fromEntries(
      Object.entries(fields).map(([name, field]) => {
        const value = clean(field, form.getAll(`${prefix}.${name}`)[i] ?? '')
        if (!draft) check(field, value)
        return [name, value]
      }),
    )

  const groups = groupsOf(section).map(([group, { fields, items: list }]) => {
    const values = valuesOf(group, fields)
    if (!list) return [group, values]

    const count = form.getAll(`${group}.items.${Object.keys(list.fields)[0]}`).length
    if (list.max && count > list.max) throw new InvalidForm(`O máximo são ${list.max}.`)
    const items = Array.from({ length: count }, (_, i) => valuesOf(`${group}.items`, list.fields, i))
    for (const item of items) if ('slug' in item) item.slug ||= newSlug(item.name, items.map(({ slug }) => slug))
    return [group, { ...values, items }]
  })

  return Object.fromEntries(groups) as Content[S]
}
