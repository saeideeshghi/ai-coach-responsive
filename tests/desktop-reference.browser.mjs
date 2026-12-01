import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { chromium } from 'playwright'
import { preview } from 'vite'

const output = process.env.RAYA_CAPTURE_DIR || join(tmpdir(), 'raya-desktop-reference')
const cases = [
  ['room', '/coach/session/demo', 'unpaid'],
  ['courses', '/courses', 'paid'],
  ['lesson', '/courses/business-management/lessons/performance-standards', 'paid'],
  ['tracking', '/followup', 'paid'],
  ['action', '/actions/compare-roles', 'paid'],
  ['feedback', '/actions/compare-roles/feedback', 'revision'],
  ['calendar', '/sessions/calendar', 'paid'],
  ['session', '/sessions/sh-18-am', 'paid'],
  ['notifications', '/notifications', 'paid'],
  ['account', '/account', 'paid'],
  ['edit-account', '/account/edit', 'paid'],
  ['report', '/reports/final', 'complete'],
  ['report-details', '/reports/final/details', 'complete'],
  ['system', '/program/systems/leadership', 'paid'],
  ['receipt', '/orders/reference/receipt', 'paid'],
  ['home-active', '/home', 'paid'],
  ['history-completed', '/history', 'learning-complete'],
  ['room-chat', '/coach/session/demo', 'coach-chat'],
  ['room-settings', '/coach/session/demo', 'coach-settings'],
  ['session-start', '/home/start-session', 'unpaid'],
  ['correction', '/coach/session/demo/summary/correction', 'paid'],
  ['correction-saved', '/coach/session/demo/summary/saved', 'correction-saved'],
  ['payment-unknown', '/orders/reference', 'unknown'],
  ['payment-incomplete', '/orders/reference', 'incomplete'],
  ['payment-success', '/orders/reference', 'paid'],
  ['payment-preparing', '/orders/reference/preparing', 'preparing'],
  ['action-submitted', '/actions/compare-roles/submitted', 'review'],
  ['action-review', '/actions/compare-roles/review', 'review'],
  ['action-approved', '/actions/compare-roles/review', 'approved'],
  ['action-revision', '/actions/compare-roles/review', 'revision'],
  ['action-chat', '/actions/compare-roles/chat', 'paid'],
  ['next-action-chat', '/actions/performance-indicators/chat', 'approved'],
  ['systems-overview', '/followup/systems', 'paid'],
  ['systems-completed', '/followup', 'complete'],
  ['systems-one-complete', '/followup/systems', 'one-system'],
  ['home-completed', '/home', 'complete'],
  ['home-review', '/home', 'review'],
  ['home-revision', '/home', 'revision'],
  ['home-next-action', '/home', 'approved'],
  ['courses-preview', '/courses', 'unpaid'],
  ['lesson-preview', '/courses/business-management/lessons/performance-standards', 'unpaid'],
  ['lesson-resume', '/courses/business-management/lessons/performance-standards', 'lesson-progress'],
  ['courses-completed', '/courses', 'learning-complete'],
  ['signup', '/signup', 'unpaid'],
  ['signin', '/signin', 'unpaid'],
  ['account-created', '/account-created', 'unpaid'],
  ['recovery-sent', '/password/sent', 'unpaid'],
  ['password-changed', '/password/changed', 'unpaid'],
  ['summary', '/coach/session/demo/summary', 'unpaid'],
  ['package', '/program/package', 'unpaid'],
]
const server = await preview({ preview: { host: '127.0.0.1', port: 0 } })
const browser = await chromium.launch({ channel: 'msedge' })
const origin = `http://127.0.0.1:${server.httpServer.address().port}`
try {
  await mkdir(output, { recursive: true })
  const page = await browser.newPage({ viewport: { width: 1672, height: 941 }, reducedMotion: 'reduce' })
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  await page.goto(origin + '/welcome')
  for (const [name, route, state] of cases) {
    await page.evaluate(state => {
      sessionStorage.clear()
      if (state !== 'unpaid') sessionStorage.setItem('raya-demo-package-order', JSON.stringify({ id: 'reference', status: 'paid', outcome: 'paid', readyAt: Date.now() - 1 }))
      if (['revision', 'review', 'approved'].includes(state)) sessionStorage.setItem('raya-demo-action:compare-roles:review', JSON.stringify({ status: state, revised: false, dueAt: Date.now() + 100_000 }))
      if (state === 'complete') sessionStorage.setItem('raya-program-scenario', 'complete')
      if (state === 'one-system') sessionStorage.setItem('raya-program-scenario', 'one-system')
      if (['incomplete', 'unknown'].includes(state)) sessionStorage.setItem('raya-demo-package-order', JSON.stringify({ id: 'reference', status: state, outcome: state }))
      if (state === 'preparing') sessionStorage.setItem('raya-demo-package-order', JSON.stringify({ id: 'reference', status: 'paid', outcome: 'paid' }))
      if (state === 'correction-saved') sessionStorage.setItem('raya-demo-summary-correction:demo', 'اولویت من روشن‌کردن مسئولیت‌های تیم فروش است.')
      if (state === 'lesson-progress') sessionStorage.setItem('raya-lesson:business-management:performance-standards', JSON.stringify({ seconds: 5, completed: false }))
      if (state === 'learning-complete') {
        for (const id of ['performance-standards', 'organizational-structure', 'role-agreements', 'growth-meetings', 'working-relationships', 'company-meeting', 'systemize-operations', 'operations-guide', 'document-processes']) {
          sessionStorage.setItem('raya-lesson:business-management:' + id, JSON.stringify({ seconds: 30, completed: true, completedAt: Date.now() }))
        }
      }
    }, state)
    await page.goto(origin + route)
    await page.locator('[data-variant] > *').first().waitFor()
    if (state === 'coach-chat') await page.getByRole('button', { name: 'صفحه چت', exact: true }).click()
    if (state === 'coach-settings') await page.getByRole('button', { name: 'تنظیمات صدا', exact: true }).click()
    if (name === 'action-chat' || name === 'next-action-chat') {
      await page.getByRole('textbox', { name: 'پیام', exact: true }).fill(name === 'action-chat' ? 'الگوی مقایسه نقش‌ها را بفرست.' : 'یک نمونه از شاخص‌های عملکرد را بفرست.')
      await page.getByRole('button', { name: 'ارسال پیام', exact: true }).click()
      if (name === 'action-chat') await page.getByRole('link', { name: /الگوی مقایسه نقش‌ها/ }).waitFor()
      else await page.getByText('برای هر شاخص واحد سنجش، هدف و دورهٔ بازبینی بنویس.', { exact: false }).waitFor()
    }
    await page.evaluate(() => document.fonts.ready)
    await page.waitForTimeout(250)
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 1672, name + ': no horizontal document overflow')
    assert.ok(await page.evaluate(() => document.documentElement.scrollHeight <= 942), name + ': outer document stays fixed')
    if (name === 'lesson') {
      const media = await page.locator('video').boundingBox()
      const syllabus = await page.getByRole('heading', { name: 'سرفصل‌های دوره', exact: true }).boundingBox()
      assert.ok(syllabus.x + syllabus.width < media.x, 'desktop syllabus is beside the player')
    }
    await page.screenshot({ path: join(output, name + '.png') })
    if (name === 'history-completed') {
      await page.getByRole('button', { name: 'بازپخش درس', exact: true }).click()
      await page.waitForURL('**/lessons/performance-standards')
      await page.goto(origin + route)
      const lessons = page.locator('details')
      await lessons.nth(1).locator('summary').click()
      assert.ok(await lessons.nth(1).evaluate(element => element.open), 'completed lesson expands')
      await page.getByRole('button', { name: 'تقویم جلسات', exact: true }).click()
      await page.waitForURL('**/sessions/calendar')
    }
    assert.deepEqual(errors, [], name + ': no browser exceptions')
  }
  console.log('Captured', cases.length, 'desktop reference states:', output)
} finally { await browser.close(); await server.close() }
