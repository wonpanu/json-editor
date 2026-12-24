import { expect, test } from '@playwright/test'
import { getPanel, openEditor, switchView, typeJson } from './editorPage'

test.beforeEach(async ({ page }) => {
  await openEditor(page)
  await typeJson(page, 'Left', '{"id":1,"city":"Oslo","old":true}')
})

test('should report no differences when only the key order differs', async ({ page }) => {
  // Arrange
  await typeJson(page, 'Right', '{"old":true,"city":"Oslo","id":1.0}')

  // Act
  await page.getByRole('button', { name: 'Compare' }).click()

  // Assert
  await expect(page.getByRole('region', { name: 'Comparison' })).toContainText('No differences')
})

test('should highlight differences in both views and jump between them', async ({ page }) => {
  // Arrange
  const comparison = page.getByRole('region', { name: 'Comparison' })
  await typeJson(page, 'Right', '{"id":1,"city":"Bergen","new":[1]}')

  // Act and Assert
  await page.getByRole('button', { name: 'Compare' }).click()
  await expect(comparison).toContainText('1 added')
  await expect(comparison).toContainText('1 removed')
  await expect(comparison).toContainText('1 changed')
  await expect(getPanel(page, 'Left').locator('.diff-text.diff-removed')).toHaveText('"old":true')

  await switchView(page, 'Right', 'Tree')
  await expect(getPanel(page, 'Right').locator('.diff-node.diff-added')).toContainText('new')

  await page.keyboard.press('F7')
  await expect(comparison).toContainText('1 of 3: city changed')
  await page.keyboard.press('F7')
  await expect(comparison).toContainText('2 of 3: old removed')
  await page.keyboard.press('Shift+F7')
  await expect(getPanel(page, 'Right').locator('.diff-active')).toContainText('Bergen')
})

test('should ask for valid JSON when a panel has an error', async ({ page }) => {
  // Arrange
  await typeJson(page, 'Right', '{"id":')

  // Act
  await page.getByRole('button', { name: 'Compare' }).click()

  // Assert
  await expect(page.getByRole('region', { name: 'Comparison' })).toContainText(
    'Put valid JSON in both panels',
  )
})
