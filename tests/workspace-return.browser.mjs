import assert from 'node:assert/strict'
import { chromium, firefox } from 'playwright'
import { preview } from 'vite'

const server = await preview({ preview: { host: '127.0.0.1', port: 0 } })
const origin = `http://127.0.0.1:${server.httpServer.address().port}`
try {
  for (const engine of [chromium, firefox]) {
    const browser = await engine.launch(engine === chromium ? { channel: 'msedge' } : {})
    try {
      const page = await browser.newPage({ viewport: { width: 1280, height: 1000 }, reducedMotion: 'reduce' })
      await page.goto(`${origin}/courses`)
      const menu = page.getByRole('navigation', { name: 'منوی فضای کاری' })
      const header = page.locator('[data-workspace] > header')
      const back = page.getByRole('button', { name: 'بازگشت', exact: true })
      for (const [control, path] of [
        [menu.getByRole('button', { name: 'تقویم', exact: true }), '/sessions/calendar'],
        [header.getByRole('button', { name: 'اعلان‌ها', exact: true }), '/notifications'],
        [header.getByRole('button', { name: 'سامان عزیز', exact: true }), '/account'],
      ]) {
        await control.click()
        await page.waitForURL(origin + path)
        await back.click()
        await page.waitForURL(`${origin}/courses`)
      }
      const unit = () => page.locator('main').evaluate(el => {
        const probe = document.createElement('span')
        probe.style.cssText = 'position:absolute;width:calc(1000 * var(--raya-wide-unit))'
        el.append(probe)
        const scale = probe.getBoundingClientRect().width / 1000
        probe.remove()
        return scale
      })
      const compactUnit = await unit()
      // Firefox rounds the intermediate length to its layout unit before multiplication.
      assert.ok(Math.abs(compactUnit - 1280 / 1672) <= 1 / 60, `Desktop scale was ${compactUnit}`)
      await page.setViewportSize({ width: 1672, height: 941 })
      assert.ok(Math.abs(await unit() - 1) < .017)
      console.log(engine.name(), 'workspace return routes and width-sensitive desktop scale passed')
    } finally { await browser.close() }
  }
} finally { await server.close() }
