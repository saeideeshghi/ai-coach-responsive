import assert from 'node:assert/strict'
import { chromium, firefox } from 'playwright'
import { preview } from 'vite'

const server = await preview({ preview: { host: '127.0.0.1', port: 0 } })
const origin = `http://127.0.0.1:${server.httpServer.address().port}`
const routes = ['/home', '/courses', '/program/package', '/followup', '/history', '/account', '/sessions/calendar', '/notifications']
const intersects = (a, b) => a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height
try {
  for (const engine of [chromium, firefox]) {
    const browser = await engine.launch(engine === chromium ? { channel: 'msedge' } : {})
    try {
      for (const [width, height] of [[1672, 941], [1355, 600], [1280, 595]]) {
        const page = await browser.newPage({ viewport: { width, height }, reducedMotion: 'reduce' })
        const errors = []
        page.on('pageerror', error => errors.push(error.message))
        let profileGeometry
        for (const route of routes) {
          await page.goto(origin + route)
          const shell = page.locator('[data-workspace]')
          await shell.waitFor()
          await page.evaluate(() => document.fonts.ready)
          const rail = shell.locator(':scope > aside')
          const profile = rail.getByRole('button', { name: 'پروفایل', exact: true })
          const symbol = await profile.locator('use').getAttribute('href')
          assert.match(symbol, /workspace-record-icons.*#profile$/)
          const icon = await profile.locator('svg').boundingBox()
          const label = await profile.locator('span').boundingBox()
          assert.ok(icon.x >= label.x + label.width && Math.abs(icon.y + icon.height / 2 - label.y - label.height / 2) < 1, `${route}: profile icon beside label`)
          const geometry = [icon.width, icon.height, (await profile.boundingBox()).height]
          if (profileGeometry) geometry.forEach((value, i) => assert.ok(Math.abs(value - profileGeometry[i]) < .1, `${route}: stable profile dimensions`))
          profileGeometry = geometry
          assert.ok(await rail.evaluate(el => el.scrollHeight <= el.clientHeight + 2), `${route}: sidebar fits`)
          const header = shell.locator(':scope > header')
          const chat = header.getByRole('button', { name: 'گفت‌وگو با کوچ', exact: true }).locator('svg')
          const bell = header.getByRole('button', { name: 'اعلان‌ها', exact: true }).locator('svg')
          assert.match(await chat.locator('use').getAttribute('href'), /workspace-record-icons.*#chat$/)
          const chatBox = await chat.boundingBox()
          const bellBox = await bell.boundingBox()
          assert.ok(Math.abs(chatBox.y - bellBox.y) < .1, `${route}: bell aligns with chat`)
          if (route === '/history' || route === '/sessions/calendar') {
            assert.equal(await header.evaluate(el => getComputedStyle(el, '::after').display), 'none')
          }
          if (route === '/courses') {
            const button = page.locator('button[class*=pill]')
            const textLines = await button.evaluate(el => {
              const range = document.createRange()
              range.selectNodeContents(el.firstChild)
              return range.getClientRects().length
            })
            assert.equal(textLines, 1, 'Course CTA stays on one line')
          }
          if (route === '/sessions/calendar') {
            const legend = page.locator('p[class*=legend]')
            const legendBox = await legend.boundingBox()
            const monthBox = await legend.locator('..').boundingBox()
            assert.ok(monthBox.y + monthBox.height - legendBox.y - legendBox.height >= 14, 'Calendar legend has bottom breathing room')
            const date = page.locator('h2[class*=result] > span')
            const count = page.locator('h2[class*=result] > small')
            assert.ok(!intersects(await date.boundingBox(), await count.boundingBox()), 'Selected date and count remain separate')
            const cards = page.locator('button[class*=session]')
            for (const card of await cards.all()) {
              assert.ok(!intersects(await card.locator('strong').boundingBox(), await card.locator('span[data-scheduled], span:not([class])').first().boundingBox()), 'Session title and status remain separate')
            }
          }
          const back = page.getByRole('button', { name: 'بازگشت', exact: true })
          for (const button of await back.all()) {
            if (!(await button.isVisible())) continue
            const box = await button.boundingBox()
            assert.ok(box.x >= 0 && box.y >= 0 && box.x + box.width <= width && box.y + box.height <= height, `${route}: back button inside viewport`)
            const heading = button.locator('..').locator(':scope > h1')
            if (await heading.count()) {
              const titleBox = await heading.evaluate(el => {
                const range = document.createRange()
                range.selectNodeContents(el)
                return range.getBoundingClientRect().toJSON()
              })
              assert.ok(!intersects(box, titleBox), `${route} ${engine.name()} ${width}x${height}: back ${JSON.stringify(box)} title ${JSON.stringify(titleBox)}`)
            }
          }
        }
        assert.deepEqual(errors, [])
        if (width === 1355 && engine === chromium) {
          for (const route of ['/courses', '/history', '/sessions/calendar']) {
            await page.goto(origin + route)
            await page.evaluate(() => document.fonts.ready)
            await page.screenshot({ path: `C:/Users/Saeid/Documents/ChatGPT/Coach_Code--project 2/outputs/desktop-polish-${route.split('/').pop()}.png` })
          }
        }
        await page.close()
      }
      console.log(engine.name(), 'desktop controls, course CTA, calendar spacing and back-button bounds passed at three sizes')
    } finally { await browser.close() }
  }
} finally { await server.close() }
