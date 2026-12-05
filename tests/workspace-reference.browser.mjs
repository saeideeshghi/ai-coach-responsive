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
      const page = await browser.newPage({ viewport: { width: 1672, height: 941 }, reducedMotion: 'reduce' })
      const errors = []
      page.on('pageerror', error => errors.push(error.message))
      for (const route of ['/notifications', '/account', '/sessions/sh-18-am', '/reports/final']) {
        await page.goto(origin + route)
        await page.evaluate(() => document.fonts.ready)
        const unit = await page.locator('main').evaluate(el => {
          const probe = document.createElement('span')
          probe.style.cssText = 'position:absolute;width:calc(1000 * var(--raya-wide-unit))'
          el.append(probe)
          const value = probe.getBoundingClientRect().width / 1000
          probe.remove()
          return value
        })
        const rail = page.locator('[data-workspace] > aside')
        const brand = await rail.getByRole('button', { name: 'خانه', exact: true }).first().locator('img').boundingBox()
        near(brand.x, 1672 - (1672 - 1587.29) * unit, 'Records brand horizontal placement')
        near(brand.y, 39.805 * unit, 'Records brand vertical placement')
        near(brand.width, 63.2777 * unit, 'Records brand width')
        near(brand.height, 64.2983 * unit, 'Records brand height')
        const nav = rail.getByRole('navigation', { name: 'منوی فضای کاری' })
        const home = nav.getByRole('button', { name: 'خانه', exact: true })
        const bounds = await home.boundingBox()
        near(bounds.x, 1672 - (1672 - 1459.31) * unit, 'Records navigation gutter')
        near(bounds.y, 135.331 * unit, 'Records navigation top')
        near(bounds.width, 195.752 * unit, 'Records navigation width')
        near(bounds.height, 66.135 * unit, 'Records navigation row height')
        const font = await home.evaluate(element => ({ size: parseFloat(getComputedStyle(element).fontSize), weight: getComputedStyle(element).fontWeight }))
        near(font.size, 22.453 * unit, 'PDF-specified navigation type size')
        assert.equal(font.weight, '500')
        assert.equal(await nav.getByRole('button', { name: 'کوچینگ', exact: true }).evaluate(e => getComputedStyle(e).fontWeight), '600')
        assert.equal(await rail.getByRole('button', { name: 'پروفایل', exact: true }).evaluate(e => getComputedStyle(e).fontWeight), '600')
        const header = page.locator('[data-workspace] > header')
        const profile = header.getByRole('button', { name: 'سامان عزیز', exact: true })
        assert.equal(await profile.evaluate(e => getComputedStyle(e).fontWeight), '600')
        const avatar = await profile.locator('img').boundingBox()
        near(avatar.x, 41 * unit, 'Records avatar horizontal placement')
        near(avatar.y, 18.7617 * unit, 'Records avatar vertical placement')
        near(avatar.width, 51.03 * unit, 'Records avatar size')
        const chevron = await profile.locator('svg').boundingBox()
        const name = await profile.getByText('سامان عزیز', { exact: true }).boundingBox()
        assert.ok(avatar.x + avatar.width < chevron.x && chevron.x + chevron.width < name.x,
          'The record reference places the chevron between the avatar and the name')
        near((await header.boundingBox()).height, 83.5207 * unit, 'Records header height')
        assert.ok(await rail.locator('svg').evaluateAll(elements => elements.every(element => {
          const ink = element.getBBox()
          return ink.width > 0 && ink.height > 0
        })), 'Source-derived icon symbols resolve as visible vectors in the production build')
        await profile.focus()
        await page.keyboard.press('Enter')
        await page.waitForURL('**/account')
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth && document.documentElement.scrollHeight <= innerHeight))
      }
      assert.deepEqual(errors, [])
      console.log(engine.name(), 'four records routes share the measured source shell and keyboard account navigation')
    } finally { await browser.close() }
  }
} finally { await server.close() }
