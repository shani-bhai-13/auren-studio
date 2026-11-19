import test from 'node:test'
import assert from 'node:assert/strict'
import { readdir, readFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const sourceRoot = path.join(root, 'src')
const routesFile = path.join(root, 'server/src/routes.js')

async function collectFiles(directory) {
  const files = []
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const fullPath = path.join(directory, entry.name)
    if (entry.isDirectory()) files.push(...await collectFiles(fullPath))
    else if (/\.(ts|tsx)$/.test(entry.name)) files.push(fullPath)
  }
  return files
}

function normalizePath(value) {
  return value.split('?')[0].replace(/\$\{[^}]+\}/g, ':param').replace(/\/$/, '') || '/'
}

function routePatternMatches(route, request) {
  const routeParts = normalizePath(route).split('/').filter(Boolean)
  const requestParts = normalizePath(request).split('/').filter(Boolean)
  return routeParts.length === requestParts.length && routeParts.every((part, index) => part.startsWith(':') || part === requestParts[index])
}

test('frontend API calls map to a declared backend route and HTTP method', async () => {
  const routeSource = await readFile(routesFile, 'utf8')
  const routes = [...routeSource.matchAll(/router\.(get|post|put|patch|delete)\(\s*(['"`])([^'"`]+)\2/g)]
    .map((match) => ({ method: match[1].toUpperCase(), path: `/api${match[3]}` }))
  const files = await collectFiles(sourceRoot)
  const calls = []

  for (const file of files) {
    const source = await readFile(file, 'utf8')
    for (const match of source.matchAll(/apiClient\.(get|post|put|patch|delete|uploadPdf)\s*(?:<[^>]+>)?\s*\(\s*(['"`])([^'"`]+)\2/g)) {
      calls.push({ file: path.relative(root, file), method: match[1] === 'uploadPdf' ? 'POST' : match[1].toUpperCase(), path: normalizePath(match[3]) })
    }
  }

  assert.ok(calls.length >= 20, `Expected a meaningful API call inventory, found ${calls.length}`)
  const missing = calls.filter((call) => !routes.some((route) => route.method === call.method && routePatternMatches(route.path, call.path)))
  assert.deepEqual(missing, [], `Frontend API calls without matching backend routes:\n${missing.map((item) => `${item.method} ${item.path} (${item.file})`).join('\n')}`)
})

test('backend router is mounted under the /api prefix used by the frontend', async () => {
  const serverSource = await readFile(path.join(root, 'server/src/index.js'), 'utf8')
  assert.match(serverSource, /app\.use\(['"]\/api['"],\s*router\)/)
})
