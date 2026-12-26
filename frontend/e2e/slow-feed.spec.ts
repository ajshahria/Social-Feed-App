import { test, expect } from '@playwright/test'

test('a post made while the feed is still loading shows up', async ({ page }) => {
  const unique = Date.now()
  const postText = `Slow feed post ${unique}`

  // Hold back the first feed response until the post has been saved
  let releaseFeed = () => {}
  const postSaved = new Promise<void>((resolve) => { releaseFeed = resolve })
  let firstLoad = true
  await page.route('**/api/user/get-posts', async (route) => {
    const response = await route.fetch()
    if (firstLoad) {
      firstLoad = false
      await postSaved
    }
    await route.fulfill({ response })
  })

  await page.goto('/register')
  await page.fill('#firstName', 'Slow')
  await page.fill('#lastName', 'Feed')
  await page.fill('#email', `slow${unique}@test.local`)
  await page.fill('#password', 'password123')
  await page.fill('#repeatPassword', 'password123')
  const pageReady = page.waitForResponse('**/api/notifications')
  await page.getByRole('button', { name: 'Register now' }).click()
  await pageReady

  const composer = page.getByPlaceholder('Leave a comment here').first()
  await composer.fill(postText)
  await page.locator('button._feed_inner_text_area_btn_link:visible').first().click()
  await expect(composer).toHaveValue('') // cleared once the post is saved
  releaseFeed()

  await expect(page.getByText(postText)).toBeVisible()
})
