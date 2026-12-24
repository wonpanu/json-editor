import { expect, test } from '@playwright/test'
import { openEditor } from './editorPage'

const COFFEE_URL = 'https://buymeacoffee.com/wonpanu'

test('should open the coffee page in a new tab', async ({ page, context }) => {
  // Arrange
  await context.route('https://buymeacoffee.com/**', (route) =>
    route.fulfill({ contentType: 'text/html', body: 'Stand-in for the outside page' }),
  )
  await openEditor(page)
  const coffeeLink = page.getByRole('link', { name: 'Buy me a coffee' })
  await expect(coffeeLink).toHaveAttribute('href', COFFEE_URL)
  await expect(coffeeLink).toHaveAttribute('target', '_blank')
  await expect(coffeeLink).toHaveAttribute('rel', 'noopener noreferrer')

  // Act
  const newTabPromise = context.waitForEvent('page')
  await coffeeLink.click()
  const newTab = await newTabPromise

  // Assert
  await expect(newTab).toHaveURL(COFFEE_URL)
  await expect(newTab.getByText('Stand-in for the outside page')).toBeVisible()
})

for (const width of [360, 390]) {
  test(`should keep the top bar on one row at ${width} px`, async ({ page }) => {
    // Arrange
    await page.setViewportSize({ width, height: 740 })
    await openEditor(page)
    const header = page.getByRole('banner')

    for (const compareLabel of ['Compare', 'Stop comparing']) {
      // Act
      const compareButton = header.getByRole('button', { name: compareLabel, exact: true })
      await expect(compareButton).toBeInViewport({ ratio: 1 })

      // Assert
      const titleBox = await header.getByRole('heading').boundingBox()
      const linkBox = await header.getByRole('link', { name: 'Buy me a coffee' }).boundingBox()
      expect(linkBox!.x).toBeGreaterThanOrEqual(titleBox!.x + titleBox!.width)
      expect(titleBox!.height).toBeLessThan(30)
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width)
      await compareButton.click()
    }
  })
}
