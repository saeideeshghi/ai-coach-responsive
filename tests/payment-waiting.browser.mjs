import assert from 'node:assert/strict'
import { chromium, firefox } from 'playwright'
import { preview } from 'vite'

const server = await preview({ preview: { host: '127.0.0.1', port: 0 } })
const origin = `http://127.0.0.1:${server.httpServer.address().port}`
const near = (value, target, label) => assert.ok(Math.abs(value - target) < .6, `${label}: ${value} versus reference ${target}`)

try {
  for (const engine of [chromium, firefox]) {
    const browser = await engine.launch(engine === chromium ? { channel: 'msedge' } : {})
    try {
      for (const [width, height] of [[1672, 941], [1920, 1080], [1280, 540], [1024, 500], [768, 600], [600, 941], [600, 540], [390, 844], [320, 693]]) {
        const page = await browser.newPage({ viewport: { width, height }, reducedMotion: 'reduce' })
        const errors = []
        page.on('pageerror', error => errors.push(error.message))
        await page.clock.install({ time: new Date('2026-12-03T12:00:00Z') })
        await page.clock.pauseAt(new Date('2026-12-03T12:00:01Z'))
        await page.addInitScript(() => sessionStorage.setItem('raya-demo-package-order', JSON.stringify({
          id: 'waiting', status: 'redirecting', outcome: 'unknown',
        })))
        await page.goto(origin + '/orders/waiting')
        for (const [title, fontSize, nextIn] of [
          ['در حال انتقال به درگاه پرداخت', 45, 2820],
          ['در حال تأیید پرداخت', 52, 1100],
        ]) {
          const dialog = page.getByRole('dialog', { name: title })
          await dialog.waitFor()
          await page.evaluate(() => document.fonts.ready)
          const bounds = await dialog.boundingBox()
          assert.ok(bounds.x >= 0 && bounds.y >= 0 && bounds.x + bounds.width <= width + 1 && bounds.y + bounds.height <= height + 1)
          if (width === 1672) {
            // Firefox quantizes intermediate CSS lengths; measure the reference unit.
            const unit = await dialog.evaluate(element => {
              const probe = document.createElement('span')
              probe.style.cssText = 'position:absolute;width:calc(1000 * var(--raya-wide-unit))'
              element.append(probe)
              const value = probe.getBoundingClientRect().width / 1000
              probe.remove()
              return value
            })
            near(bounds.x, width / 2 - 397 * unit, 'Waiting panel horizontal source placement')
            near(bounds.y, height / 2 - 210.5 * unit, 'Waiting panel vertical source placement')
            near(bounds.width, 828 * unit, 'Waiting panel source width')
            near(bounds.height, 425 * unit, 'Waiting panel source height')
            near(await dialog.getByRole('heading').evaluate(element => parseFloat(getComputedStyle(element).fontSize)), fontSize * unit, 'PDF-specified waiting title size')
            near((await dialog.getByRole('heading').boundingBox()).y, bounds.y + (fontSize === 45 ? 90 : 78) * unit, 'Title slot aligned with the source ink')
            near((await dialog.locator(':scope > p').boundingBox()).y, bounds.y + (fontSize === 45 ? 162 : 176) * unit, 'Description slot aligned with the source ink')
            near((await dialog.getByRole('status').boundingBox()).y, bounds.y + (fontSize === 45 ? 269.4 : 257) * unit, 'Source progress group slot')
            if (fontSize === 52) {
              const dots = dialog.getByRole('status').locator('i')
              assert.equal(await dots.count(), 3)
              near((await dots.first().boundingBox()).width, 14 * unit, 'Source verification indicator diameter')
            }
            const fill = await dialog.evaluate(element => getComputedStyle(element).backgroundImage)
            const alphas = [...fill.matchAll(/rgba\([^)]*[,/]\s*([\d.]+)\)/g)].map(match => Number(match[1]))
            assert.equal(alphas.length, 3)
            for (const [index, target] of [.142, .182, .168].entries()) {
              // Production color minification quantizes alpha to an 8-bit channel.
              assert.ok(Math.abs(alphas[index] - target) <= 1 / 255 + .001,
                `Source fill opacity at stop ${index}: ${alphas[index]} versus ${target}`)
            }
          }
          assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth && document.documentElement.scrollHeight <= innerHeight))
          await page.clock.runFor(nextIn)
        }
        const unknown = page.getByRole('dialog', { name: 'نتیجهٔ پرداخت هنوز مشخص نیست' })
        await unknown.waitFor()
        await unknown.getByRole('button', { name: 'بررسی وضعیت پرداخت', exact: true }).click()
        await page.getByRole('dialog', { name: 'در حال تأیید پرداخت' }).waitFor()
        await page.clock.runFor(1100)
        const paid = page.getByRole('dialog', { name: 'پرداخت با موفقیت انجام شد' })
        await paid.waitFor()
        const paidBounds = await paid.boundingBox()
        assert.ok(paidBounds.x >= 0 && paidBounds.y >= 0 && paidBounds.x + paidBounds.width <= width + 1 && paidBounds.y + paidBounds.height <= height + 1,
          'The resulting paid confirmation remains inside the viewport')
        assert.deepEqual(errors, [])
        await page.close()
        console.log(engine.name(), width, height, 'source waiting panel and redirect → verification → unknown → recheck → paid flow passed')
      }
    } finally { await browser.close() }
  }
} finally { await server.close() }
