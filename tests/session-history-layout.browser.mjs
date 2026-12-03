import assert from 'node:assert/strict'
import { chromium, firefox } from 'playwright'
import { preview } from 'vite'

const server = process.env.RAYA_RECORDS_ORIGIN ? undefined
  : await preview({ preview: { host: '127.0.0.1', port: 0 } })
const origin = process.env.RAYA_RECORDS_ORIGIN || `http://127.0.0.1:${server.httpServer.address().port}`
const sizes = [[1672, 941], [1920, 1080], [1280, 595], [1024, 600], [768, 600], [600, 540], [390, 844], [320, 693]]

async function fixedDocument(page) {
  const layout = await page.evaluate(() => ({
    fixed: document.documentElement.scrollWidth <= innerWidth && document.documentElement.scrollHeight <= innerHeight + 1,
    sideways: [...document.querySelectorAll('*')].filter(e => e.clientWidth > 0
      && ['auto', 'scroll'].includes(getComputedStyle(e).overflowX) && e.scrollWidth > e.clientWidth + 2)
      .map(e => e.className),
    railFits: [...document.querySelectorAll('[data-workspace] > aside')].every(e => e.scrollHeight <= e.clientHeight + 1),
  }))
  assert.ok(layout.fixed, 'The application document stays inside its viewport')
  assert.deepEqual(layout.sideways, [], 'Session, calendar and course content never scroll sideways')
  assert.ok(layout.railFits, 'The workspace rail fits without vertical scrolling')
}

try {
  for (const engine of [chromium, firefox]) {
    const browser = await engine.launch(engine === chromium ? { channel: 'msedge' } : {})
    try {
      for (const [width, height] of sizes) {
        const page = await browser.newPage({ viewport: { width, height }, reducedMotion: 'reduce' })
        const errors = []
        page.on('pageerror', error => errors.push(error.message))
        await page.addInitScript(() => {
          sessionStorage.setItem('raya-demo-package-order', JSON.stringify({ id: 'history-layout', status: 'paid', outcome: 'paid', readyAt: 0 }))
          for (const lesson of ['performance-standards', 'organizational-structure', 'role-agreements', 'growth-meetings', 'working-relationships', 'company-meeting', 'systemize-operations', 'operations-guide', 'document-processes']) {
            sessionStorage.setItem('raya-lesson:business-management:' + lesson,
              JSON.stringify({ completed: true, seconds: 30, completedAt: Date.UTC(2026, 10, 3) }))
          }
        })
        for (const id of ['sh-18-am', 'sh-18-pm']) {
          await page.goto(origin + '/sessions/' + id)
          await page.getByRole('heading', { name: 'دستاوردها و خروجی‌ها', exact: true }).waitFor()
          await page.evaluate(() => document.fonts.ready)
          if (width >= 1280 && height >= 900) {
            assert.ok(await page.locator('[data-raya-scroll]').evaluateAll(elements => elements.every(e => e.scrollHeight <= e.clientHeight + 1)),
              'The complete desktop session summary and outcomes fit above the recording control without scrolling')
          }
          const watch = page.getByRole('button', { name: 'مشاهدهٔ ضبط جلسه', exact: true })
          const bounds = await watch.boundingBox()
          assert.ok(bounds.y >= 0 && bounds.y + bounds.height <= height + 1, 'Recording remains reachable')
          await watch.click()
          const video = page.getByLabel('نمونهٔ ضبط جلسه')
          await video.waitFor({ state: 'visible' })
          await video.scrollIntoViewIfNeeded()
          assert.equal(await video.getAttribute('playsinline'), '')
          await fixedDocument(page)
          await page.getByRole('button', { name: 'بستن ضبط جلسه', exact: true }).click()
          assert.equal(await page.locator('video').count(), 0)
          await fixedDocument(page)
        }
        await page.goto(origin + '/sessions/calendar')
        await page.getByRole('heading', { name: 'شهریور ۱۴۰۵', exact: true }).waitFor()
        await fixedDocument(page)
        if (width >= 1280 && height >= 900) {
          assert.ok(await page.locator('[data-raya-scroll]').evaluateAll(elements => elements.every(e => e.scrollHeight <= e.clientHeight + 1)),
            'The month and selected-day panels fit at the reference desktop size')
        }
        await page.getByRole('button', { name: 'ماه قبل', exact: true }).click()
        const sixWeekMonth = page.getByRole('region', { name: 'مرداد ۱۴۰۵', exact: true })
        await sixWeekMonth.waitFor()
        const finalDay = page.getByRole('button', { name: /^۳۱ مرداد/ })
        await finalDay.scrollIntoViewIfNeeded()
        if (width >= 1000) {
          const monthBounds = await sixWeekMonth.boundingBox()
          const dayBounds = await finalDay.boundingBox()
          assert.ok(dayBounds.y + dayBounds.height <= monthBounds.y + monthBounds.height + 1,
            'Six-week months keep their last day inside the month panel')
        }
        await fixedDocument(page)
        await page.getByRole('button', { name: 'ماه بعد', exact: true }).click()
        await page.getByRole('button', { name: /^۲۲ شهریور/ }).click()
        const scheduled = page.getByRole('button', { name: /پیگیری اقدامات/ })
        await scheduled.click()
        await page.waitForURL(url => url.pathname.endsWith('/sessions/sh-22'))
        assert.equal(await page.getByRole('button', { name: 'مشاهدهٔ ضبط جلسه', exact: true }).count(), 0)
        await page.goto(origin + '/history')
        const lessons = page.getByRole('region', { name: 'درس‌های دورهٔ تکمیل‌شده', exact: true })
        await lessons.waitFor()
        await fixedDocument(page)
        assert.equal(await page.locator('details').count(), 9)
        if (width >= 1280 && height >= 900) {
          assert.ok(await page.locator('[data-raya-scroll]').evaluateAll(elements => elements.every(e => e.scrollHeight <= e.clientHeight + 1)),
            'The completed-course page fits; additional lessons scroll within their panel')
          assert.ok(await lessons.evaluate(element => element.scrollHeight > element.clientHeight), 'All nine real lessons remain accessible')
        }
        const finalLesson = page.locator('details').last()
        await finalLesson.locator('summary').click()
        await finalLesson.getByRole('button', { name: 'بازپخش درس', exact: true }).click()
        await page.waitForURL(url => url.pathname.endsWith('/lessons/document-processes'))
        await page.getByRole('button', { name: 'بازگشت', exact: true }).click()
        await page.waitForURL(url => url.pathname.endsWith('/history'))
        await fixedDocument(page)
        assert.deepEqual(errors, [])
        console.log(engine.name(), width, height, 'session recordings, calendar selection and final-lesson replay passed')
        await page.close()
      }
    } finally { await browser.close() }
  }
} finally { await server?.close() }
