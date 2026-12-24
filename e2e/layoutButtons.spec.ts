import { expect, test } from '@playwright/test'
import {
  clickAction,
  expectSelectedLayout,
  expectText,
  getPanel,
  getTextView,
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

test('should apply each layout with one click and show it as selected', async ({ page }) => {
  // Arrange
  await typeJson(page, 'Left', MINIFIED)
  await expectSelectedLayout(page, 'Left', null)

  // Act and Assert
  await clickAction(page, 'Left', 'Expanded')
  await expectText(page, 'Left', EXPANDED)
  await expectSelectedLayout(page, 'Left', 'Expanded')
  await clickAction(page, 'Left', 'Compact')
  await expectText(page, 'Left', COMPACT)
  await expectSelectedLayout(page, 'Left', 'Compact')
  await clickAction(page, 'Left', 'Minify')
  await expectText(page, 'Left', MINIFIED)
  await expectSelectedLayout(page, 'Left', 'Minify')
  await expectSelectedLayout(page, 'Right', null)
})

test('should drop the selection on an edit and apply the same layout again', async ({ page }) => {
  // Arrange
  await typeJson(page, 'Left', '[1]')
  await clickAction(page, 'Left', 'Minify')
  await expectSelectedLayout(page, 'Left', 'Minify')

  // Act
  await getTextView(page, 'Left').press('ControlOrMeta+End')
  await page.keyboard.press('Enter')
  await expectSelectedLayout(page, 'Left', null)
  await clickAction(page, 'Left', 'Minify')

  // Assert
  await expectText(page, 'Left', '[1]')
  await expectSelectedLayout(page, 'Left', 'Minify')
})

test('should sort keys in the last spacing style after a reload', async ({ page }) => {
  // Arrange
  await typeJson(page, 'Left', MINIFIED)
  await clickAction(page, 'Left', 'Compact')
  await expectText(page, 'Left', COMPACT)
  await clickAction(page, 'Left', 'Minify')
  await expectText(page, 'Left', MINIFIED)
  await page.reload()
  await typeJson(page, 'Right', MINIFIED)

  // Act
  await clickAction(page, 'Right', 'Sort keys')

  // Assert
  await expectText(page, 'Right', COMPACT_SORTED)
  await expectSelectedLayout(page, 'Right', 'Compact')
})

test('should apply a layout with the keyboard and keep the focus', async ({ page }) => {
  // Arrange
  await typeJson(page, 'Left', MINIFIED)
  const layoutGroup = getPanel(page, 'Left').getByRole('group', { name: 'Layout' })
  await layoutGroup.getByRole('button', { name: 'Expanded' }).focus()

  // Act
  await page.keyboard.press('Tab')
  await page.keyboard.press('Enter')

  // Assert
  await expectText(page, 'Left', COMPACT)
  await expect(layoutGroup.getByRole('button', { name: 'Compact' })).toBeFocused()
})

test('should disable the layouts for an empty panel and in the tree view', async ({ page }) => {
  // Arrange
  const compactButton = getPanel(page, 'Left').getByRole('button', { name: 'Compact' })
  await expect(compactButton).toBeDisabled()
  await typeJson(page, 'Left', MINIFIED)
  await expect(compactButton).toBeEnabled()

  // Act
  await switchView(page, 'Left', 'Tree')

  // Assert
  await expect(compactButton).toBeDisabled()
})

test('should keep the words visible on a phone without sideways scrolling', async ({ page }) => {
  // Arrange
  const layoutGroup = getPanel(page, 'Left').getByRole('group', { name: 'Layout' })

  // Act and Assert
  for (const width of [360, 390]) {
    await page.setViewportSize({ width, height: 740 })
    for (const name of ['Expanded', 'Compact', 'Minify']) {
      const button = layoutGroup.getByRole('button', { name })
      await expect(button).toHaveText(name)
      await expect(button).toBeInViewport({ ratio: 1 })
      expect((await button.boundingBox())!.height).toBeGreaterThanOrEqual(40)
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width)
  }
})
