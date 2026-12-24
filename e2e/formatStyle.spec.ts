import { expect, test } from '@playwright/test'
import {
  chooseFormatStyle,
  clickAction,
  expectText,
  getPanel,
  openEditor,
  switchView,
  typeJson,
} from './editorPage'

const MINIFIED = '{"tags":["new","online"],"id":12345678901234567890}'
const EXPANDED = '{\n  "tags": [\n    "new",\n    "online"\n  ],\n  "id": 12345678901234567890\n}'
const COMPACT = '{\n  "tags": ["new", "online"],\n  "id": 12345678901234567890\n}'
const COMPACT_SORTED = '{\n  "id": 12345678901234567890,\n  "tags": ["new", "online"]\n}'

test.beforeEach(async ({ page }) => {
  await openEditor(page)
})

test('should format at once in the chosen style and use it for both panels', async ({ page }) => {
  // Arrange
  await typeJson(page, 'Left', MINIFIED)
  await typeJson(page, 'Right', MINIFIED)
  await clickAction(page, 'Left', 'Format')
  await expectText(page, 'Left', EXPANDED)

  // Act
  await chooseFormatStyle(page, 'Left', 'Compact')
  await clickAction(page, 'Right', 'Sort keys')

  // Assert
  await expectText(page, 'Left', COMPACT)
  await expectText(page, 'Right', COMPACT_SORTED)
})

test('should remember the style after a reload', async ({ page }) => {
  // Arrange
  await chooseFormatStyle(page, 'Left', 'Compact')
  await page.reload()
  await typeJson(page, 'Left', MINIFIED)

  // Act
  await clickAction(page, 'Left', 'Format')

  // Assert
  await expectText(page, 'Left', COMPACT)
})

test('should choose a style with the keyboard on a phone', async ({ page }) => {
  // Arrange
  await page.setViewportSize({ width: 360, height: 740 })
  await typeJson(page, 'Left', MINIFIED)
  await getPanel(page, 'Left').getByRole('button', { name: 'Format', exact: true }).focus()

  // Act
  await page.keyboard.press('Tab')
  await page.keyboard.press('Enter')
  await expect(page.getByRole('menuitemradio', { name: 'Expanded' })).toBeFocused()
  await page.keyboard.press('ArrowDown')
  await expect(page.getByRole('menuitemradio', { name: 'Compact' })).toBeFocused()
  await page.keyboard.press('Enter')

  // Assert
  await expectText(page, 'Left', COMPACT)
  await expect(getPanel(page, 'Left').getByRole('button', { name: 'Format style' })).toBeFocused()
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360)
})

test('should keep the chosen style when keys are sorted in the tree view', async ({ page }) => {
  // Arrange
  await typeJson(page, 'Left', MINIFIED)
  await switchView(page, 'Left', 'Tree')
  await chooseFormatStyle(page, 'Left', 'Compact')

  // Act
  await clickAction(page, 'Left', 'Sort keys')
  await switchView(page, 'Left', 'Text')

  // Assert
  await expectText(page, 'Left', COMPACT_SORTED)
})
