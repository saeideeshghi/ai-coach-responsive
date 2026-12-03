import assert from 'node:assert/strict'
import { chromium, firefox } from 'playwright'
import { preview } from 'vite'

const server = process.env.RAYA_REPORTS_ORIGIN ? undefined
  : await preview({ preview: { host: '127.0.0.1', port: 0 } })
const origin = process.env.RAYA_REPORTS_ORIGIN || `http://127.0.0.1:${server.httpServer.address().port}`
const sizes = [[1672, 941], [1920, 1080], [1280, 595], [1024, 600], [768, 600], [600, 540], [390, 844], [320, 693]]

try {
  for (const engine of [chromium, firefox]) {
    const browser = await engine.launch(engine === chromium ? { channel: 'msedge' } : {})
    try {
      const page = await browser.newPage({ reducedMotion: 'reduce', acceptDownloads: true })
      const errors = []
      page.on('pageerror', error => errors.push(error.message))
      await page.addInitScript(() => sessionStorage.setItem('raya-program-scenario', 'complete'))
      for (const [width, height] of sizes) {
        await page.setViewportSize({ width, height })
        await page.goto(origin + '/reports/final')
        await page.getByRole('heading', { name: 'وضعیت هفت سیستم', exact: true }).waitFor()
        await page.evaluate(() => document.fonts.ready)
        const rows = page.locator('[data-view=report] ul > li')
        assert.equal(await rows.count(), 7)
        const lastRow = rows.last()
        if (width >= 1280 && height >= 900) {
          assert.ok(await page.locator('[data-raya-scroll]').evaluateAll(elements => elements.every(e => e.scrollHeight <= e.clientHeight + 1)),
            'At desktop reference sizes, all seven report rows fit without scrolling behind the footer')
        }
        await lastRow.scrollIntoViewIfNeeded()
        const bounds = await lastRow.boundingBox()
        const scroll = await page.locator('[data-view=report] [data-raya-scroll]').first().boundingBox()
        assert.ok(bounds.y >= scroll.y - 1 && bounds.y + bounds.height <= scroll.y + scroll.height + 1,
          'The final system row can be read above the fixed download controls')
        const summary = page.getByRole('button', { name: /جمع‌بندی مدیریتی/ })
        await summary.click()
        await page.waitForURL(url => url.pathname.endsWith('/reports/final/details'))
        for (const title of ['میزان تحقق اهداف', 'اثر بر عملکرد مدیریتی', 'شکاف‌های باقی‌مانده', 'اولویت‌های ۹۰ روز آینده']) {
          await page.getByRole('heading', { name: title, exact: true }).scrollIntoViewIfNeeded()
        }
        if (width >= 1280 && height >= 900) {
          assert.ok(await page.locator('[data-raya-scroll]').evaluateAll(elements => elements.every(e => e.scrollHeight <= e.clientHeight + 1)),
            'The four report detail cards fit at desktop reference sizes')
        }
        const downloadButton = page.getByRole('button', { name: 'دریافت گزارش نهایی', exact: true })
        const downloadBounds = await downloadButton.boundingBox()
        assert.ok(downloadBounds.y >= 0 && downloadBounds.y + downloadBounds.height <= height + 1,
          'The download action remains inside the viewport')
        if (width === 1672 || width === 390) {
          const [download] = await Promise.all([page.waitForEvent('download'), downloadButton.click()])
          assert.match(download.suggestedFilename(), /Ai Coach/)
          assert.equal(await download.failure(), null)
        }
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth && document.documentElement.scrollHeight <= innerHeight + 1))
        assert.deepEqual(errors, [])
        console.log(engine.name(), width, height, 'report rows, detail navigation and download controls passed')
      }
    } finally { await browser.close() }
  }
} finally { await server?.close() }
