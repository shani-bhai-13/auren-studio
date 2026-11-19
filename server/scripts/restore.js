import 'dotenv/config'
import { spawn } from 'node:child_process'
import { resolve } from 'node:path'

const connectionString = process.env.DATABASE_URL
const file = process.argv[2]
if (!connectionString || !file) throw new Error('Usage: RESTORE_CONFIRM=YES npm run db:restore -- path/to/backup.dump')
if (process.env.RESTORE_CONFIRM !== 'YES') throw new Error('Restore is destructive. Set RESTORE_CONFIRM=YES after taking a fresh backup and confirming the target database.')
const database = new URL(connectionString)
const args = ['--clean', '--if-exists', '--no-owner', '--no-acl', '--exit-on-error',
  '--host', database.hostname, '--port', database.port || '5432',
  '--username', decodeURIComponent(database.username), '--dbname', decodeURIComponent(database.pathname.slice(1)),
  resolve(file)]
const child = spawn('pg_restore', args, { stdio: 'inherit', env: { ...process.env, PGPASSWORD: decodeURIComponent(database.password), ...(database.searchParams.get('sslmode') ? { PGSSLMODE: database.searchParams.get('sslmode') } : {}) } })
child.on('error', (error) => { console.error('Could not start pg_restore. Install PostgreSQL client tools.', error.message); process.exitCode = 1 })
child.on('exit', (code) => { if (code === 0) console.info('Database restore completed.'); process.exitCode = code ?? 1 })
