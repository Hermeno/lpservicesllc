import { readSetting, writeSetting } from './database'
import about from './original/about.json'
import business from './original/business.json'
import contact from './original/contact.json'
import gallery from './original/gallery.json'
import home from './original/home.json'
import services from './original/services.json'

/** What the site shows until the owner changes it in the panel. */
const original = { business, home, about, services, gallery, contact }

export type Content = typeof original
export type Section = keyof Content

let current: Content | undefined

export function content() {
  return (current ??= Object.fromEntries(
    Object.entries(original).map(([section, groups]) => [section, withSaved(section, groups)]),
  ) as Content)
}

export function save<S extends Section>(section: S, groups: Content[S]) {
  writeSetting(section, groups)
  current = { ...content(), [section]: groups }
}

/** Group by group, so a field added to the site later starts with its original text. */
function withSaved(section: string, groups: Record<string, object>) {
  const saved = readSetting<Record<string, object>>(section)
  return Object.fromEntries(Object.entries(groups).map(([name, group]) => [name, { ...group, ...saved?.[name] }]))
}
