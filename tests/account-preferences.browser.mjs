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
        assert.equal(await page.getByRole('switch', { name: 'ورود دومرحله‌ای', exact: true }).isDisabled(), true)
        for (const title of ['اطلاعات حساب', 'تنظیمات برنامه', 'امنیت حساب', 'دربارهٔ برنامه']) {
          assert.equal(await page.getByRole('heading', { name: title, exact: true }).count(), 1)
        }
        await page.getByRole('button', { name: 'ویرایش اطلاعات حساب', exact: true }).click()
        await page.waitForURL('**/account/edit')
        await page.getByRole('heading', { name: 'ویرایش اطلاعات حساب', exact: true }).waitFor()
        assert.deepEqual(errors, [], 'account interactions have no uncaught browser errors')
        console.log(engine.name(), width, 'accessible settings, preference persistence and edit navigation passed')
        await page.close()
      }
    } finally { await browser.close() }
  }
} finally { await server.close() }
