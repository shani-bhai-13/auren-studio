import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'

const routerSource = await readFile(new URL('../src/app/router.tsx', import.meta.url), 'utf8')
const appSource = await readFile(new URL('../src/App.tsx', import.meta.url), 'utf8')

test('public and admin route pages are loaded through React lazy imports', () => {
  const lazyImports = [...routerSource.matchAll(/lazy\(\(\)\s*=>\s*import\(/g)]
  assert.ok(lazyImports.length >= 20, `expected at least 20 lazy route imports, received ${lazyImports.length}`)
  assert.match(routerSource, /<Suspense fallback={<RouteLoading \/>}>/)
})

test('the application mounts a top-level rendering error boundary', () => {
  assert.match(appSource, /<AppErrorBoundary>/)
  assert.match(appSource, /<RouterProvider router={router} \/>/)
})

test('administrator-only pages are protected by the role guard', async () => {
  const layoutSource = await readFile(new URL('../src/layouts/AdminLayout.tsx', import.meta.url), 'utf8')
  const guardSource = await readFile(new URL('../src/components/shared/AdminRoleGuard.tsx', import.meta.url), 'utf8')
  assert.match(routerSource, /path: 'team', element: load\(<AdminRoleGuard><AdminTeamPage \/><\/AdminRoleGuard>\)/)
  assert.match(routerSource, /path: 'profile', element: load\(<AdminRoleGuard><AdminProfilePage \/><\/AdminRoleGuard>\)/)
  assert.match(routerSource, /path: 'resume', element: load\(<AdminRoleGuard><AdminResumePage \/><\/AdminRoleGuard>\)/)
  assert.match(layoutSource, /<Outlet context=\{\{ role, roleLoading, roleError \}\} \/>/)
  assert.match(guardSource, /role !== 'admin'/)
  assert.match(guardSource, /<Navigate to="\/admin" replace \/>/)
})
