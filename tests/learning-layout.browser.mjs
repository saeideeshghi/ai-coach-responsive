import assert from 'node:assert/strict'
import { chromium, firefox } from 'playwright'
import { preview } from 'vite'

const server = process.env.RAYA_LEARNING_ORIGIN ? undefined
  : await preview({ preview: { host: '127.0.0.1', port: 0 } })
const origin = process.env.RAYA_LEARNING_ORIGIN || `http://127.0.0.1:${server.httpServer.address().port}`
const sizes = [[1672, 941], [1920, 1080], [1280, 595], [1024, 600], [768, 600], [600, 540], [390, 844], [320, 693]]

try {
  for (const engine of [chromium, firefox]) {
    const browser = await engine.launch(engine === chromium ? { channel: 'msedge' } : {})
    try {
      for (const [width, height] of sizes) {
        const page = await browser.newPage({ viewport: { width, height }, reducedMotion: 'reduce' })
        const errors = []
        page.on('pageerror', error => errors.push(error.message))
        await page.addInitScript(() => sessionStorage.setItem('raya-demo-package-order', JSON.stringify({
          id: 'learning-layout', status: 'paid', outcome: 'paid', readyAt: 0,
        })))
        await page.goto(origin + '/courses')
        await page.evaluate(() => document.fonts.ready)
        const featured = page.getByRole('region', { name: 'دورهٔ منتخب' })
        if (width === 1672 && height === 941) {
          const heroTitle = page.getByRole('heading', { level: 1 })
          const unit = await heroTitle.evaluate(el => {
            const probe = document.createElement('span')
            probe.style.cssText = 'position:absolute;width:calc(1000 * var(--raya-wide-unit))'
            el.append(probe)
            const value = probe.getBoundingClientRect().width / 1000
            probe.remove()
            return value
          })
          const sourceType = [
            [heroTitle, 44.9067, 'Catalog heading'],
            [heroTitle.locator('..').locator('p'), 26.6379, 'Catalog subtitle'],
            [page.getByRole('group', { name: 'وضعیت دوره‌ها' }).getByRole('button').first(), 16.3297, 'Catalog filter'],
          ]
          for (const [element, reference, label] of sourceType) {
            const actual = await element.evaluate(e => parseFloat(getComputedStyle(e).fontSize))
            assert.ok(Math.abs(actual - reference * unit) < .02, `${label} matches the PDF font size: ${actual} vs ${reference * unit}`)
          }
        }
        const image = featured.locator('img')
        await image.evaluate(image => image.decode())
        const imageBounds = await image.boundingBox()
        const headingBounds = await featured.getByRole('heading', { name: 'مبانی سیستم مدیریت کسب‌وکار', exact: true }).boundingBox()
        assert.ok(headingBounds.y + headingBounds.height <= imageBounds.y + imageBounds.height + 1,
          'Responsive picture metadata must not push the featured text into a new grid row')
        const source = await image.evaluate(image => image.currentSrc)
        assert.equal(source.includes('learning-management-'), width >= 600, 'Hiding source layout boxes preserves responsive image selection')
        if (width >= 1280 && height >= 900) {
          assert.ok(await page.locator('[data-raya-scroll]').evaluateAll(elements => elements.every(e => e.scrollHeight <= e.clientHeight + 1)),
            'The desktop catalog fits without outer content scrolling; extra courses remain in its list')
        }
        const courses = page.getByRole('list', { name: 'دوره‌های موجود' })
        assert.equal(await courses.getByRole('listitem').count(), 4, 'All actual additional courses are retained')
        await courses.getByRole('button', { name: /مبانی سیستم عملیات اجرایی/ }).click()
        await page.waitForURL(url => url.pathname.endsWith('/courses/operations'))
        await page.evaluate(() => sessionStorage.setItem('raya-lesson:business-management:role-agreements', JSON.stringify({ seconds: 1.25, completed: false })))
        await page.goto(origin + '/courses/business-management/lessons/role-agreements')
        const title = page.getByRole('heading', { name: 'توافق‌نامه‌های نقش، مسئولیت و نتایج مورد انتظار', exact: true })
        await title.waitFor()
        await page.evaluate(() => document.fonts.ready)
        await page.waitForFunction(() => document.querySelector('video')?.readyState >= 1)
        const video = page.locator('video')
        const mediaBounds = await video.boundingBox()
        const titleBounds = await title.boundingBox()
        if (width >= 600) assert.ok(titleBounds.y + titleBounds.height <= mediaBounds.y + 1, 'Long lesson headings stay above the media surface')
        const lesson = page.getByRole('button', { name: /توافق‌نامه‌های نقش، مسئولیت و نتایج مورد انتظار/, current: 'page' })
        await lesson.click()
        await page.waitForFunction(() => document.querySelector('video').currentTime > 1.3)
        const playingBounds = await video.boundingBox()
        const playingTitle = await title.boundingBox()
        for (const [actual, expected] of [[playingBounds.x, mediaBounds.x], [playingBounds.width, mediaBounds.width],
          [playingBounds.height, mediaBounds.height], [playingTitle.width, titleBounds.width],
          [playingTitle.height, titleBounds.height], [playingTitle.y - playingBounds.y, titleBounds.y - mediaBounds.y]]) {
          assert.ok(Math.abs(actual - expected) < .05,
            'Playback keeps media size and heading placement stable, allowing only fractional-pixel measurement noise')
        }
        if (width >= 1280 && height >= 900) assert.ok(Math.abs(playingBounds.y - mediaBounds.y) < .05, 'The reference desktop page does not jump on playback')
        await lesson.click()
        if (width >= 1000) {
          const captions = page.getByRole('button', { name: 'زیرنویس فارسی', exact: true })
          await captions.click()
          assert.equal(await video.evaluate(v => v.textTracks[0].mode), 'hidden')
          await captions.click()
          assert.equal(await video.evaluate(v => v.textTracks[0].mode), 'showing')
          const settings = page.getByRole('button', { name: 'تنظیمات پخش', exact: true })
          await settings.click()
          const dialog = page.getByRole('dialog', { name: 'تنظیمات پخش' })
          await dialog.getByRole('button', { name: '۱٫۵ برابر', exact: true }).click()
          assert.equal(await video.evaluate(v => v.playbackRate), 1.5)
          assert.equal(await dialog.count(), 0)
          await settings.click()
          await page.keyboard.press('Escape')
          assert.equal(await dialog.count(), 0)
          assert.equal(await settings.evaluate(button => button === document.activeElement), true)
          await settings.click()
          await title.click()
          assert.equal(await dialog.count(), 0, 'Settings dismiss when clicking outside')
        }
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth && document.documentElement.scrollHeight <= innerHeight + 1))
        assert.deepEqual(errors, [])
        console.log(engine.name(), width, height, 'responsive artwork, course access, long titles and stable playback passed')
        await page.close()
      }
    } finally { await browser.close() }
  }
} finally { await server?.close() }
