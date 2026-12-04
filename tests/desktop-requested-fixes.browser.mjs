import assert from 'node:assert/strict'
import { chromium, firefox } from 'playwright'
import { preview } from 'vite'

const server = await preview({ build: { outDir: process.env.RAYA_TEST_DIST || 'dist' }, preview: { host: '127.0.0.1', port: 0 } })
const origin = `http://127.0.0.1:${server.httpServer.address().port}`
try {
  for (const engine of [chromium, firefox]) {
    const browser = await engine.launch(engine === chromium ? { channel: 'msedge' } : {})
    try {
      for (const [width, height] of [[1672, 941], [1910, 860], [1280, 595]]) {
        const page = await browser.newPage({ viewport: { width, height }, reducedMotion: 'reduce' })
        await page.addInitScript(() => {
          sessionStorage.setItem('raya-demo-package-order', JSON.stringify({ id: 'layout', status: 'paid', outcome: 'paid', readyAt: 0 }))
          sessionStorage.setItem('raya-demo-action:compare-roles:review', JSON.stringify({ status: 'revision', revised: false }))
        })
        await page.goto(origin + '/profile/1?industry=picker')
        const search = page.getByRole('searchbox', { name: 'جستجو در حوزه‌های کسب‌وکار' })
        await search.fill('صنعت')
        await page.getByRole('radio', { name: /صنعت و تولید/ }).check()
        await page.waitForURL('**/profile/1')
        assert.ok(await page.getByRole('radio', { name: /صنعت و تولید/ }).isChecked())
        await page.goto(origin + '/profile/5')
        const reasons = page.getByRole('checkbox')
        const beforeSelection = await reasons.first().locator('..').boundingBox()
        await reasons.first().check()
        await reasons.nth(1).check()
        const afterSelection = await reasons.first().locator('..').boundingBox()
        assert.ok(Math.abs(beforeSelection.height - afterSelection.height) < 1, 'Selected options retain their height')
        assert.ok(await page.evaluate(() => [...document.querySelectorAll('[data-raya-scroll]')].every(e => e.scrollHeight <= e.clientHeight + 2)), 'Profiling selection does not add nested scrolling')
        await page.goto(origin + '/courses')
        assert.equal(await page.getByRole('button', { name: 'بازگشت', exact: true }).isVisible(), false)
        const symbols = []
        for (const route of ['/home', '/courses', '/program/package', '/actions/compare-roles/feedback']) {
          await page.goto(origin + route)
          await page.evaluate(() => document.fonts.ready)
          if (route.endsWith('/feedback')) {
            await page.getByRole('textbox', { name: 'خلاصهٔ اصلاحات' }).waitFor()
            if (height >= 850) assert.ok(await page.evaluate(() => [...document.querySelectorAll('[data-raya-scroll]')].every(e => e.scrollHeight <= e.clientHeight + 2)), 'Feedback cards fit the normal desktop viewport')
          }
          symbols.push(await page.locator('nav[aria-label="منوی فضای کاری"] use').evaluateAll(nodes => nodes.map(n => n.getAttribute('href'))))
          assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1 && document.documentElement.scrollHeight <= innerHeight + 1), route + ' keeps the outer viewport fixed')
        }
        for (const symbolsForPage of symbols.slice(1)) assert.deepEqual(symbolsForPage, symbols[0], 'Menu artwork stays stable between destinations')
        await page.close()
      }
      console.log(engine.name(), 'desktop picker selection, catalog navigation and shared menu verified at three sizes')
    } finally { await browser.close() }
  }
} finally { await server.close() }
