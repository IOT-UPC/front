
import { test, expect } from '@playwright/test';
test('login works', async ({ page }) => {
  await page.goto('/login');
  await page.fill('input[type=\
