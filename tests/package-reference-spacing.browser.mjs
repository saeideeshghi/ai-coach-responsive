import assert from 'node:assert/strict'
import { chromium, firefox } from 'playwright'
import { preview } from 'vite'

const systems = ['leadership', 'marketing', 'management', 'finance', 'fulfillment', 'conversion', 'generation']
const routes = ['/program/package', '/program/package/contents', ...systems.map(id => `/program/systems/${id}`)]
const server = await preview({ preview: { host: '127.0.0.1', port: 0 } })
const origin = `http://127.0.0.1:${server.httpServer.address().port}`
const near = (value, expected, label, tolerance = 3) => assert.ok(Math.abs(value - expected) < tolerance, `${label}: ${value}, expected ${expected}`)
try {
  for (const engine of [chromium, firefox]) {
    const browser = await engine.launch(engine === chromium ? { channel: 'msedge' } : {})
    try {
      for (const [width, height] of [[1672, 941], [1355, 600], [1280, 595]]) {
        const page = await browser.newPage({ viewport: { width, height }, reducedMotion: 'reduce' })
        const errors = []
        page.on('pageerror', error => errors.push(error.message))
        for (const route of routes) {
          await page.goto(origin + route)
          const screen = page.locator('[data-package], [data-system]')
          await screen.waitFor()
          await page.evaluate(() => document.fonts.ready)
          const bounds = await screen.boundingBox()
          assert.ok(bounds.y + bounds.height <= height + 1, `${route} ${engine.name()} ${width}: screen fits (${bounds.y + bounds.height})`)
          const back = screen.getByRole('button', { name: 'بازگشت', exact: true })
          const arrow = await back.locator('svg').boundingBox()
          const title = await screen.locator(':scope > header h1').evaluate(el => {
            const range = document.createRange()
            range.selectNodeContents(el)
            return range.getBoundingClientRect().toJSON()
          })
          assert.ok(arrow.x >= title.right + 4, `${route}: arrow stays to the right of the title`)
          assert.ok(arrow.y < title.bottom && arrow.y + arrow.height > title.y, `${route}: arrow aligns with heading, not subtitle`)
          const footer = await screen.locator(':scope > footer').boundingBox()
          assert.ok(footer.y + footer.height <= height, `${route}: purchase/return controls fit`)
          const board = await screen.locator(':scope > section').first().boundingBox()
          assert.ok(board.y >= title.bottom + 12, `${route}: heading and board remain separate`)
          if (width === 1672 && engine === chromium && route === '/program/package') {
            near(board.x, 111.246, 'Frame 31 panel x')
            near(board.y, 207.184, 'Frame 31 panel y')
            near(board.height, 558.272, 'Frame 31 panel height')
            near((await back.boundingBox()).y + (await back.boundingBox()).height / 2, 104, 'Frame 31 back center y')
            near(footer.y, 789.953, 'Frame 31 payment y')
          }
          if (width === 1672 && engine === chromium && route.endsWith('/leadership')) {
            near(board.x, 85, 'Frame 32.1 panel x')
            near(board.y, 216, 'Frame 32.1 panel y')
            near(board.height, 540, 'Frame 32.1 panel height')
            near((await back.boundingBox()).y + (await back.boundingBox()).height / 2, 108, 'Frame 32.1 back center y')
            near((await screen.locator(':scope > footer > button').boundingBox()).y, 780, 'Frame 32.1 return y')
          }
          if (engine === chromium && ['/program/package', '/program/package/contents', '/program/systems/leadership'].includes(route)) {
            await page.screenshot({ path: `C:/Users/Saeid/Documents/ChatGPT/Coach_Code--project 2/outputs/package-final-${width}-${route.split('/').pop()}.png` })
          }
        }
        await page.goto(origin + '/program/package')
        await page.getByRole('button', { name: 'جزئیات هفت سیستم و زیرسیستم‌ها', exact: true }).click()
        await page.waitForURL('**/program/package/contents')
        await page.getByRole('button', { name: /مبانی سیستم رهبری کسب/ }).click()
        await page.waitForURL('**/program/systems/leadership')
        await page.getByRole('button', { name: 'بازگشت', exact: true }).click()
        await page.waitForURL('**/program/package/contents')
        await page.getByRole('button', { name: 'بازگشت', exact: true }).click()
        await page.waitForURL('**/program/package')
        assert.deepEqual(errors, [])
        await page.close()
      }
      console.log(engine.name(), 'package/reference spacing, seven subsystem layouts and return navigation passed at three desktop sizes')
    } finally { await browser.close() }
  }
} finally { await server.close() }
