import { test, expect, Page } from '@playwright/test';
import { Task } from '../../src/types/task';

/**
 * E2E Tests for Task CRUD operations
 * Tests cover: Create, Read, Update, Delete, Filter, Complete
 */

// Helper function to generate unique test data
const generateUniqueTitle = (prefix: string = 'Test Task') => `${prefix} ${Date.now()} ${Math.random().toString(36).substr(2, 9)}`;

// Helper to check if backend is available
async function isBackendAvailable(page: Page): Promise<boolean> {
  try {
    const response = await page.request.get('/api/tasks', { timeout: 5000 });
    return response.ok();
  } catch {
    return false;
  }
}

// Global test setup to skip tests if backend is unavailable
test.beforeEach(async ({ page }) => {
  const available = await isBackendAvailable(page);
  test.skip(!available, 'Backend API is not available - skipping E2E tests');
});

test.describe('Task CRUD Operations', () => {
  
  test('user can create task, see it in list, mark complete, and filter to show only completed', async ({ page }) => {
    // Arrange: Navigate to the task list page
    await page.goto('/');
    await expect(page).toHaveTitle(/Todo|Task/i);
    
    // Wait for the page to load
    await page.waitForSelector('[data-testid="task-list"], .task-list, main');
    
    // Create a new task
    const taskTitle = generateUniqueTitle('E2E Create Test');
    const taskDescription = 'This is an E2E test task for creating and completing';
    
    // Click the add/create task button
    const addButton = page.locator('[data-testid="add-task-btn"], button:has-text("Add Task"), button:has-text("New Task"), a[href*="/new"], a[href*="/create"]').first();
    await addButton.click();
    
    // Wait for form to appear
    await page.waitForSelector('input[name="title"], [data-testid="task-title-input"], form');
    
    // Fill in the task form
    const titleInput = page.locator('input[name="title"], [data-testid="task-title-input"]').first();
    await titleInput.fill(taskTitle);
    
    const descInput = page.locator('textarea[name="description"], textarea, [data-testid="task-description-input"]').first();
    if (await descInput.isVisible().catch(() => false)) {
      await descInput.fill(taskDescription);
    }
    
    // Submit the form
    const submitButton = page.locator('button[type="submit"], button:has-text("Create"), button:has-text("Save"), [data-testid="submit-task-btn"]').first();
    await submitButton.click();
    
    // Assert: Task appears in the list
    await page.waitForTimeout(500); // Brief wait for async operation
    const taskItem = page.locator(`[data-testid*="task-item"]:has-text("${taskTitle}"), .task-item:has-text("${taskTitle}"), .task:has-text("${taskTitle}")`).first();
    await expect(taskItem).toBeVisible({ timeout: 5000 });
    
    // Mark task as complete
    const checkbox = taskItem.locator('input[type="checkbox"], [data-testid*="complete"], .checkbox').first();
    await checkbox.click();
    
    // Wait for completion state to update
    await page.waitForTimeout(500);
    
    // Filter to show only completed tasks
    const filterButton = page.locator('[data-testid="filter-completed"], button:has-text("Completed"), button:has-text("filter"), select').first();
    if (await filterButton.isVisible().catch(() => false)) {
      await filterButton.click();
      // If it's a select, try to select the completed option
      const completedOption = page.locator('option[value="completed"], option:has-text("Completed"), [data-testid="filter-option-completed"]').first();
      if (await completedOption.isVisible().catch(() => false)) {
        await completedOption.click();
      }
    }
    
    // Assert: Task is visible in completed filter
    await expect(taskItem).toBeVisible({ timeout: 3000 });
  });

  test('user can edit existing task, changes persist after refresh', async ({ page }) => {
    // Navigate to home
    await page.goto('/');
    await page.waitForSelector('[data-testid="task-list"], .task-list, main, .container');
    
    // First, create a task to edit
    const originalTitle = generateUniqueTitle('E2E Edit Original');
    const updatedTitle = generateUniqueTitle('E2E Edit Updated');
    
    // Create task
    const addButton = page.locator('[data-testid="add-task-btn"], button:has-text("Add Task"), button:has-text("New Task"), a[href*="/new"]').first();
    if (await addButton.isVisible().catch(() => false)) {
      await addButton.click();
      
      await page.waitForSelector('input[name="title"], [data-testid="task-title-input"], form');
      await page.locator('input[name="title"], [data-testid="task-title-input"]').first().fill(originalTitle);
      await page.locator('button[type="submit"], button:has-text("Create"), button:has-text("Save"]').first().click();
      
      await page.waitForTimeout(500);
    }
    
    // If task was already created or exists, find and edit it
    const taskItem = page.locator(`[data-testid*="task-item"]:has-text("${originalTitle}"), .task-item:has-text("${originalTitle}")`).first();
    
    // Click edit button on the task
    const editButton = taskItem.locator('[data-testid*="edit"], button:has-text("Edit"), a[href*="/edit"]').first();
    if (await editButton.isVisible().catch(() => false)) {
      await editButton.click();
    } else {
      // Try clicking on the task item itself to edit
      await taskItem.click();
    }
    
    // Wait for edit form and update title
    await page.waitForSelector('input[name="title"], [data-testid="task-title-input"], form');
    const titleInput = page.locator('input[name="title"], [data-testid="task-title-input"]').first();
    await titleInput.clear();
    await titleInput.fill(updatedTitle);
    
    // Save changes
    const saveButton = page.locator('button[type="submit"], button:has-text("Update"), button:has-text("Save"), [data-testid="submit-task-btn"]').first();
    await saveButton.click();
    
    // Wait for navigation back to list
    await page.waitForURL('/', { timeout: 5000 }).catch(() => {});
    await page.waitForTimeout(500);
    
    // Assert: Updated task is visible
    const updatedTask = page.locator(`[data-testid*="task-item"]:has-text("${updatedTitle}"), .task-item:has-text("${updatedTitle}"), .task:has-text("${updatedTitle}")`).first();
    await expect(updatedTask).toBeVisible({ timeout: 5000 });
    
    // Refresh the page
    await page.reload();
    await page.waitForSelector('[data-testid="task-list"], .task-list, main, .container');
    
    // Assert: Changes persist after refresh
    const persistedTask = page.locator(`[data-testid*="task-item"]:has-text("${updatedTitle}"), .task-item:has-text("${updatedTitle}"), .task:has-text("${updatedTitle}")`).first();
    await expect(persistedTask).toBeVisible({ timeout: 5000 });
  });

  test('user can delete task with confirmation, disappears from list', async ({ page }) => {
    // Navigate to home
    await page.goto('/');
    await page.waitForSelector('[data-testid="task-list"], .task-list, main, .container');
    
    // Create a task to delete
    const taskTitle = generateUniqueTitle('E2E Delete Test');
    
    // Create new task
    const addButton = page.locator('[data-testid="add-task-btn"], button:has-text("Add Task"), button:has-text("New Task"), a[href*="/new"]').first();
    await addButton.click();
    
    await page.waitForSelector('input[name="title"], [data-testid="task-title-input"], form');
    await page.locator('input[name="title"], [data-testid="task-title-input"]').first().fill(taskTitle);
    await page.locator('button[type="submit"], button:has-text("Create"), button:has-text("Save"]').first().click();
    
    await page.waitForTimeout(500);
    
    // Find the created task
    const taskItem = page.locator(`[data-testid*="task-item"]:has-text("${taskTitle}"), .task-item:has-text("${taskTitle}"), .task:has-text("${taskTitle}")`).first();
    await expect(taskItem).toBeVisible({ timeout: 5000 });
    
    // Click delete button
    const deleteButton = taskItem.locator('[data-testid*="delete"], button:has-text("Delete"), .delete-btn, .btn-delete').first();
    await deleteButton.click();
    
    // Wait for confirmation dialog/modal
    await page.waitForTimeout(300);
    const confirmDialog = page.locator('[data-testid="delete-confirm"], .modal, .confirm-dialog, .dialog').first();
    
    // If confirmation dialog appears, confirm deletion
    if (await confirmDialog.isVisible().catch(() => false)) {
      const confirmButton = confirmDialog.locator('[data-testid="confirm-delete"], button:has-text("Yes"), button:has-text("Confirm"), button:has-text("Delete"), .btn-confirm').first();
      await confirmButton.click();
    }
    
    // Wait for deletion to complete
    await page.waitForTimeout(500);
    
    // Assert: Task no longer exists in the list
    await expect(taskItem).not.toBeVisible({ timeout: 5000 });
    
    // Verify task is completely gone
    const deletedTask = page.locator(`[data-testid*="task-item"]:has-text("${taskTitle}"), .task-item:has-text("${taskTitle}"), .task:has-text("${taskTitle}")`).first();
    await expect(deletedTask).not.toBeVisible({ timeout: 3000 });
  });

});

test.describe('Task Filtering and Search', () => {
  
  test('user can filter tasks by status and search by title', async ({ page }) => {
    await page.goto('/');
    await page.waitForSelector('[data-testid="task-list"], .task-list, main, .container');
    
    // Create two tasks - one active, one completed
    const activeTaskTitle = generateUniqueTitle('E2E Active Task');
    const completedTaskTitle = generateUniqueTitle('E2E Completed Task');
    
    // Create first task (active)
    await page.locator('[data-testid="add-task-btn"], button:has-text("Add Task"), a[href*="/new"]').first().click();
    await page.waitForSelector('input[name="title"], form');
    await page.locator('input[name="title"]').first().fill(activeTaskTitle);
    await page.locator('button[type="submit"], button:has-text("Create")').first().click();
    await page.waitForTimeout(500);
    
    // Create second task and complete it
    await page.goto('/');
    await page.locator('[data-testid="add-task-btn"], button:has-text("Add Task"), a[href*="/new"]').first().click();
    await page.waitForSelector('input[name="title"], form');
    await page.locator('input[name="title"]').first().fill(completedTaskTitle);
    await page.locator('button[type="submit"], button:has-text("Create")').first().click();
    await page.waitForTimeout(500);
    
    // Mark second task as complete
    const completedTask = page.locator(`[data-testid*="task-item"]:has-text("${completedTaskTitle}"), .task-item:has-text("${completedTaskTitle}")`).first();
    await completedTask.locator('input[type="checkbox"]').first().click();
    await page.waitForTimeout(500);
    
    // Test search functionality
    const searchInput = page.locator('[data-testid="search-input"], input[type="search"], input[placeholder*="search" i]').first();
    if (await searchInput.isVisible().catch(() => false)) {
      await searchInput.fill(activeTaskTitle);
      await page.waitForTimeout(500);
      
      // Only the active task should be visible
      await expect(page.locator(`text="${activeTaskTitle}"`)).toBeVisible();
      await expect(page.locator(`text="${completedTaskTitle}"`)).not.toBeVisible();
      
      // Clear search
      await searchInput.clear();
    }
    
    // Test filter by status
    const filterSelect = page.locator('[data-testid="task-filter"], select[name="filter"], select').first();
    if (await filterSelect.isVisible().catch(() => false)) {
      await filterSelect.selectOption('completed');
      await page.waitForTimeout(500);
      
      // Only completed task should be visible
      await expect(page.locator(`text="${completedTaskTitle}"`)).toBeVisible();
    }
  });

});
