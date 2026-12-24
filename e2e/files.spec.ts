import { readFile } from 'node:fs/promises'
import { expect, test } from '@playwright/test'
import { clickAction, expectText, getPanel, getTextView, openEditor, typeJson } from './editorPage'

test.beforeEach(async ({ page }) => {
  await openEditor(page)
})

test('should open a file and save the edited text under the same name', async ({ page }) => {
  // Arrange
  await getPanel(page, 'Left')
    .getByLabel('File for the left panel')
    .setInputFiles({
      name: 'order.json',
      mimeType: 'application/json',
      buffer: Buffer.from('\uFEFF{"id": 1,\r\n"open": true}'),
    })
  await expect(getPanel(page, 'Left').getByRole('heading')).toHaveText('order.json')
  await expect(getPanel(page, 'Left')).toContainText('Valid JSON')
  await clickAction(page, 'Left', 'Minify')
  await expectText(page, 'Left', '{"id":1,"open":true}')

  // Act
  const downloadPromise = page.waitForEvent('download')
  await clickAction(page, 'Left', 'Save to a file')
  const download = await downloadPromise

  // Assert
  expect(download.suggestedFilename()).toBe('order.json')
  expect(await readFile(await download.path(), 'utf8')).toBe('{"id":1,"open":true}')
})

test('should copy to the clipboard and to the other panel', async ({ page, context }) => {
  // Arrange
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  await typeJson(page, 'Right', '{"n":1}')

  // Act
  await clickAction(page, 'Right', 'Copy to the clipboard')
  await clickAction(page, 'Right', 'Copy to the left panel')

  // Assert
  await expectText(page, 'Left', '{"n":1}')
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe('{"n":1}')
})

test('should keep the text after a reload until it is cleared', async ({ page }) => {
  // Arrange
  await typeJson(page, 'Left', '{"kept":true}')
  await page.reload()
  await expectText(page, 'Left', '{"kept":true}')

  // Act
  await page.getByRole('button', { name: 'Clear both panels and saved copies' }).click()
  await expect(getPanel(page, 'Left')).toContainText('Paste JSON here')

  // Assert
  expect(await page.evaluate(() => window.localStorage.getItem('json-editor:left'))).toBeNull()
  await page.reload()
  await expect(getTextView(page, 'Left')).toBeVisible()
  await expect(getTextView(page, 'Left')).toHaveText('')
})

test('should send no request to another host', async ({ page }) => {
  // Arrange
  const requestedHosts = new Set<string>()
  page.on('request', (request) => requestedHosts.add(new URL(request.url()).host))

  // Act
  await page.reload()
  await typeJson(page, 'Left', '{"secret":"value"}')
  await clickAction(page, 'Left', 'Expanded')

  // Assert
  requestedHosts.delete('')
  expect([...requestedHosts]).toEqual([new URL(page.url()).host])
})
