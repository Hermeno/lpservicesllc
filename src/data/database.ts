import { mkdirSync } from 'node:fs'
import { DatabaseSync } from 'node:sqlite'
import { DATA_DIR } from 'astro:env/server'

let database: DatabaseSync | undefined

/** Opened on first use: the disk with the data is not there while the site is being built. */
export function db() {
  if (database) return database

  mkdirSync(DATA_DIR, { recursive: true })
  database = new DatabaseSync(`${DATA_DIR}/site.db`)
  database.exec(`
    pragma journal_mode = wal;
    create table if not exists setting (name text primary key, value text not null) strict;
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
