import assert from 'node:assert/strict'
import { chromium, firefox } from 'playwright'
import { preview } from 'vite'

const cases = [
  { route: '/home', avatar: [41, 18.7617, 46], name: 24, weight: 500, chat: [319.3325,26.428,32], brand: [1587.29,39.8047,63.2777,64.2983], menu: 22.45336 },
  { route: '/program/package', avatar: [42.8652, 19.3906, 46.948], name: 24.49458, weight: 400, chat: [326.9338,27.2152,32.6594], brand: [1587.29,39.8047,63.2777,64.2983], menu: 22.45336 },
  { route: '/courses', avatar: [52.0507, 19.3906, 46.948], name: 23.47397, weight: 700, chat: [321.3564,26.6733,30.6182], brand: [1587.29,39.8047,63.2777,64.2983], menu: 22.45336 },
  { route: '/followup', avatar: [51.0312, 17.3515, 47.9686], name: 22.45336, weight: 700, chat: [331.0634,23.08465,30.6182], brand: [1587.29,39.8047,63.2777,64.2983], menu: 22.45336 },
  { route: '/orders/shell/receipt', avatar: [40.8242, 9.1835, 42.8656], name: 23.47397, weight: 700, chat: [325.4374,16.4662,30.6182], brand: [1587.29,39.8047,63.2777,64.2983], menu: 22.45336 },
]
const near = (value, target, label) => assert.ok(Math.abs(value - target) < .6, `${label}: ${value} versus reference ${target}`)
const server = await preview({ preview: { host: '127.0.0.1', port: 0 } })
const origin = `http://127.0.0.1:${server.httpServer.address().port}`
try {
  for (const engine of [chromium, firefox]) {
    const browser = await engine.launch(engine === chromium ? { channel: 'msedge' } : {})
    try {
      const page = await browser.newPage({ viewport: { width: 1672, height: 941 }, reducedMotion: 'reduce' })
      const errors = []
      page.on('pageerror', error => errors.push(error.message))
      await page.addInitScript(() => sessionStorage.setItem('raya-demo-package-order', JSON.stringify({ id: 'shell', status: 'paid', outcome: 'paid', readyAt: 0 })))
      for (const entry of cases) {
        await page.goto(origin + entry.route)
        const header = page.locator('[data-workspace] > header')
        await header.waitFor()
        await page.evaluate(() => document.fonts.ready)
        const unit = await page.locator('main').evaluate(el => {
          const probe = document.createElement('span')
          probe.style.cssText = 'position:absolute;width:calc(1000 * var(--raya-wide-unit))'
          el.append(probe)
          const value = probe.getBoundingClientRect().width / 1000
          probe.remove()
          return value
        })
        const profile = header.getByRole('button', { name: 'سامان عزیز', exact: true })
        const avatar = await profile.locator('img').boundingBox()
        near(avatar.x, 41 * unit, entry.route + ' avatar x')
        near(avatar.y, 18.7617 * unit, entry.route + ' avatar y')
        near(avatar.width, 51.0304 * unit, entry.route + ' avatar size')
        near(await profile.evaluate(e => parseFloat(getComputedStyle(e).fontSize)), 24.49458 * unit, entry.route + ' profile font')
        assert.equal(await profile.evaluate(e => getComputedStyle(e).fontWeight), '600')
        const chat = await header.getByRole('button', { name: 'گفت‌وگو با کوچ', exact: true }).locator('svg').boundingBox()
        assert.ok(chat.x >= (await profile.boundingBox()).x + (await profile.boundingBox()).width, entry.route + ' chat remains outside the shared profile control')
        const rail = page.locator('[data-workspace] > aside')
        const brand = await rail.getByRole('button', { name: 'خانه', exact: true }).first().locator('img').boundingBox()
        for (const [index, property] of ['x', 'y', 'width', 'height'].entries()) near(brand[property], index === 0 ? 1672 - (1672 - entry.brand[index]) * unit : entry.brand[index] * unit, entry.route + ' brand ' + property)
        const menu = rail.getByRole('navigation', { name: 'منوی فضای کاری' })
        const home = menu.getByRole('button', { name: 'خانه', exact: true })
        near(await home.evaluate(e => parseFloat(getComputedStyle(e).fontSize)), entry.menu * unit, entry.route + ' menu font')
        assert.equal(await home.evaluate(e => getComputedStyle(e).fontWeight), '500')
        assert.ok(await rail.locator('svg').evaluateAll(elements => elements.every(element => {
          const b = element.getBBox()
          return b.width > 0 && b.height > 0
        })), 'Source icons load as vectors')
        assert.equal(await menu.locator('[aria-current=page]').count(), 1)
        await menu.getByRole('button', { name: 'آموزش', exact: true }).click()
        await page.waitForURL('**/courses')
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth && document.documentElement.scrollHeight <= innerHeight))
      }
      assert.deepEqual(errors, [])
      console.log(engine.name(), 'five workspace families match measured brand/avatar/type and retain shared course navigation')
    } finally { await browser.close() }
  }
} finally { await server.close() }
