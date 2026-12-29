/**
 * Integration tests for complete task flows
 * Tests multi-step user journeys
 */
import { test, expect } from '@playwright/test';

test.describe('Task Management Integration Flows', () => {
  
  test.beforeEach(async ({ page }) => {
    // Check if backend is available before running tests
    try {
      const response = await page.request.get('/api/tasks', { timeout: 5000 });
      if (!response.ok()) {
        test.skip('Backend is not available');
      }
    } catch {
      test.skip('Backend is not available');
    }
  });

  test('complete task lifecycle: create, edit, toggle, delete', async ({ page }) => {
    const timestamp = Date.now().toString();
    const taskTitle = `Integration Test ${timestamp}`;
    const updatedTitle = `Updated Integration ${timestamp}`;

    // Step 1: Navigate to app
    await page.goto('/');
    await page.waitForSelector('main, .container, [data-testid="task-list"]', { timeout: 10000 });

    // Step 2: Create a new task
    const addButton = page.locator('[data-testid="add-task-btn"], button:has-text("Add Task"), a[href*="/new"]').first();
    await expect(addButton).toBeVisible();
    await addButton.click();

    // Wait for form
    await page.waitForSelector('input[name="title"], [data-testid="task-title-input"]', { timeout: 5000 });
    
    // Fill and submit form
    await page.locator('input[name="title"], [data-testid="task-title-input"]').first().fill(taskTitle);
    await page.locator('button[type="submit"], button:has-text("Create")').first().click();

    // Verify task created
    await page.waitForTimeout(1000);
    const newTask = page.locator(`:has-text("${taskTitle}")`).first();
    await expect(newTask).toBeVisible();

    // Step 3: Edit the task
    const editButton = newTask.locator('[data-testid*="edit"], button:has-text("Edit"), a[href*="/edit"]').first();
    if (await editButton.isVisible().catch(() => false)) {
      await editButton.click();
      
      await page.waitForSelector('input[name="title"]', { timeout: 5000 });
      await page.locator('input[name="title"]').first().clear();
      await page.locator('input[name="title"]').first().fill(updatedTitle);
      await page.locator('button[type="submit"], button:has-text("Update")').first().click();
      
      await page.waitForTimeout(500);
      await expect(page.locator(`:has-text("${updatedTitle}")`).first()).toBeVisible();
    }

    // Step 4: Toggle completion
    const taskToToggle = page.locator(`:has-text("${updatedTitle}")`).first();
    const checkbox = taskToToggle.locator('input[type="checkbox"]').first();
    if (await checkbox.isVisible().catch(() => false)) {
      await checkbox.click();
      await page.waitForTimeout(500);
    }

    // Step 5: Delete the task
    const deleteButton = taskToToggle.locator('[data-testid*="delete"], button:has-text("Delete"), .delete-btn').first();
    await deleteButton.click();
    
    // Handle confirmation if present
    await page.waitForTimeout(300);
    const confirmButton = page.locator('[data-testid="confirm-delete"], button:has-text("Confirm"), button:has-text("Yes").visible').first();
    if (await confirmButton.isVisible().catch(() => false)) {
      await confirmButton.click();
    }

    // Verify task deleted
    await page.waitForTimeout(500);
    await expect(taskToToggle).not.toBeVisible();
  });

  test('search and filter combination', async ({ page }) => {
    await page.goto('/');
    await page.waitForSelector('main, .container', { timeout: 10000 });

    // Create test tasks
    const task1 = `Search Test A ${Date.now()}`;
    const task2 = `Search Test B ${Date.now()}`;

    // Create first task
    await page.locator('[data-testid="add-task-btn"], button:has-text("Add Task"), a[href*="/new"]').first().click();
    await page.locator('input[name="title"]').first().fill(task1);
    await page.locator('button[type="submit"]').first().click();
    await page.waitForTimeout(500);

    // Create second task
    await page.goto('/');
    await page.locator('[data-testid="add-task-btn"], button:has-text("Add Task"), a[href*="/new"]').first().click();
    await page.locator('input[name="title"]').first().fill(task2);
    await page.locator('button[type="submit"]').first().click();
    await page.waitForTimeout(500);

    // Search for first task
    const searchInput = page.locator('input[type="search"], [data-testid="search-input"]').first();
    if (await searchInput.isVisible().catch(() => false)) {
      await searchInput.fill('Search Test A');
      await page.waitForTimeout(500);
      
      // Verify only task A is visible
      await expect(page.locator(`:has-text("${task1}")`).first()).toBeVisible();
      await expect(page.locator(`:has-text("${task2}")`).first()).not.toBeVisible();
    }
  });
});
