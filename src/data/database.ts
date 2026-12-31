import { mkdirSync } from 'node:fs'
import { DatabaseSync } from 'node:sqlite'
import { DATA_DIR } from 'astro:env/server'

/** Without a disk, Render erases the data whenever the server rests: enough to try the panel, not to run a business. */
export const isTrial = Boolean(process.env.RENDER) && DATA_DIR === 'data'

let database: DatabaseSync | undefined

/** Opened on first use: the disk with the data is not there while the site is being built. */
export function db() {
  if (database) return database

  mkdirSync(DATA_DIR, { recursive: true })
  database = new DatabaseSync(`${DATA_DIR}/site.db`)
  database.exec(`
    pragma journal_mode = wal;
    create table if not exists setting (name text primary key, value text not null) strict;
    create table if not exists photo (
      photo text not null, width integer not null, file blob not null, added integer not null,
      primary key (photo, width)
    ) strict;
    create table if not exists request (
      id integer primary key, at integer not null, seen integer not null default 0,
      name text not null, phone text not null, email text not null, zip text not null,
      service text not null, details text not null
    ) strict;
  `)
  return database
}

export function readSetting<T>(name: string): T | undefined {
  const row = db().prepare('select value from setting where name = ?').get(name)
  return row && JSON.parse(String(row.value))
}

export function writeSetting(name: string, value: unknown) {
  db().prepare('insert or replace into setting values (?, ?)').run(name, JSON.stringify(value))
}
