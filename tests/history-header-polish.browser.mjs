import assert from 'node:assert/strict'
import { chromium, firefox } from 'playwright'
import { preview } from 'vite'
import { readFile } from 'node:fs/promises'

const art = await readFile('src/assets/desktop/history-hero-scene.svg', 'utf8')
assert.match(art, /<image x="0" y="0" width="363" height="199"/)
const server = await preview({ preview: { host: '127.0.0.1', port: 0 } })
const origin = `http://127.0.0.1:${server.httpServer.address().port}`
try {
  for (const engine of [chromium, firefox]) {
    const browser = await engine.launch(engine === chromium ? { channel: 'msedge' } : {})
    try {
      for (const [width, height] of [[1920, 867], [1672, 941], [1355, 600], [1280, 595]]) {
        const page = await browser.newPage({ viewport: { width, height }, reducedMotion: 'reduce' })
        for (const route of ['/home', '/courses', '/followup', '/history', '/account']) {
          await page.goto(origin + route)
          const menu = page.getByRole('navigation', { name: 'منوی فضای کاری' })
          await menu.waitFor()
          const styles = await menu.evaluate(el => {
            const regular = getComputedStyle(el)
            const after = getComputedStyle(el, '::after')
            return { border: regular.borderBottomWidth, afterContent: after.content, afterDisplay: after.display }
          })
          assert.equal(styles.border, '0px')
          assert.ok(styles.afterContent === 'none' || styles.afterDisplay === 'none', `${route}: no menu separator`)
        }
        await page.goto(origin + '/history')
        const header = page.locator('[data-workspace] > header')
        await header.waitFor()
        await page.evaluate(() => document.fonts.ready)
        assert.equal(await header.evaluate(el => getComputedStyle(el).backgroundImage), 'none')
        assert.equal(await header.evaluate(el => getComputedStyle(el).backgroundColor), 'rgba(0, 0, 0, 0)')
        const title = await page.getByRole('heading', { name: 'سوابق', exact: true }).boundingBox()
        const empty = await page.getByRole('status').boundingBox()
        assert.ok(Math.abs(title.x + title.width - empty.x - empty.width) < .2, 'History title aligns with the empty card right edge')
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth && document.documentElement.scrollHeight <= innerHeight))
        if (engine === chromium) await page.screenshot({path:`C:/Users/Saeid/Documents/ChatGPT/Coach_Code--project 2/outputs/history-header-final-${width}.png`})
        await page.close()
      }
      console.log(engine.name(), 'menu separator removal, transparent history header and title/card alignment passed at four sizes')
    } finally { await browser.close() }
  }
} finally { await server.close() }
