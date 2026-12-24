import { expect, type Page } from '@playwright/test'

export type PanelName = 'Left' | 'Right'

export function getPanel(page: Page, name: PanelName) {
  return page.getByRole('region', { name: `${name} panel` })
}

export function getTextView(page: Page, name: PanelName) {
  return getPanel(page, name).getByRole('textbox', { name: `${name} JSON text` })
}

export async function openEditor(page: Page) {
  await page.goto('/')
  await expect(getTextView(page, 'Left')).toBeVisible()
  await expect(getTextView(page, 'Right')).toBeVisible()
}

export async function typeJson(page: Page, name: PanelName, text: string) {
  await getTextView(page, name).fill(text)
  await expect(getPanel(page, name)).toContainText(/Valid JSON|Line \d+/)
}

export async function clickAction(page: Page, name: PanelName, action: string) {
  await getPanel(page, name).getByRole('button', { name: action, exact: true }).click()
}

export async function switchView(page: Page, name: PanelName, view: 'Text' | 'Tree') {
  await getPanel(page, name).getByRole('radio', { name: view }).click()
}

export async function expectText(page: Page, name: PanelName, text: string) {
  await expect
    .poll(async () =>
      (await getTextView(page, name).locator('.cm-line').allInnerTexts()).join('\n'),
    )
    .toBe(text)
}

export async function expectSelectedLayout(page: Page, name: PanelName, layout: string | null) {
  const selected = getPanel(page, name)
    .getByRole('group', { name: 'Layout' })
    .getByRole('button', { pressed: true })
  await expect(selected).toHaveText(layout === null ? [] : [layout])
}
