import assert from 'node:assert/strict'
import { chromium, firefox } from 'playwright'
import { preview } from 'vite'

const server = await preview({ preview: { host: '127.0.0.1', port: 0 } })
const origin = `http://127.0.0.1:${server.httpServer.address().port}`
try {
  for (const engine of [chromium, firefox]) {
    const browser = await engine.launch(engine === chromium ? { channel: 'msedge' } : {})
    try {
      const page = await browser.newPage({ reducedMotion: 'reduce' })
      for (const [width, height] of [[1280, 595], [1280, 540], [1024, 500], [600, 540]]) {
        await page.setViewportSize({ width, height })
        for (const route of ['/home', '/program/package', '/courses', '/followup', '/orders/rail/receipt', '/sessions/sh-18-am']) {
          await page.goto(origin + route)
          const rail = page.locator('[data-workspace] > aside')
          await rail.waitFor()
          await page.evaluate(() => document.fonts.ready)
          const fits = await rail.evaluate(element => {
            const outer = element.getBoundingClientRect()
            return element.scrollHeight <= element.clientHeight + 1 && element.scrollWidth <= element.clientWidth + 1
              && [...element.querySelectorAll('button')].every(button => {
                const bounds = button.getBoundingClientRect()
                return bounds.left >= outer.left - 1 && bounds.right <= outer.right + 1
                  && bounds.top >= outer.top - 1 && bounds.bottom <= outer.bottom + 1
                  && [...button.querySelectorAll('img,svg,span')].every(child => {
                    const inner = child.getBoundingClientRect()
                    return inner.left >= bounds.left - 1 && inner.right <= bounds.right + 1
                      && inner.top >= bounds.top - 1 && inner.bottom <= bounds.bottom + 1
                  })
              })
          })
          assert.ok(fits, `${engine.name()} ${width}×${height} ${route}: every workspace control fits without either scroll direction`)
          await rail.getByRole('button', { name: 'پروفایل', exact: true }).click()
          await page.waitForURL('**/account')
        }
        console.log(engine.name(), width, height, 'six rail layouts fit and retain account navigation')
      }
    } finally { await browser.close() }
  }
} finally { await server.close() }
