import { test, expect } from '@playwright/test'

const API = 'http://localhost:9000/api'

test.use({ viewport: { width: 375, height: 812 } })

test('phone navigation: search, notifications, home and menu', async ({ page, request }) => {
  const unique = Date.now()
  const postText = `Phone post ${unique}`

  await page.goto('/register')
  await page.fill('#firstName', 'Phone')
  await page.fill('#lastName', 'Tester')
  await page.fill('#email', `phone${unique}@test.local`)
  await page.fill('#password', 'password123')
  await page.fill('#repeatPassword', 'password123')
  const feedLoaded = page.waitForResponse('**/api/user/get-posts')
  await page.getByRole('button', { name: 'Register now' }).click()
  await expect(page).toHaveURL('http://localhost:5173/')
  await feedLoaded
  await page.getByPlaceholder('Leave a comment here').first().fill(postText)
  const created = page.waitForResponse((r) => r.url() === `${API}/posts` && r.request().method() === 'POST')
  await page.locator('button._feed_inner_text_area_btn_link:visible').first().click()
  const postId = (await (await created).json()).post.id
  await expect(page.getByText(postText)).toBeVisible()

  // Another user likes the post, which creates a notification
  const signUp = await request.post(`${API}/auth/sign-up`, {
    data: { firstName: 'Other', lastName: 'User', email: `other${unique}@test.local`, password: 'password123' },
  })
  const headers = { authorization: `Bearer ${(await signUp.json()).data.token}` }
  expect((await request.post(`${API}/posts/${postId}/like`, { headers })).ok()).toBe(true)
  await page.reload()

  // Search
  await page.getByRole('button', { name: 'Open search' }).click()
  await page.getByRole('searchbox', { name: 'Search' }).fill(postText)
  await page.getByTestId('search-results').filter({ visible: true }).getByText(postText).click()
  await expect(page).toHaveURL(/\/profile\//)

  // Home
  await page.getByRole('link', { name: 'Home' }).click()
  await expect(page).toHaveURL('http://localhost:5173/')
  await expect(page.getByText(postText)).toBeVisible()

  // Notifications
  await page.getByRole('button', { name: 'Notifications' }).click()
  await expect(page.getByText('Other User liked your post.').filter({ visible: true })).toBeVisible()

  // Menu
  await page.getByRole('button', { name: 'Menu' }).click()
  await expect(page.getByText('Other User liked your post.').filter({ visible: true })).toHaveCount(0)
  await page.getByRole('button', { name: 'Log out' }).click()
  await expect(page).toHaveURL(/\/login/)
})
