import { expect, test } from '@playwright/test'
import { getPanel, openEditor } from './editorPage'

test('should remember dark mode', async ({ page }) => {
  // Arrange
  await page.emulateMedia({ colorScheme: 'light' })
  await openEditor(page)

  // Act
  await page.getByRole('button', { name: 'Switch between light and dark mode' }).click()
  await page.reload()

  // Assert
  await expect(page.locator('html')).toHaveClass(/dark/)
})

test('should stack the panels on a phone without sideways scrolling', async ({ page }) => {
  // Arrange
  await page.setViewportSize({ width: 360, height: 740 })

  // Act
  await openEditor(page)

  // Assert
  const leftBox = await getPanel(page, 'Left').boundingBox()
  const rightBox = await getPanel(page, 'Right').boundingBox()
  expect(rightBox!.y).toBeGreaterThan(leftBox!.y + leftBox!.height)
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360)
})
