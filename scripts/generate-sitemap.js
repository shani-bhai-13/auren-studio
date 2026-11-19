import { writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import path from 'node:path'

export const PUBLIC_ROUTES = [
  '/',
  '/about',
  '/resume',
  '/services',
  '/work',
  '/process',
  '/expertise',
  '/contact',
  '/faq',
  '/privacy',
  '/terms',
]

export function normalizeSiteUrl(value) {
  if (typeof value !== 'string' || !value.trim()) {
    throw new Error('SITE_URL is required. Example: https://auren.studio')
  }

  let url
  try {
    url = new URL(value.trim())
  } catch {
    throw new Error('SITE_URL must be a valid absolute URL.')
  }

  if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password || url.search || url.hash) {
    throw new Error('SITE_URL must use HTTP(S) and cannot contain credentials, a query, or a fragment.')
  }

  return url.origin
}

export function createSitemap(siteUrl) {
  const origin = normalizeSiteUrl(siteUrl)
  const entries = PUBLIC_ROUTES.map((route) => `  <url><loc>${origin}${route}</loc></url>`)
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...entries,
    '</urlset>',
    '',
  ].join('\n')
}

async function main() {
  const siteUrl = process.env.SITE_URL
  const sitemap = createSitemap(siteUrl)
  const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
  await writeFile(path.join(projectRoot, 'public', 'sitemap.xml'), sitemap, 'utf8')
  console.log(`Generated public/sitemap.xml for ${normalizeSiteUrl(siteUrl)}`)
  console.log('Submit the sitemap URL in your search-engine webmaster tools after deployment.')
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((error) => {
    console.error(error.message)
    process.exitCode = 1
  })
}
