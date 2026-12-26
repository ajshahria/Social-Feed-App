import { test, expect } from '@playwright/test'

const API = process.env.LIVE_API_URL ?? 'https://appifylabdemo.onrender.com'
const WEB = process.env.LIVE_WEB_URL

test.describe('live deployment smoke test (read-only)', () => {
  test('API is up and rejects unauthenticated requests', async ({ request }) => {
    const res = await request.get(`${API}/api/posts`, { timeout: 80_000 })
    expect(res.status()).toBe(401)
  })

  test('API sign-in answers with JSON for an unknown account', async ({ request }) => {
    const res = await request.post(`${API}/api/auth/sign-in`, {
      data: { email: 'nobody-smoke-test@example.invalid', password: 'not-a-real-password' },
      timeout: 80_000,
    })
    expect([401, 404]).toContain(res.status())
    expect(await res.json()).toHaveProperty('success', false)
  })

  test('unknown API route returns 404', async ({ request }) => {
    const res = await request.get(`${API}/api/this-route-does-not-exist`, { timeout: 80_000 })
    expect(res.status()).toBe(404)
  })

})

test.describe('live frontend smoke test (read-only)', () => {
  // Declared at group level so no browser starts when the URL isn't set
  test.skip(!WEB, 'Set LIVE_WEB_URL to the deployed frontend URL to run this check')

  test('frontend login page renders', async ({ page }) => {
    await page.goto(`${WEB}/login`, { timeout: 80_000 })
    await expect(page.locator('#email')).toBeVisible()
    await expect(page.locator('#password')).toBeVisible()
  })
})
