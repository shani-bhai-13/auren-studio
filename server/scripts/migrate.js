import { readdir, readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'
import { pool } from '../src/database.js'
import { assertServerConfig } from '../src/config.js'

assertServerConfig()
const here = dirname(fileURLToPath(import.meta.url))
const migrationsDir = join(here, '../database/migrations')
const files = (await readdir(migrationsDir)).filter((name) => name.endsWith('.sql')).sort()

try {
  await pool.query(`CREATE TABLE IF NOT EXISTS schema_migrations (filename TEXT PRIMARY KEY, applied_at TIMESTAMPTZ NOT NULL DEFAULT NOW())`)
  for (const filename of files) {
    const exists = await pool.query('SELECT 1 FROM schema_migrations WHERE filename = $1', [filename])
    if (exists.rowCount) {
      console.info(`Already applied: ${filename}`)
      continue
    }
    const sql = await readFile(join(migrationsDir, filename), 'utf8')
    const client = await pool.connect()
    try {
      await client.query('BEGIN')
      await client.query(sql)
      await client.query('INSERT INTO schema_migrations (filename) VALUES ($1)', [filename])
      await client.query('COMMIT')
      console.info(`Applied: ${filename}`)
    } catch (error) {
      await client.query('ROLLBACK')
      throw error
    } finally {
      client.release()
    }
  }
} finally {
  await pool.end()
}
