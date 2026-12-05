import assert from 'node:assert/strict'
import { chromium, firefox } from 'playwright'
import { preview } from 'vite'

const server = await preview({ preview: { host: '127.0.0.1', port: 0 } })
const origin = `http://127.0.0.1:${server.httpServer.address().port}`
try {
  for (const engine of [chromium, firefox]) {
    const browser = await engine.launch(engine === chromium ? { channel: 'msedge' } : {})
    try {
      for (const [width, height] of [[1672, 941], [1355, 600], [1280, 595], [1902, 859], [2560, 1080]]) {
        const page = await browser.newPage({ viewport: { width, height }, reducedMotion: 'reduce' })
        await page.goto(origin + '/coach/session/demo/summary')
        const heading = page.getByRole('heading', { name: 'دغدغه‌های شناسایی‌شده', exact: true })
        await heading.waitFor()
        await page.evaluate(() => document.fonts.ready)
        const concerns = heading.locator('..')
        const dots = await concerns.locator('li').evaluateAll(items => items.map(el => {
          const box = el.getBoundingClientRect()
          const dot = getComputedStyle(el, '::before')
          return { x: box.right - parseFloat(dot.width) / 2, width: parseFloat(dot.width), height: parseFloat(dot.height), color: dot.backgroundColor, gap: parseFloat(getComputedStyle(el).gap) }
        }))
        assert.equal(dots.length, 3)
        assert.ok(dots.every(dot => Math.abs(dot.x - dots[0].x) < .1 && dot.color === 'rgb(255, 121, 9)'))
        assert.ok(dots.every(dot => dot.gap >= 12 && dot.width >= 7), 'Dots retain room before text')
        const triangle = await heading.locator('svg').boundingBox()
        assert.ok(dots.every(dot => Math.abs(dot.x - triangle.x - triangle.width / 2) < .2), 'Every dot aligns with the triangle center')
        const screen = page.locator('[aria-labelledby=coach-summary-title]').first()
        assert.equal(await screen.evaluate(el => getComputedStyle(el).backgroundSize), 'cover')
        const surface = await screen.boundingBox()
        assert.ok(Math.abs(surface.x) < 1 && Math.abs(surface.width - width) < 1, 'Summary fills the viewport width')
        const cta = page.getByRole('button', { name: 'مشاهدهٔ بسته و تعرفه‌ها', exact: true })
        const glyph = await cta.locator('svg').evaluate(svg => {
          const path = svg.querySelector('path')
          const box = path.getBBox()
          const matrix = svg.getScreenCTM()
          const corners = [[box.x,box.y],[box.x+box.width,box.y+box.height]].map(([x,y])=>new DOMPoint(x,y).matrixTransform(matrix))
          return { x: Math.min(...corners.map(p=>p.x)), y: Math.min(...corners.map(p=>p.y)), right: Math.max(...corners.map(p=>p.x)), bottom: Math.max(...corners.map(p=>p.y)) }
        })
        const button = await cta.boundingBox()
        assert.ok(glyph.right < button.x + button.width * .25, 'CTA arrow is on the requested left side')
        assert.ok(glyph.y >= button.y && glyph.bottom <= button.y + button.height, 'CTA arrow stays inside button')
        assert.ok(Math.abs((glyph.y + glyph.bottom) / 2 - button.y - button.height / 2) < .2, 'Arrow is vertically centered with the button text')
        assert.ok(await page.evaluate(() => document.documentElement.scrollHeight <= innerHeight && document.documentElement.scrollWidth <= innerWidth))
        if (engine === chromium) await page.screenshot({path:`C:/Users/Saeid/Documents/ChatGPT/Coach_Code--project 2/outputs/summary-markers-${width}.png`})
        await cta.click()
        await page.waitForURL('**/program/package')
        await page.close()
      }
      console.log(engine.name(), 'summary bullet column, triangle alignment, left arrow and full-width background passed at five sizes')
    } finally { await browser.close() }
  }
} finally { await server.close() }
