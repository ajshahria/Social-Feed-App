import { test, expect } from '@playwright/test'

test('register → feed → post → profile → search', async ({ page }) => {
  const unique = Date.now()
  const email = `e2e${unique}@test.local`
  const postText = `Playwright post ${unique}`

  // 1. Register: sign-up now returns a token, so we land on the feed (task 1)
  await page.goto('/register')
  await page.fill('#firstName', 'E2E')
  await page.fill('#lastName', 'Tester')
  await page.fill('#email', email)
  await page.fill('#password', 'password123')
  await page.fill('#repeatPassword', 'password123')
  const feedLoaded = page.waitForResponse('**/api/user/get-posts')
  await page.getByRole('button', { name: 'Register now' }).click()
  await expect(page).toHaveURL('http://localhost:5173/')
  await feedLoaded

  // Every link in the desktop bar and profile menu leads to a real page
  await page.getByRole('button', { name: /E2E/ }).first().click()
  const viewProfile = page.getByRole('link', { name: /View Profile/ })
  await expect(viewProfile).toBeVisible()
  const hrefs = await page.locator('nav a').evaluateAll((links) => links.map((a) => a.getAttribute('href')!))
  expect(hrefs.filter((href) => href !== '/' && !href.startsWith('/profile/'))).toEqual([])

  // Visit the still-empty profile first: it must show the new post later without a reload
  await viewProfile.click()
  await expect(page.getByTestId('profile-name')).toHaveText('E2E Tester')
  await page.getByRole('link', { name: 'Home' }).click()
  await expect(page).toHaveURL('http://localhost:5173/')

  // 2. Create a text post
  await page.getByPlaceholder('Leave a comment here').first().fill(postText)
  const created = page.waitForResponse((r) => r.url().endsWith('/api/posts') && r.request().method() === 'POST')
  await page.locator('button._feed_inner_text_area_btn_link:visible').first().click()
  await created
  await expect(page.getByText(postText)).toBeVisible()
  // A new user has nothing unread, so the desktop bar shows no badges
  await expect(page.locator('nav span.bg-blue-500')).toHaveCount(0)

  // 3. Open my profile from the navbar dropdown (task 2)
  await page.getByRole('button', { name: /E2E/ }).first().click()
  await viewProfile.click()
  await expect(page).toHaveURL(/\/profile\//)
  await expect(page.getByTestId('profile-name')).toHaveText('E2E Tester')
  await expect(page.getByTestId('profile-post').first()).toContainText(postText)
  // Tailwind sizes must win over the global img rule in common.css
  await expect(page.getByRole('img', { name: 'E2E Tester' }).first()).toHaveCSS('width', '160px')

  // 4. Search finds the post (task 5)
  await page.getByRole('searchbox', { name: 'Search' }).fill(`Playwright post ${unique}`)
  await expect(page.getByTestId('search-results')).toContainText(postText)
  await expect(page.getByTestId('search-results').locator('img').first()).toHaveCSS('width', '32px')
})
