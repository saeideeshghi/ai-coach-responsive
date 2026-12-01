import assert from 'node:assert/strict'
import { chromium, firefox } from 'playwright'
import { createServer } from 'vite'

const server = await createServer({ server: { host: '127.0.0.1', port: 0 } })
await server.listen()
const origin = `http://127.0.0.1:${server.httpServer.address().port}`
try {
  for (const engine of [chromium, firefox]) {
    const browser = await engine.launch(engine === chromium ? { channel: 'msedge' } : {})
    try {
      for (const width of [390, 1672]) {
        const page = await browser.newPage({ viewport: { width, height: 941 }, reducedMotion: 'reduce' })
        await page.clock.install()
        await page.addInitScript(() => sessionStorage.setItem('raya-demo-package-order', JSON.stringify({
          id: 'action-final', status: 'paid', outcome: 'paid', readyAt: Date.now() - 1,
        })))
        await page.goto(origin + '/home')
        await page.getByRole('heading', { name: 'سیستم جاری', exact: true }).waitFor()
        if (process.env.RAYA_ACTION_CHECK !== 'completion') assert.equal(await page.getByText('۱ از ۶ اقدام این زیرسیستم انجام شده', { exact: true }).count(), 1,
          'home must use the same six-action subsystem as tracking')
        await page.goto(origin + '/followup')
        if (process.env.RAYA_ACTION_CHECK !== 'completion') assert.equal(await page.getByText('۱ از ۶ اقدام این زیرسیستم انجام شده', { exact: true }).count(), 1)

        await page.goto(origin + '/actions/performance-indicators')
        await page.getByRole('heading', { name: 'پیگیری', exact: true }).waitFor()
        assert.equal(await page.getByRole('heading', { name: 'تعیین شاخص‌های ارزیابی عملکرد', exact: true }).count(), 0,
          'the next action remains guarded before the first approval')
        await page.evaluate(() => sessionStorage.setItem('raya-demo-action:compare-roles:review', JSON.stringify({ status: 'approved', revised: false })))
        await page.goto(origin + '/actions/performance-indicators')
        await page.getByRole('heading', { name: 'تعیین شاخص‌های ارزیابی عملکرد', exact: true }).waitFor()
        assert.equal(await page.getByRole('button', { name: 'اعلام انجام', exact: true }).count(), 1,
          'the unlocked next action must be executable, not a return-only preview')
        await page.getByRole('button', { name: 'اعلام انجام', exact: true }).click()
        await page.getByRole('dialog', { name: 'اعلام انجام ثبت شد', exact: true }).waitFor()
        assert.equal(await page.evaluate(() => JSON.parse(sessionStorage.getItem('raya-demo-action:performance-indicators:review')).status), 'review')
        await page.getByRole('button', { name: 'مشاهدهٔ وضعیت', exact: true }).click()
        await page.getByRole('dialog', { name: 'در انتظار تأیید کوچ', exact: true }).waitFor()
        await page.getByRole('button', { name: 'بازگشت به برنامه', exact: true }).click()
        await page.clock.fastForward(25000)
        await page.getByRole('button', { name: 'مشاهدهٔ وضعیت', exact: true }).click()
        await page.getByRole('dialog', { name: 'تأیید موفق اقدام', exact: true }).waitFor()
        await page.getByRole('button', { name: 'بازگشت به برنامه', exact: true }).click()
        await page.goto(origin + '/home')
        assert.equal(await page.getByText('۳ از ۶ اقدام این زیرسیستم انجام شده', { exact: true }).count(), 1)
        await page.goto(origin + '/actions/performance-indicators/chat')
        await page.getByRole('textbox', { name: 'پیام', exact: true }).fill('از نقش فروش شروع کنیم.')
        await page.getByRole('button', { name: 'ارسال پیام', exact: true }).click()
        const times = page.getByRole('log').locator('time')
        assert.equal(await times.count(), 2, 'new chat messages show their actual send/reply time')
        const timestamps = await times.evaluateAll(items => items.map(item => item.dateTime))
        await page.reload()
        await page.getByRole('log').waitFor()
        assert.deepEqual(await page.getByRole('log').locator('time').evaluateAll(items => items.map(item => item.dateTime)), timestamps,
          'message times persist with their messages rather than being regenerated on render')
        await page.close()
        console.log(engine.name(), width, 'action completion, unlock guard and consistent progress passed')
      }
    } finally { await browser.close() }
  }
} finally { await server.close() }
