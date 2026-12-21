import assert from 'node:assert/strict'
import { chromium, firefox } from 'playwright'
import { preview } from 'vite'

const server = await preview({ preview: { host: '127.0.0.1', port: 0 } })
const origin = `http://127.0.0.1:${server.httpServer.address().port}`

try {
  for (const engine of [chromium, firefox]) {
    const browser = await engine.launch(engine === chromium ? { channel: 'msedge' } : {})
    try {
      for (const width of [390, 1672]) {
        const page = await browser.newPage({ viewport: { width, height: 941 }, reducedMotion: 'reduce' })
        const errors = []
        page.on('pageerror', error => errors.push(error.message))
        await page.goto(origin + '/account')
        const alerts = page.getByRole('switch', { name: 'اعلان‌ها', exact: true })
        await alerts.waitFor()
        assert.equal(await alerts.isChecked(), true)
        await alerts.focus()
        await page.keyboard.press('Space')
        assert.equal(await alerts.isChecked(), false, 'keyboard toggles the labelled switch')
        await page.reload()
        await alerts.waitFor()
        assert.equal(await alerts.isChecked(), false, 'preference survives reloading the account')
        await page.getByText('اعلان‌ها', { exact: true }).click()
        assert.equal(await alerts.isChecked(), true, 'clicking the decorated label toggles its input')
        await page.getByRole('switch', { name: 'ورود دومرحله‌ای', exact: true }).click()
        await page.getByText('ورود دومرحله‌ای فعلاً در دسترس نیست.',{exact:true}).waitFor()
        assert.equal(await page.getByRole('switch', { name: 'ورود دومرحله‌ای', exact: true }).isChecked(), false)
        for (const title of ['اطلاعات حساب', 'تنظیمات برنامه', 'امنیت حساب', 'دربارهٔ برنامه']) {
          assert.equal(await page.getByRole('heading', { name: title, exact: true }).count(), 1)
        }
        await page.getByRole('button', { name: 'ویرایش اطلاعات حساب', exact: true }).click()
        await page.waitForURL('**/account/edit')
        await page.getByRole('heading', { name: 'ویرایش اطلاعات حساب', exact: true }).waitFor()
        const job = page.getByRole('textbox', { name: 'عنوان شغلی', exact: true })
        await job.fill('مدیر محصول آزمایشی')
        const email = page.getByRole('textbox', { name: 'آدرس ایمیل', exact: true })
        await email.fill('invalid-email')
        assert.equal(await email.evaluate(input => input.checkValidity()), false)
        await email.fill('review@example.com')
        if (width === 1672) {
          assert.ok(await page.locator('[data-raya-scroll]').evaluateAll(elements => elements.every(e => e.scrollHeight <= e.clientHeight + 1)),
            'All account fields and the verification hint fit at the reference viewport')
        }
        await page.getByRole('button', { name: 'ذخیره تغییرات', exact: true }).click()
        await page.waitForURL('**/account')
        await page.reload()
        await page.getByText('review@example.com', { exact: true }).waitFor()
        assert.ok(await page.getByText('مدیر محصول آزمایشی', { exact: true }).count() > 0)
        await page.getByRole('button', { name: 'ویرایش اطلاعات حساب', exact: true }).click()
        await job.fill('این تغییر ذخیره نمی‌شود')
        await page.getByRole('button', { name: 'انصراف', exact: true }).click()
        await page.getByRole('button',{name:'خروج بدون ذخیره',exact:true}).click()
        await page.waitForURL('**/account')
        await page.reload()
        assert.equal(await page.getByText('این تغییر ذخیره نمی‌شود', { exact: true }).count(), 0)
        await page.goto(origin + '/notifications')
        await page.getByRole('group', { name: 'وضعیت خواندن' }).waitFor()
        if (width === 1672) {
          assert.ok(await page.locator('[data-raya-scroll]').evaluateAll(elements => elements.every(e => e.scrollHeight <= e.clientHeight + 1)),
            'All notification cards fit above the settings action at the reference viewport')
        }
        await page.getByRole('button', { name: /جمع‌بندی جلسهٔ رایگان آماده است/ }).click()
        await page.waitForURL('**/summary')
        await page.goto(origin + '/notifications')
        await page.getByRole('group', { name: 'وضعیت خواندن' }).getByRole('button', { name: 'خوانده‌شده', exact: true }).click()
        assert.equal(await page.getByRole('button', { name: /جمع‌بندی جلسهٔ رایگان آماده است/ }).count(), 1)
        assert.deepEqual(errors, [], 'account interactions have no uncaught browser errors')
        console.log(engine.name(), width, 'settings, profile validation/persistence/cancel and notification read state passed')
        await page.close()
      }
    } finally { await browser.close() }
  }
} finally { await server.close() }
