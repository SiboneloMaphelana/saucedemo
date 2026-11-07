import { test, expect } from '@playwright/test';

test('VERIFY SUCCESSFUL LOGIN', async ({ page }) => {
  await page.goto('');
  

  await expect(page).toHaveTitle(/Playwright/);
});

