import assert from 'node:assert/strict'
import { chromium } from 'playwright'
import { createServer } from 'vite'
import { mkdtemp } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const server = await createServer({ server: { host: '127.0.0.1', port: 0 } })
await server.listen()
const baseURL = 'http://127.0.0.1:' + server.httpServer.address().port
const browser = await chromium.launch({ channel: 'msedge' })
try {
  const page = await browser.newPage({ baseURL, viewport: { width: 390, height: 844 } })
  const folder = await mkdtemp(join(tmpdir(), 'raya-intro-'))
  console.log(folder)
  await page.goto('/__auth-lab')
  await page.waitForSelector('.auth-lab-sidebar nav b', {state:'attached'})
  const ids = await page.locator('.auth-lab-sidebar nav b').allTextContents()
  assert.equal(ids.length, 45)
  for (const id of ids) {
    for (const format of ['png','svg']) {
      const response = await page.request.get('/__auth-reference?device=Mobile&id=' + id + '&format=' + format)
      assert.equal(response.status(), 200, id + format)
      await response.dispose()
    }
    await page.goto('/signin?auth-case=' + id)
    await page.waitForSelector('html[data-auth-lab-ready="' + id + '"]', { timeout: 5000, state: 'attached' })
    await page.evaluate(() => document.fonts.ready)
    await page.waitForTimeout(540)
    assert.ok(await page.locator('#root').innerText() || await page.locator('#root img').count(), id)
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 390, id)
    if (id === 'A13') assert.equal(await page.getByRole('dialog').count(), 1)
    if (id.startsWith('A17')) assert.ok((await page.locator('body').innerText()).includes('در دسترس نیستند'))
    await page.screenshot({path:join(folder,id+' code.png')})
  }
  for (const [width, height] of [[320,568],[430,932]]) {
    await page.setViewportSize({width,height})
    for (const id of ['03','07','09','12','A13','A17b','A19a']) {
      await page.goto('/signin?auth-case=' + id + '&empty=1')
      await page.waitForSelector('html[data-auth-lab-ready="' + id + '"]', {state:'attached'})
      await page.waitForTimeout(540)
      if (id === '07' || id === '09') assert.equal(await page.locator('[name=email]').inputValue(), '')
      if (id === 'A13') {
        await page.getByRole('button',{name:'درخواست لینک بازیابی'}).click()
        await page.waitForURL('**/password/recovery*', {timeout:3000})
      }
      if (id === 'A17b') assert.equal(await page.getByRole('button',{name:'ورود با گوگل'}).isDisabled(), true)
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth),width,id)
    }
  }
  console.log('45 mobile previews, 90 references and small/large phone checks passed')
} finally {
  await browser.close()
  await server.close()
}
