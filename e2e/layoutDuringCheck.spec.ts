import { expect, test } from '@playwright/test'
import {
  clickAction,
  expectSelectedLayout,
  expectText,
  getPanel,
  getTextView,
  openEditor,
  typeJson,
} from './editorPage'
import { countRewrites, holdWorker, installWorkerGate, releaseWorker } from './heldWorker'

const MINIFIED = '{"tags":["new"]}'
const EXPANDED = '{\n  "tags": [\n    "new"\n  ]\n}'
const COMPACT = '{\n  "tags": ["new"]\n}'

test.beforeEach(async ({ page }) => {
  await installWorkerGate(page)
  await openEditor(page)
})

test('should apply a layout clicked during a check once the check passes', async ({ page }) => {
  // Arrange
  await holdWorker(page, 'find_error')
  await getTextView(page, 'Left').fill(MINIFIED)

  // Act
  await clickAction(page, 'Left', 'Compact')
  await expect(getPanel(page, 'Left')).toContainText('Checking')
  await expectText(page, 'Left', MINIFIED)
  await releaseWorker(page)

  // Assert
  await expectText(page, 'Left', COMPACT)
  await expectSelectedLayout(page, 'Left', 'Compact')
})

test('should apply only the last layout clicked during a check', async ({ page }) => {
  // Arrange
  await holdWorker(page, 'find_error')
  await getTextView(page, 'Left').fill(MINIFIED)

  // Act
  await clickAction(page, 'Left', 'Compact')
  await clickAction(page, 'Left', 'Expanded')
  await releaseWorker(page)

  // Assert
  await expectText(page, 'Left', EXPANDED)
  expect(await countRewrites(page)).toBe(1)
})

test('should not apply a layout when the check finds an error', async ({ page }) => {
  // Arrange
  await holdWorker(page, 'find_error')
  await getTextView(page, 'Left').fill('{"a":1 "b":2}')

  // Act
  await clickAction(page, 'Left', 'Compact')
  await releaseWorker(page)

  // Assert
  await expect(getPanel(page, 'Left')).toContainText('Line 1, column 8')
  expect(await countRewrites(page)).toBe(0)
  await expectText(page, 'Left', '{"a":1 "b":2}')
})

test('should forget a layout clicked during a check when the text is edited', async ({ page }) => {
  // Arrange
  await holdWorker(page, 'find_error')
  await getTextView(page, 'Left').fill(MINIFIED)
  await clickAction(page, 'Left', 'Compact')

  // Act
  await getTextView(page, 'Left').fill('{"tags":["old"]}')
  await releaseWorker(page)

  // Assert
  await expect(getPanel(page, 'Left')).toContainText('Valid JSON')
  expect(await countRewrites(page)).toBe(0)
  await expectText(page, 'Left', '{"tags":["old"]}')
})

test('should apply a layout clicked while another one is running', async ({ page }) => {
  // Arrange
  await typeJson(page, 'Left', MINIFIED)
  await holdWorker(page, 'rewrite')
  await clickAction(page, 'Left', 'Compact')

  // Act
  await clickAction(page, 'Left', 'Expanded')
  await releaseWorker(page)

  // Assert
  await expectText(page, 'Left', EXPANDED)
  await expectSelectedLayout(page, 'Left', 'Expanded')
})
