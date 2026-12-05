import assert from 'node:assert/strict'
import { chromium, firefox } from 'playwright'
import { preview } from 'vite'

const server = await preview({ preview: { host: '127.0.0.1', port: 0 } })
const origin = `http://127.0.0.1:${server.httpServer.address().port}`
const near = (value, target, label) => assert.ok(Math.abs(value - target) < .6, `${label}: ${value} versus ${target}`)
try {
  for (const engine of [chromium, firefox]) {
    const browser = await engine.launch(engine === chromium ? { channel: 'msedge' } : {})
    try {
      for (const [width, height] of [[1672, 941], [1907, 863], [1355, 600], [1280, 540]]) {
        const page = await browser.newPage({ viewport: { width, height }, reducedMotion: 'reduce' })
        let geometry
        for (const route of ['/home', '/courses', '/program/package', '/followup', '/history', '/notifications', '/account']) {
          await page.goto(origin + route)
          const rail = page.locator('[data-workspace] > aside')
          await rail.waitFor()
          await page.evaluate(() => document.fonts.ready)
          const nav = rail.getByRole('navigation', { name: 'منوی فضای کاری' })
          assert.equal(await nav.getByRole('button').count(), 6, 'Calendar destination is preserved')
          const profile = rail.getByRole('button', { name: 'پروفایل', exact: true })
          const icon = await profile.locator('svg').boundingBox()
          const text = await profile.locator('span').boundingBox()
          assert.ok(icon.x > text.x + text.width, 'Profile icon sits on the right of the label')
          near(icon.y + icon.height / 2, text.y + text.height / 2, 'Profile row centers')
          assert.match(await profile.locator('use').getAttribute('href'), /workspace-record-icons.*#profile$/)
          const dimensions = await rail.evaluate(el => {
            const brand = el.querySelector('img').getBoundingClientRect()
            const nav = el.querySelector('nav').getBoundingClientRect()
            const button = el.querySelector('nav button').getBoundingClientRect()
            return [brand.x,brand.y,brand.width,brand.height,nav.x,nav.y,button.width,button.height]
          })
          if (geometry) dimensions.forEach((value,i)=>near(value,geometry[i],route + ' stable rail'))
          geometry = dimensions
          assert.ok(await rail.evaluate(el => el.scrollHeight <= el.clientHeight + 1 && el.scrollWidth <= el.clientWidth + 1), `${route}: rail fits`)
          if (width === 1672 && engine === chromium) {
            // Rectangles measured directly from the supplied frame 64 SVG.
            dimensions.forEach((value,i)=>near(value,[1587.29,39.8047,63.2777,64.2983,1459.31,135.331,195.752,66.1354][i],'Frame 64 geometry'))
            near((await profile.boundingBox()).y, 868.128, 'Frame 64 profile row top')
          }
          if (route === '/account') {
            assert.equal(await profile.locator('svg').evaluate(el=>getComputedStyle(el).color), 'rgb(255, 128, 13)')
            assert.equal(await profile.locator('span').evaluate(el=>getComputedStyle(el).color), 'rgb(244, 238, 231)')
          }
        }
        if (engine === chromium) await page.screenshot({path:`C:/Users/Saeid/Documents/ChatGPT/Coach_Code--project 2/outputs/sidebar-frame64-${width}.png`})
        await navCalendar(page).click()
        await page.waitForURL('**/sessions/calendar')
        await page.close()
      }
      console.log(engine.name(), 'frame 64 desktop rail geometry, horizontal secondary rows, active icon color and stable seven-page navigation passed')
    } finally { await browser.close() }
  }
} finally { await server.close() }
function navCalendar(page) { return page.getByRole('navigation', {name:'منوی فضای کاری'}).getByRole('button',{name:'تقویم',exact:true}) }
