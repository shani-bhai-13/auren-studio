import test from 'node:test'
import assert from 'node:assert/strict'
import { createSitemap, normalizeSiteUrl, PUBLIC_ROUTES } from '../scripts/generate-sitemap.js'

test('normalizes a production URL and removes its trailing path slash', () => {
  assert.equal(normalizeSiteUrl('https://example.com/'), 'https://example.com')
})

test('rejects missing, malformed, and unsafe sitemap origins', () => {
  assert.throws(() => normalizeSiteUrl(''), /SITE_URL is required/)
  assert.throws(() => normalizeSiteUrl('not a url'), /valid absolute URL/)
  assert.throws(() => normalizeSiteUrl('javascript:alert(1)'), /HTTP\(S\)/)
  assert.throws(() => normalizeSiteUrl('https://user:pass@example.com'), /credentials/)
  assert.throws(() => normalizeSiteUrl('https://example.com/?secret=1'), /query/)
})

test('creates sitemap entries only for the known public routes', () => {
  const sitemap = createSitemap('https://example.com')
  assert.match(sitemap, /<urlset xmlns="http:\/\/www\.sitemaps\.org\/schemas\/sitemap\/0\.9">/)
  for (const route of PUBLIC_ROUTES) assert.ok(sitemap.includes(`<loc>https://example.com${route}</loc>`))
  assert.equal((sitemap.match(/<url>/g) ?? []).length, PUBLIC_ROUTES.length)
  assert.ok(!sitemap.includes('/admin'))
})
