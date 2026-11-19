import 'dotenv/config'
import { spawn } from 'node:child_process'
import { mkdir } from 'node:fs/promises'
import { join } from 'node:path'

const connectionString = process.env.DATABASE_URL
if (!connectionString) throw new Error('DATABASE_URL is required.')
const database = new URL(connectionString)
const directory = process.env.BACKUP_DIR || 'backups'
await mkdir(directory, { recursive: true })
const stamp = new Date().toISOString().replaceAll(':', '-').replaceAll('.', '-')
const output = join(directory, `auren-studio-${stamp}.dump`)
const args = ['--format=custom', '--no-owner', '--no-acl', '--file', output,
  '--host', database.hostname, '--port', database.port || '5432',
  '--username', decodeURIComponent(database.username), '--dbname', decodeURIComponent(database.pathname.slice(1))]
const child = spawn('pg_dump', args, { stdio: 'inherit', env: { ...process.env, PGPASSWORD: decodeURIComponent(database.password), ...(database.searchParams.get('sslmode') ? { PGSSLMODE: database.searchParams.get('sslmode') } : {}) } })
child.on('error', (error) => { console.error('Could not start pg_dump. Install PostgreSQL client tools.', error.message); process.exitCode = 1 })
child.on('exit', (code) => { if (code === 0) console.info(`Database backup created: ${output}`); process.exitCode = code ?? 1 })
