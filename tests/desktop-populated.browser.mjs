import assert from 'node:assert/strict'
import { chromium, firefox } from 'playwright'
import { preview } from 'vite'

const server = await preview({ preview: { host: '127.0.0.1', port: 0 } })
const origin = `http://127.0.0.1:${server.httpServer.address().port}`
const routes = ['/home', '/followup', '/actions/compare-roles', '/actions/compare-roles/feedback', '/actions/compare-roles/chat', '/courses',
  '/courses/business-management/lessons/performance-standards', '/sessions/calendar', '/sessions/sh-18-am',
  '/notifications', '/account', '/account/edit', '/reports/final', '/reports/final/details', '/orders/filled/receipt']
try {
  for (const engine of [chromium, firefox]) {
    const browser = await engine.launch(engine === chromium ? { channel: 'msedge' } : {})
    try {
      const page = await browser.newPage({ reducedMotion: 'reduce' })
      const errors = []
      page.on('pageerror', error => errors.push(error.message))
      await page.addInitScript(() => {
        sessionStorage.setItem('raya-demo-package-order', JSON.stringify({ id: 'filled', status: 'paid', outcome: 'paid', readyAt: Date.now() - 1 }))
        sessionStorage.setItem('raya-program-scenario', 'complete')
        sessionStorage.setItem('raya-demo-action:compare-roles:review', JSON.stringify({ status: 'revision', revised: false }))
      })
      for (const [width, height] of [[390, 844], [600, 540], [768, 600], [1024, 600], [1280, 595], [1672, 941]]) {
        await page.setViewportSize({ width, height })
        for (const route of routes) {
          await page.goto(origin + route)
          await page.locator('h1').first().waitFor()
          await page.evaluate(() => document.fonts.ready)
          const layout = await page.evaluate(() => {
            const surface = document.querySelector('[data-variant]')
            const scrollers = [surface, ...surface.querySelectorAll('[data-raya-scroll]'), ...document.querySelectorAll('[data-workspace] > aside')]
            return {
              documentWidth: document.documentElement.scrollWidth,
              documentHeight: document.documentElement.scrollHeight,
              bad: scrollers.filter(node => node.scrollWidth > node.clientWidth + 2).map(node => node.className),
              railFits: [...document.querySelectorAll('[data-workspace] > aside')].every(node => node.scrollHeight <= node.clientHeight + 1),
              footer: [...surface.querySelectorAll('footer')].filter(node => node.getBoundingClientRect().height > 0).map(node => {
                const bounds = node.getBoundingClientRect()
                return { top: bounds.top, bottom: bounds.bottom }
              }),
            }
          })
          const label = `${engine.name()} ${width}×${height} ${route}`
          assert.equal(layout.documentWidth, width, label)
          assert.ok(layout.documentHeight <= height + 1, label + ': fixed document')
          assert.deepEqual(layout.bad, [], label + ': no sideways scrolling')
          assert.ok(layout.railFits, label + ': workspace controls fit without scrolling')
          // For a fixed footer, all controls must remain within the surface.
          // Scrollable course/history content is deliberately allowed to scroll.
          if (width >= 600 && route.startsWith('/reports/')) {
            assert.ok(layout.footer.every(bounds => bounds.top >= 0 && bounds.bottom <= height + 1), label + ': reachable report footer')
          }
          assert.deepEqual(errors, [], label + ': no uncaught exception')
        }
        console.log(engine.name(), width, height, routes.length, 'populated desktop/mobile states checked')
      }
    } finally { await browser.close() }
  }
} finally { await server.close() }
