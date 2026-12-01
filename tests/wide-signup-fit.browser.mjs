import assert from 'node:assert/strict'
import { chromium, firefox } from 'playwright'
import { preview } from 'vite'

const server = await preview({ preview: { host: '127.0.0.1', port: 0 } })
const origin = `http://127.0.0.1:${server.httpServer.address().port}`

async function assertVisibleInViewport(locator, height, label) {
  const box = await locator.boundingBox({ timeout: 5000 })
  assert.ok(box && box.y >= 0 && box.y + box.height <= height, label)
}

try {
  for (const engine of [chromium, firefox]) {
    const browser = await engine.launch(engine === chromium ? { channel: 'msedge' } : {})
    try {
      for (const [width, height] of [[1280, 595], [1366, 650], [1024, 600], [768, 600], [1672, 941]]) {
        const page = await browser.newPage({ viewport: { width, height }, reducedMotion: 'reduce' })
        await page.goto(origin + '/signup')
        await page.evaluate(() => document.fonts.ready)
        const form = page.locator('section[aria-labelledby=signup-title]')
        await assertVisibleInViewport(form.getByRole('heading'), height, 'heading fits')
        await assertVisibleInViewport(form.getByRole('button', { name: 'ورود به حساب', exact: true }), height, 'last signup control fits')
        await assertVisibleInViewport(form.getByRole('button', { name: 'ورود با گوگل' }), height, 'provider fits')
        const surface = page.locator('[data-variant=account]')
        const overrun = () => surface.evaluate(element => element.scrollHeight - element.clientHeight)
        assert.ok(await overrun() <= 1, 'signup has no vertical overflow')
        await form.getByLabel('نام', { exact: true }).fill('سامان')
        await form.getByLabel('نام خانوادگی', { exact: true }).fill('رضایی')
        await form.getByLabel('ایمیل', { exact: true }).fill('signup-fit@example.com')
        await form.getByLabel('رمز عبور', { exact: true }).fill('SomePass123!')
        await form.getByLabel('تکرار رمز عبور', { exact: true }).fill('SomePass123!')
        await form.getByRole('checkbox').check()
        await form.getByRole('button', { name: 'ساخت حساب کاربری', exact: true }).click()
        const dialog = page.getByRole('dialog')
        await dialog.waitFor()
        await assertVisibleInViewport(dialog, height, 'confirmation fits')
        const box = await dialog.boundingBox()
        assert.ok(Math.abs((box.y + box.height / 2) - height / 2) <= 2, 'confirmation is vertically centered')
        assert.equal(await dialog.evaluate(element => element.scrollHeight - element.clientHeight), 0)
        assert.ok(await overrun() <= 1)
        await dialog.getByRole('button', { name: 'شروع تکمیل اطلاعات' }).click()
        await page.waitForURL('**/profile/**')
        console.log(engine.name(), width, height, 'signup and confirmation fit')
        await page.close()
      }
    } finally { await browser.close() }
  }
} finally { await server.close() }
