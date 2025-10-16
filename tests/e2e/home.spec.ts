import { test, expect } from '@playwright/test';

test.describe('Homepage', () => {
  test('should load French homepage', async ({ page }) => {
    // Navigate to French homepage
    await page.goto('/fr');

    // Wait for page to be loaded
    await page.waitForLoadState('networkidle');

    // Check that we're on the right page
    expect(page.url()).toContain('/fr');
  });

  test('should display navbar', async ({ page }) => {
    await page.goto('/fr');

    // Check for navbar elements
    const navbar = page.locator('nav');
    await expect(navbar).toBeVisible();

    // Check for logo/brand
    const logo = page.getByText(/MaroDeals/i);
    await expect(logo).toBeVisible();

    // Check for "Poster un deal" button
    const submitButton = page.getByRole('link', { name: /poster un deal/i });
    await expect(submitButton).toBeVisible();
  });

  test('should display either deals or empty state', async ({ page }) => {
    await page.goto('/fr');
    await page.waitForLoadState('networkidle');

    // Check for either deal cards OR empty state
    const hasDealCards = await page.locator('[data-testid="deal-card"]').count() > 0;
    const hasEmptyState = await page.locator('[data-testid="empty-state"]').count() > 0;
    const hasSkeletons = await page.locator('[data-testid="skeleton-card"]').count() > 0;

    // At least one should be present
    expect(hasDealCards || hasEmptyState || hasSkeletons).toBeTruthy();
  });

  test('should have accessible navigation', async ({ page }) => {
    await page.goto('/fr');

    // Test keyboard navigation
    await page.keyboard.press('Tab');
    
    // Check that focus is visible (skip to content link)
    const focusedElement = page.locator(':focus');
    await expect(focusedElement).toBeVisible();
  });

  test('should be responsive', async ({ page }) => {
    await page.goto('/fr');

    // Test desktop viewport
    await page.setViewportSize({ width: 1920, height: 1080 });
    await expect(page.locator('nav')).toBeVisible();

    // Test mobile viewport
    await page.setViewportSize({ width: 375, height: 667 });
    await expect(page.locator('nav')).toBeVisible();
  });

  test('should handle Arabic locale (RTL)', async ({ page }) => {
    await page.goto('/ar');
    await page.waitForLoadState('networkidle');

    // Check that page has RTL direction
    const html = page.locator('html');
    const dir = await html.getAttribute('dir');
    
    // Should be either 'rtl' on html or on a wrapper div
    const hasRTL = dir === 'rtl' || 
                   await page.locator('[dir="rtl"]').count() > 0;
    
    expect(hasRTL).toBeTruthy();
  });
});

test.describe('Navigation', () => {
  test('should navigate to search page', async ({ page }) => {
    await page.goto('/fr');

    // Click on search (if available)
    const searchLink = page.getByRole('link', { name: /recherche/i }).first();
    
    if (await searchLink.isVisible()) {
      await searchLink.click();
      await page.waitForURL('**/search**');
      expect(page.url()).toContain('search');
    }
  });

  test('should navigate to submit page', async ({ page }) => {
    await page.goto('/fr');

    // Click on "Poster un deal"
    const submitLink = page.getByRole('link', { name: /poster un deal/i }).first();
    await submitLink.click();

    // Should redirect to submit or sign-in (if not authenticated)
    await page.waitForURL(/\/(submit|auth\/sign-in)/);
    
    const url = page.url();
    expect(url).toMatch(/\/(submit|auth\/sign-in)/);
  });
});

test.describe('Accessibility', () => {
  test('should have proper heading hierarchy', async ({ page }) => {
    await page.goto('/fr');

    // Check for h1
    const h1 = page.locator('h1').first();
    await expect(h1).toBeVisible();
  });

  test('should have skip to content link', async ({ page }) => {
    await page.goto('/fr');

    // Focus on skip link
    await page.keyboard.press('Tab');
    
    const skipLink = page.getByText(/aller au contenu/i);
    
    // Should be visible when focused
    if (await skipLink.count() > 0) {
      await expect(skipLink).toBeVisible();
    }
  });

  test('should have proper ARIA labels', async ({ page }) => {
    await page.goto('/fr');

    // Check buttons have labels
    const buttons = page.locator('button');
    const count = await buttons.count();

    for (let i = 0; i < Math.min(count, 5); i++) {
      const button = buttons.nth(i);
      const ariaLabel = await button.getAttribute('aria-label');
      const text = await button.textContent();
      
      // Button should have either aria-label or text content
      expect(ariaLabel || text?.trim()).toBeTruthy();
    }
  });
});

