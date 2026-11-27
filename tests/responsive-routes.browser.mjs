import assert from 'node:assert/strict'
import { chromium, firefox, webkit } from 'playwright'
import { preview } from 'vite'

const profileRoutes = Array.from({ length: 7 }, (_, index) => '/profile/' + (index + 1))
const systems = ['leadership', 'marketing', 'management', 'finance', 'fulfillment', 'conversion', 'generation']
const noVerticalOverflow = new Set([
  '/welcome', '/onboarding', '/onboarding?slide=2', '/onboarding?slide=3',
  '/signup', '/account-created', '/signin', '/password/recovery', '/password/sent', '/password/changed',
  ...profileRoutes, '/profile/1?industry=picker', '/profile/1?industry=picker&q=صنعت',
  '/home', '/home/start-session', '/coach/session/demo/summary', '/program/package', '/program/package/contents',
])
const routes = [
  '/', ...noVerticalOverflow, '/password/reset', '/coach/session/demo', '/coach/session/demo/summary/correction',
  ...systems.map(id => '/program/systems/' + id), '/checkout', '/orders/layout', '/orders/layout/receipt',
  '/orders/layout/preparing', '/home?demo=resume', '/home?demo=one-system', '/home?demo=complete',
  '/courses', '/courses/business-management', '/courses/business-management/lessons/performance-standards',
  '/followup', '/followup/systems', '/actions/compare-roles', '/actions/compare-roles/chat',
  '/actions/compare-roles/submitted', '/actions/compare-roles/review', '/actions/compare-roles/feedback',
  '/actions/performance-indicators', '/history', '/sessions/calendar', '/sessions/sh-18-am',
  '/notes', '/notes/new', '/notifications', '/account', '/account/edit', '/reports/final', '/reports/final/details',
]
const sizes = [[320, 693], [390, 844], [600, 640], [768, 600], [1024, 600], [1280, 595], [1672, 941], [1920, 1080]]
const compactSizes = [[600, 540], [768, 540], [1024, 500], [1199, 570], [1200, 570], [1280, 540], [1440, 520]]
const engines = process.argv.includes('--webkit') ? [chromium, firefox, webkit] : [chromium, firefox]
const server = await preview({ preview: { host: '127.0.0.1', port: 0 } })
const origin = `http://127.0.0.1:${server.httpServer.address().port}`

async function checkLayout(page, route, width, height) {
  await page.goto(origin + route)
  await page.locator('[data-variant] > *').first().waitFor({ timeout: 5000 })
  if (route.includes('/summary')) await page.locator('#coach-summary-title').waitFor()
  await page.evaluate(() => document.fonts.ready)
  const layout = await page.evaluate(() => {
    const surface = document.querySelector('[data-variant]')
    const scrollers = [document.documentElement, surface, ...surface.querySelectorAll('*')].filter(element => {
      if (!element.clientWidth || !element.clientHeight) return false
      return element === document.documentElement || ['auto', 'scroll'].includes(getComputedStyle(element).overflowX)
    })
    const horizontal = scrollers.filter(element => element.scrollWidth - element.clientWidth > 2)
      .map(element => (element.getAttribute('class') || element.tagName).split(' ')[0])
    const vertical = [surface, ...surface.querySelectorAll('[data-raya-scroll]')]
      .map(element => element.scrollHeight - element.clientHeight)
    const dialogs = [...surface.querySelectorAll('[aria-modal=true]')].map(element => {
      const { top, bottom } = element.getBoundingClientRect()
      return { top, bottom }
    })
    return { horizontal, vertical, dialogs, bodyHeight: document.documentElement.scrollHeight }
  })

  const label = `${width}×${height} ${route}`
  assert.deepEqual(layout.horizontal, [], label + ' has no horizontal scrolling')
  assert.ok(layout.bodyHeight <= height + 1, label + ' keeps the outer document fixed')
  if (width >= 600 && noVerticalOverflow.has(route)) {
    assert.ok(layout.vertical.every(px => px <= 2), label + ' fits with vertical overflow ' + layout.vertical.join(','))
  }
  if (width >= 600) {
    assert.ok(layout.dialogs.every(({ top, bottom }) => top >= -1 && bottom <= height + 1), label + ' keeps dialogs visible')
  }
}

try {
  for (const engine of engines) {
    const browser = await engine.launch(engine === chromium ? { channel: 'msedge' } : {})
    try {
      for (const [width, height] of [...sizes, ...compactSizes]) {
        const page = await browser.newPage({ viewport: { width, height }, reducedMotion: 'reduce' })
        const pageErrors = []
        page.on('pageerror', error => pageErrors.push(error.message))
        await page.addInitScript(() => {
          if (location.pathname.startsWith('/orders') || location.pathname.includes('/lessons/')) {
            sessionStorage.setItem('raya-demo-package-order', JSON.stringify({
              id: 'layout', status: 'paid', outcome: 'paid', readyAt: Date.now() - 1,
            }))
          } else {
            sessionStorage.removeItem('raya-demo-package-order')
          }
        })
        const viewportRoutes = height <= 570 ? noVerticalOverflow : routes
        for (const route of viewportRoutes) {
          await checkLayout(page, route, width, height)
          assert.deepEqual(pageErrors, [], route + ' has no uncaught browser errors')
        }
        console.log(engine.name(), width, height, [...viewportRoutes].length, 'responsive routes checked')
        await page.close()
      }
    } finally { await browser.close() }
  }
} finally { await server.close() }
