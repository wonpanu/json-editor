import { expect, test } from '@playwright/test'
import {
  clickAction,
  expectText,
  getPanel,
  getTextView,
  openEditor,
  switchView,
  typeJson,
} from './editorPage'

test.beforeEach(async ({ page }) => {
  await openEditor(page)
})

test('should expand, minify and sort keys without changing a large number', async ({ page }) => {
  // Arrange
  await typeJson(page, 'Left', '{"b":12345678901234567890,"a":1.0}')

  // Act and Assert
  await clickAction(page, 'Left', 'Expanded')
  await expectText(page, 'Left', '{\n  "b": 12345678901234567890,\n  "a": 1.0\n}')
  await clickAction(page, 'Left', 'Sort keys')
  await expectText(page, 'Left', '{\n  "a": 1.0,\n  "b": 12345678901234567890\n}')
  await clickAction(page, 'Left', 'Minify')
  await expectText(page, 'Left', '{"a":1.0,"b":12345678901234567890}')
})

test('should undo and redo a layout', async ({ page }) => {
  // Arrange
  await typeJson(page, 'Left', '[1,2]')
  await clickAction(page, 'Left', 'Expanded')
  await expectText(page, 'Left', '[\n  1,\n  2\n]')

  // Act and Assert
  await clickAction(page, 'Left', 'Undo')
  await expectText(page, 'Left', '[1,2]')
  await clickAction(page, 'Left', 'Redo')
  await expectText(page, 'Left', '[\n  1,\n  2\n]')
})

test('should show the line and column of an error and jump there', async ({ page }) => {
  // Arrange
  await typeJson(page, 'Left', '{\n  "a": 1\n  "b": 2\n}')
  const errorButton = getPanel(page, 'Left').getByRole('button', { name: 'Line 3, column 3' })
  await expect(errorButton).toBeVisible()
  await expect(
    getPanel(page, 'Left').getByRole('button', { name: 'Expanded', exact: true }),
  ).toBeDisabled()

  // Act
  await errorButton.click()
  await page.keyboard.type(',')

  // Assert
  await expect(getPanel(page, 'Left')).toContainText('Valid JSON')
})

test('should keep an edit made in the tree view', async ({ page }) => {
  // Arrange
  await typeJson(page, 'Left', '{"id":12345678901234567890,"city":"Oslo"}')
  await switchView(page, 'Left', 'Tree')

  // Act
  await getPanel(page, 'Left').getByText('Oslo').dblclick()
  await page.keyboard.press('ControlOrMeta+a')
  await page.keyboard.type('Bergen')
  await page.keyboard.press('Enter')
  await switchView(page, 'Left', 'Text')

  // Assert
  await expectText(page, 'Left', '{\n  "id": 12345678901234567890,\n  "city": "Bergen"\n}')
})

test('should open the search in both views', async ({ page }) => {
  // Arrange
  await typeJson(page, 'Left', '{"city":"Oslo"}')

  // Act and Assert
  await clickAction(page, 'Left', 'Search')
  await expect(getPanel(page, 'Left').getByPlaceholder('Find')).toBeFocused()
  await switchView(page, 'Left', 'Tree')
  await clickAction(page, 'Left', 'Search')
  await page.keyboard.type('Oslo')
  await expect(getPanel(page, 'Left')).toContainText('1/1')
})

test('should let the keyboard leave the text view', async ({ page }) => {
  // Arrange
  await typeJson(page, 'Left', '[]')

  // Act
  await page.keyboard.press('Escape')
  await page.keyboard.press('Tab')

  // Assert
  await expect(getTextView(page, 'Left')).not.toBeFocused()
})
