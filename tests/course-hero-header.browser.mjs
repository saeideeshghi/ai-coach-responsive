import assert from 'node:assert/strict'
import { chromium, firefox } from 'playwright'
import { preview } from 'vite'

const server = await preview({ preview: { host: '127.0.0.1', port: 0 } })
const origin = `http://127.0.0.1:${server.httpServer.address().port}`
try {
  for (const engine of [chromium, firefox]) {
    const browser = await engine.launch(engine === chromium ? { channel: 'msedge' } : {})
    try {
      for (const [width, height] of [[1638, 922], [1907, 863], [1355, 600], [1280, 595]]) {
        const page = await browser.newPage({ viewport: { width, height }, reducedMotion: 'reduce' })
        let homeGeometry
        for (const route of ['/home', '/courses', '/program/package', '/followup', '/history', '/account', '/notifications', '/sessions/calendar']) {
          await page.goto(origin + route)
          const header = page.locator('[data-workspace] > header')
          await header.waitFor()
          await page.evaluate(() => document.fonts.ready)
          if (route === '/notifications') {
            assert.equal(await header.evaluate(el => getComputedStyle(el, '::after').display), 'none', 'Notifications header has no divider line')
            assert.equal(await header.evaluate(el => getComputedStyle(el).borderBottomWidth), '0px')
          }
          const geometry = await header.locator('button > img, button > span:not([aria-hidden]), button > svg').evaluateAll(elements => elements.map(el => {
            const b = el.getBoundingClientRect()
            return [b.x,b.y,b.width,b.height]
          }))
          if (homeGeometry) {
            assert.equal(geometry.length,homeGeometry.length)
            geometry.forEach((box,i)=>box.forEach((value,j)=>assert.ok(Math.abs(value-homeGeometry[i][j])<.15,`${route}: header element ${i} stays anchored to home`)))
          } else homeGeometry = geometry
        }
        await page.goto(origin + '/courses')
        await page.evaluate(() => document.fonts.ready)
        const hero = page.locator('header[class*=courseHero]')
        const image = hero.locator('img')
        const photo = await image.boundingBox()
        const canvas = await hero.boundingBox()
        const scale = canvas.width / 1434
        // The new SVG places a 1310 × 738 photo at (-317, -51) in its 1434px content canvas.
        for (const [value,target,label] of [[photo.x,canvas.x-317*scale,'x'],[photo.y,canvas.y-51*scale,'y'],[photo.width,1310*scale,'width'],[photo.height,738*scale,'height']]) {
          assert.ok(Math.abs(value-target)<.2,`Frame 44b photo ${label}: ${value} versus ${target}`)
        }
        const shade = await hero.evaluate(el => getComputedStyle(el, '::after').backgroundImage)
        assert.match(shade, /learning-hero-shading|paint4_linear/, 'Edited SVG shading is included')
        const featured = page.getByRole('region', {name:'دورهٔ منتخب'})
        const shadow = await featured.evaluate(el => getComputedStyle(el).boxShadow)
        assert.ok(shadow.includes('inset') && shadow.includes('255, 192, 151'), 'Source inner glow is applied')
        assert.ok(await image.evaluate(el=>el.complete && el.naturalWidth>0), 'Hero photo loads')
        assert.ok(await page.locator('[data-raya-scroll]').evaluateAll(elements=>elements.every(el=>el.scrollHeight<=el.clientHeight+1)), 'Course catalog has no additional outer scrolling')
        if (engine === chromium) await page.screenshot({path:`C:/Users/Saeid/Documents/ChatGPT/Coach_Code--project 2/outputs/courses-44b-final-${width}.png`})
        await page.close()
      }
      console.log(engine.name(), 'home header position is stable across eight pages; course hero matches edited SVG crop at four sizes')
    } finally { await browser.close() }
  }
} finally { await server.close() }
