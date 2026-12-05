import assert from 'node:assert/strict'
import { chromium, firefox } from 'playwright'
import { preview } from 'vite'

const server = await preview({ preview: { host: '127.0.0.1', port: 0 } })
const origin = `http://127.0.0.1:${server.httpServer.address().port}`
try {
  for (const engine of [chromium, firefox]) {
    const browser = await engine.launch(engine === chromium ? { channel: 'msedge' } : {})
    try {
      for (const [width, height] of [[1907, 863], [1672, 941], [1355, 600], [1280, 595]]) {
        const page = await browser.newPage({ viewport: { width, height }, reducedMotion: 'reduce' })
        await page.goto(origin + '/account')
        const account = page.locator('[data-view=account]')
        await account.waitFor()
        await page.evaluate(() => document.fonts.ready)
        const icon = account.locator('[data-icon=settings]')
        assert.equal(await icon.evaluate(el => getComputedStyle(el).color), 'rgb(255, 105, 27)')
        const header = page.locator('[data-workspace] > header')
        assert.equal(await header.evaluate(el => getComputedStyle(el, '::after').display), 'none')
        const scrollers = await account.locator('[data-raya-scroll]').evaluateAll(elements => elements.map(el => ({ height: el.clientHeight, content: el.scrollHeight })))
        assert.ok(scrollers.every(el => el.content <= el.height + 1), `${engine.name()} ${width}x${height}: account fits ${JSON.stringify(scrollers)}`)
        const exit = await page.getByRole('button', { name: 'خروج از حساب', exact: true }).boundingBox()
        assert.ok(exit.y + exit.height < height, 'Exit button remains visible')
        const settings = page.getByRole('heading', { name: 'تنظیمات برنامه', exact: true })
        const firstSwitch = settings.locator('..').getByRole('switch').first()
        const checked = await firstSwitch.isChecked()
        await firstSwitch.click()
        assert.equal(await firstSwitch.isChecked(), !checked)
        await firstSwitch.click()
        if (engine === chromium) await page.screenshot({path:`C:/Users/Saeid/Documents/ChatGPT/Coach_Code--project 2/outputs/account-fit-${width}.png`})
        await page.close()
      }
      console.log(engine.name(), 'account fits without scrolling, settings icon is orange, header line is absent and preferences still work')
    } finally { await browser.close() }
  }
} finally { await server.close() }
