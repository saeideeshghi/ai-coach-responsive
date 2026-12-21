import assert from 'node:assert/strict'
import { chromium } from 'playwright'
import { createServer } from 'vite'
const server = await createServer({ server: { host: '127.0.0.1', port: 0 } })
await server.listen()
const origin = `http://127.0.0.1:${server.httpServer.address().port}`
const browser = await chromium.launch({ channel: 'msedge' })
try {
 const contract = await browser.newPage()
 await contract.goto(origin + '/signin')
 assert.deepEqual(await contract.evaluate(async () => {
  const { demoAuthService: service } = await import('/src/fixtures/authService.ts')
  const signal = new AbortController().signal
  const request = await service.requestRecovery('demo@example.com', signal)
  if (!request.ok || !request.value.demoToken) throw new Error('Missing demo reset token')
  const token = request.value.demoToken
  const first = await service.resetPassword(token, 'NewRaya123!', signal)
  const second = await service.resetPassword(token, 'OtherRaya123!', signal)
  const cancelled = new AbortController(); cancelled.abort()
  let aborted = false
  try { await service.signIn({ email: 'demo@example.com', password: 'NewRaya123!' }, cancelled.signal) } catch { aborted = true }
  return [first.ok, second.ok, service.recoveryLinkAvailable(token), aborted]
 }), [true, false, false, true], 'reset token is single-use; aborted requests cannot authenticate')
 await contract.close()
 for (const width of [390, 1672]) {
  const page = await browser.newPage({ viewport: { width, height: width === 390 ? 844 : 941 } })
  await page.goto(origin + '/signin?auth-case=A19a')
  await page.getByRole('dialog', { name: 'ساخت حساب انجام نشد', exact: true }).waitFor()
  await page.getByRole('button', { name: 'تلاش دوباره', exact: true }).click()
  await page.waitForURL('**/account-created')
  await page.goto(origin + '/signin?auth-case=A19c')
  await page.getByRole('dialog', { name: 'درخواست بازیابی انجام نشد', exact: true }).waitFor()
  await page.getByRole('button', { name: 'بازگشت به مرحلهٔ قبل', exact: true }).click()
  await page.getByRole('heading', { name: 'ورود به حساب', exact: true }).waitFor()
  await page.goto(origin + '/signin?auth-case=A23a')
  const dialog = page.getByRole('dialog', { name: 'ایمیل‌تان را تأیید کنید', exact: true })
  await dialog.waitFor()
  await dialog.getByRole('button', { name: 'ارسال مجدد لینک', exact: true }).click()
  await page.getByText('درخواست ارسال مجدد ثبت شد', { exact: true }).waitFor()
  assert.equal(await dialog.getAttribute('inert'), null, 'resend must leave the verification dialog interactive after animation')
  await dialog.getByRole('button', { name: 'ویرایش ایمیل', exact: true }).click()
  await page.getByRole('heading', { name: 'ساخت حساب کاربری', exact: true }).waitFor()
  await page.goto(origin + '/__auth-lab')
  await page.getByRole('heading', { name: 'آزمایش حالت‌های برنامه', exact: true }).waitFor()
  assert.equal(await page.locator('iframe').count(), 2)
  for (const device of ['Mobile', 'Desk']) {
   const response = await page.request.get(origin + '/__auth-reference?id=A01&device=' + device + '&format=png')
   assert.equal(response.status(), 200)
  }
  assert.equal((await page.request.get(origin + '/__auth-reference?id=../../package&device=Desk&format=json')).status(), 400)
  await page.goto(origin + '/signin?auth-case=A18b')
  await page.getByRole('button', { name: 'در حال ورود…', exact: true }).waitFor()
  await page.evaluate(() => { document.querySelector('form').requestSubmit(); document.querySelector('form').requestSubmit() })
  assert.equal(await page.evaluate(() => window.__RAYA_AUTH_LAB__.calls.filter(call => call === 'signIn').length), 1, 'pending requests cannot be submitted twice')
  console.log('Auth retry, back, verification resend and lab passed at', width)
  await page.close()
 }
} finally { await browser.close(); await server.close() }
