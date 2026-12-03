import assert from 'node:assert/strict'
import { chromium, firefox } from 'playwright'
import { preview } from 'vite'

const server = await preview({ preview: { host: '127.0.0.1', port: 0 } })
const origin = `http://127.0.0.1:${server.httpServer.address().port}`
try {
  for (const engine of [chromium, firefox]) {
    const browser = await engine.launch(engine === chromium ? { channel: 'msedge' } : {})
    try {
      const page = await browser.newPage({ viewport: { width: 1672, height: 941 }, reducedMotion: 'reduce' })
      const errors = []
      page.on('pageerror', error => errors.push(error.message))
      await page.goto(origin + '/coach/session/demo')
      await page.getByRole('button', { name: 'شروع مکالمه', exact: true }).waitFor({ timeout: 5000 })
      assert.equal(await page.locator('video').count(), 1)
      assert.equal(await page.evaluate(() => sessionStorage.getItem('raya-demo-coach-completed')), null)
      await page.getByRole('button', { name: 'صفحه چت', exact: true }).click()
      const draft = page.getByRole('textbox', { name: 'متن پیام' })
      await draft.fill('پیش‌نویس مشترک دسکتاپ و موبایل')
      for (const size of [{ width: 390, height: 844 }, { width: 844, height: 390 }, { width: 1672, height: 941 }]) {
        await page.setViewportSize(size)
        assert.equal(await draft.inputValue(), 'پیش‌نویس مشترک دسکتاپ و موبایل')
        assert.equal(await page.locator('video').count(), 1)
      }
      await page.getByRole('button', { name: 'ارسال پیام', exact: true }).click()
      const typing = page.getByText('کوچ در حال تایپ…', { exact: true })
      await typing.waitFor()
      const typingBounds = await typing.boundingBox()
      assert.ok(typingBounds.width > 60 && typingBounds.height > 10, 'desktop typing feedback has a visible label')
      await page.getByText('یک نمونهٔ مشخص از این چالش را بگویید', { exact: false }).waitFor()
      const messages = page.getByRole('log', { name: 'پیام‌های جلسه', exact: true })
      assert.ok(await messages.evaluate(log => log.scrollHeight > log.clientHeight), 'long chat stays inside a scrollable transcript')
      assert.ok(await messages.evaluate(log => log.scrollHeight - log.scrollTop - log.clientHeight < 3), 'new replies remain reachable at the end of the transcript')
      await page.getByRole('button', { name: 'بازگشت به مکالمه صوتی', exact: true }).click()
      await page.getByRole('button', { name: 'تنظیمات صدا', exact: true }).click()
      const settings = page.getByRole('dialog', { name: 'تنظیمات صدا', exact: true })
      await settings.waitFor()
      for (const size of [{ width: 1672, height: 941 }, { width: 600, height: 540 }, { width: 1440, height: 300 }]) {
        await page.setViewportSize(size)
        await page.waitForTimeout(100)
        const rect = await settings.boundingBox()
        assert.ok(rect.y >= -1 && rect.y + rect.height <= size.height + 1, 'settings fit viewport')
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), size.width)
        await settings.getByRole('button', { name: 'ذخیره تنظیمات', exact: true }).scrollIntoViewIfNeeded()
      }
      await settings.getByRole('button', { name: 'ذخیره تنظیمات', exact: true }).click()
      await settings.waitFor({ state: 'hidden' })
      await page.setViewportSize({ width: 1672, height: 941 })
      await page.getByRole('button', { name: 'شروع مکالمه', exact: true }).click()
      await page.getByRole('button', { name: 'مکث مکالمه', exact: true }).waitFor()
      const media = page.locator('video')
      await media.evaluate(video => { video.currentTime = 5 })
      for (const size of [{ width: 390, height: 844 }, { width: 1672, height: 941 }]) {
        await page.setViewportSize(size)
        assert.ok(await media.evaluate(video => video.currentTime >= 4.9 && !video.paused), 'playback survives resize')
      }
      await media.evaluate(video => { video.currentTime = video.duration - 0.1 })
      const complete = page.getByRole('dialog', { name: 'جلسهٔ رایگان شما به پایان رسید.' })
      await complete.waitFor()
      assert.equal(await page.evaluate(() => sessionStorage.getItem('raya-demo-coach-completed')), '1')
      await page.setViewportSize({ width: 1440, height: 300 })
      await complete.getByRole('button', { name: 'مشاهدهٔ جمع‌بندی جلسه', exact: true }).scrollIntoViewIfNeeded()
      await complete.getByRole('button', { name: 'مشاهدهٔ جمع‌بندی جلسه', exact: true }).click()
      await page.waitForURL('**/summary')
      assert.deepEqual(errors, [])
      console.log(engine.name(), 'desktop room, shared draft, chat, resize playback, settings and completion passed')
      await page.close()
    } finally { await browser.close() }
  }
} finally { await server.close() }
