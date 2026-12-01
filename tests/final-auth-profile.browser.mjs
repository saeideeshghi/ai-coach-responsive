import assert from 'node:assert/strict'
import { chromium } from 'playwright'
import { createServer } from 'vite'
import { verifyBeforeCoach } from './before-coach.mjs'

const server = await createServer({ server: { host: '127.0.0.1', port: 0 } })
await server.listen()
const origin = `http://127.0.0.1:${server.httpServer.address().port}`
const browser = await chromium.launch({ channel: 'msedge' })
try {
  const page = await browser.newPage({ viewport: { width: 1672, height: 941 }, reducedMotion: 'reduce' })
  await page.goto(origin + '/signup')
  await page.getByLabel('نام', { exact: true }).fill('سامان')
  await page.getByLabel('نام خانوادگی', { exact: true }).fill('رضایی')
  await page.getByLabel('ایمیل', { exact: true }).fill('final-policy@example.com')
  await page.getByRole('checkbox').check()
  // Each value lacks exactly one of the five rules shown by reset.
  for (const password of ['Ra1!abc', 'rayademo1!', 'RAYADEMO1!', 'RayaDemo!!', 'RayaDemo12']) {
    await page.getByLabel('رمز عبور', { exact: true }).fill(password)
    await page.getByLabel('تکرار رمز عبور', { exact: true }).fill(password)
    await page.getByRole('button', { name: 'ساخت حساب کاربری', exact: true }).click()
    assert.equal(await page.getByLabel('رمز عبور', { exact: true }).getAttribute('aria-invalid'), 'true', `signup rejects ${password}`)
    assert.equal(await page.getByRole('dialog').count(), 0)
  }
  await page.getByLabel('رمز عبور', { exact: true }).fill('RayaDemo12!')
  await page.getByLabel('تکرار رمز عبور', { exact: true }).fill('RayaDemo12!')
  await page.getByRole('button', { name: 'ساخت حساب کاربری', exact: true }).click()
  await page.getByRole('dialog').waitFor()
  await page.getByRole('button', { name: 'شروع تکمیل اطلاعات' }).click()
  await page.goto(origin + '/password/recovery')
  await page.getByLabel('ایمیل', { exact: true }).fill('demo@example.com')
  await page.getByRole('button', { name: 'ارسال لینک بازیابی', exact: true }).click()
  await page.getByRole('button', { name: 'باز کردن لینک آزمایشی' }).click()
  for (const password of ['Ra1!abc', 'rayademo1!', 'RAYADEMO1!', 'RayaDemo!!', 'RayaDemo12']) {
    await page.getByLabel('رمز عبور جدید', { exact: true }).fill(password)
    await page.getByLabel('تکرار رمز عبور جدید', { exact: true }).fill(password)
    await page.getByRole('button', { name: 'تغییر رمز عبور', exact: true }).click()
    assert.equal(await page.getByLabel('رمز عبور جدید', { exact: true }).getAttribute('aria-invalid'), 'true', `reset rejects ${password}`)
  }
  await page.getByLabel('رمز عبور جدید', { exact: true }).fill('UpdatedRaya12!')
  await page.getByLabel('تکرار رمز عبور جدید', { exact: true }).fill('UpdatedRaya12!')
  await page.getByRole('button', { name: 'تغییر رمز عبور', exact: true }).click()
  await page.getByRole('heading', { name: 'رمز عبور شما با موفقیت تغییر کرد.' }).waitFor()
  await page.getByRole('button', { name: 'ورود به حساب', exact: true }).click()
  await page.getByLabel('ایمیل', { exact: true }).fill('demo@example.com')
  await page.getByLabel('رمز عبور', { exact: true }).fill('UpdatedRaya12!')
  await page.getByRole('button', { name: 'ورود به حساب', exact: true }).click()
  await page.waitForURL('**/profile/1')
  await page.close()
  console.log('Shared signup/reset password policy: all five rejection cases and successful recovery/signin passed')
  await verifyBeforeCoach(browser, origin)
  for (const [width, height] of [[1672, 941], [1280, 595], [1024, 600], [768, 600], [390, 500], [320, 500]]) {
    const responsive = await browser.newPage({ viewport: { width, height }, reducedMotion: 'reduce' })
    const errors = []
    responsive.on('pageerror', error => errors.push(error.message))
    for (const path of ['/onboarding', '/onboarding?slide=2', '/onboarding?slide=3', '/welcome', '/signup', '/signin', '/password/recovery', '/account-created', '/password/sent', '/password/changed', ...Array.from({ length: 7 }, (_, i) => `/profile/${i + 1}`), '/profile/1?industry=picker&q=صنعت']) {
      await responsive.goto(origin + path)
      await responsive.evaluate(() => document.fonts.ready)
      assert.equal(await responsive.evaluate(() => document.documentElement.scrollWidth), width, `${path}: no horizontal document overflow at ${width}`)
      const actions = responsive.getByRole('button').filter({ visible: true })
      const last = actions.last()
      await last.scrollIntoViewIfNeeded()
      const box = await last.boundingBox()
      assert.ok(box && box.x >= 0 && box.x + box.width <= width + 1 && box.y >= 0 && box.y + box.height <= height + 1, `${path}: final action is reachable at ${width}×${height}`)
    }
    assert.deepEqual(errors, [], `no page errors at ${width}×${height}`)
    if (width === 1672) {
      assert.equal(await responsive.getByRole('heading', { name: 'انتخاب نوع کسب‌وکار' }).evaluate(element => element === document.activeElement), true, 'desktop industry picker receives keyboard focus')
      await responsive.keyboard.press('Escape')
      await responsive.waitForURL('**/profile/1')
      assert.equal(await responsive.getByRole('button', { name: 'مشاهده همه حوزه‌ها' }).evaluate(element => element === document.activeElement), true, 'Escape restores focus to the industry picker trigger')
    }
    await responsive.close()
    console.log(`Opening/account/profile routes remain usable at ${width}×${height}`)
  }
} finally { await browser.close(); await server.close() }
