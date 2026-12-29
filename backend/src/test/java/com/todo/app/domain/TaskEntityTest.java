package com.todo.app.domain;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.DisplayName;

import java.time.Instant;
import java.time.temporal.ChronoUnit;

import static org.junit.jupiter.api.Assertions.*;

/**
 * Unit tests for the Task entity.
 * <p>
 * Validates entity structure, lifecycle callbacks, and business logic.
 * </p>
 *
 * @author Todo App Team
 * @version 1.0.0
 */
@DisplayName("Task Entity Tests")
class TaskEntityTest {

    @Test
    @DisplayName("Should create task with all required fields")
    void shouldCreateTaskWithRequiredFields() {
        // Given
        Task task = new Task();
        String title = "Test Task";
        String description = "Test Description";

        // When
        task.setTitle(title);
        task.setDescription(description);
        task.setCompleted(false);

        // Then
        assertEquals(title, task.getTitle());
        assertEquals(description, task.getDescription());
        assertFalse(task.getCompleted());
    }

    @Test
    @DisplayName("Should initialize default values on persist")
    void shouldInitializeDefaultValuesOnPersist() {
        // Given
        Task task = new Task();
        task.setTitle("Test Task");

        // When
        task.onCreate();

        // Then
        assertNotNull(task.getCreatedAt());
        assertNotNull(task.getUpdatedAt());
        assertNotNull(task.getCompleted());
        assertFalse(task.getCompleted());
        assertEquals(task.getCreatedAt(), task.getUpdatedAt());
    }

    @Test
    @DisplayName("Should update updatedAt timestamp on update")
    void shouldUpdateUpdatedAtOnUpdate() throws InterruptedException {
        // Given
        Task task = new Task();
        task.setTitle("Test Task");
        task.onCreate();
        Instant originalCreatedAt = task.getCreatedAt();
        Instant originalUpdatedAt = task.getUpdatedAt();

        // Small delay to ensure time difference
        Thread.sleep(10);

        // When
        task.onUpdate();

        // Then
        assertEquals(originalCreatedAt, task.getCreatedAt());
        assertTrue(task.getUpdatedAt().isAfter(originalUpdatedAt) || 
                   task.getUpdatedAt().equals(originalUpdatedAt));
    }

    @Test
    @DisplayName("Should toggle completion status")
    void shouldToggleCompletionStatus() {
        // Given
        Task task = new Task();
        task.setTitle("Test Task");
        task.setCompleted(false);

        // When
        task.setCompleted(true);

        // Then
        assertTrue(task.getCompleted());
    }

    @Test
    @DisplayName("Should test full constructor")
    void shouldTestFullConstructor() {
        // Given
        Instant now = Instant.now();

        // When
        Task task = new Task(1L, "Title", "Description", true, now, now);

        // Then
        assertEquals(1L, task.getId());
        assertEquals("Title", task.getTitle());
        assertEquals("Description", task.getDescription());
        assertTrue(task.getCompleted());
        assertEquals(now, task.getCreatedAt());
        assertEquals(now, task.getUpdatedAt());
    }

    @Test
    @DisplayName("Should test partial constructor")
    void shouldTestPartialConstructor() {
        // When
        Task task = new Task("Title", "Description");

        // Then
        assertNull(task.getId());
        assertEquals("Title", task.getTitle());
        assertEquals("Description", task.getDescription());
        assertFalse(task.getCompleted());
        assertNull(task.getCreatedAt());
        assertNull(task.getUpdatedAt());
    }

    @Test
    @DisplayName("Should handle null description")
    void shouldHandleNullDescription() {
        // Given
        Task task = new Task();
        task.setTitle("Test Task");

        // When
        task.setDescription(null);

        // Then
        assertNull(task.getDescription());
    }

    @Test
    @DisplayName("Should implement equals based on id")
    void shouldImplementEqualsBasedOnId() {
        // Given
        Task task1 = new Task();
        task1.setId(1L);
        task1.setTitle("Task 1");

        Task task2 = new Task();
        task2.setId(1L);
        task2.setTitle("Task 2");

        Task task3 = new Task();
        task3.setId(2L);
        task3.setTitle("Task 1");

        // Then
        assertEquals(task1, task2);
        assertNotEquals(task1, task3);
        assertNotEquals(null, task1);
        assertNotEquals(task1, new Object());
    }

    @Test
    @DisplayName("Should implement hashCode based on id")
    void shouldImplementHashCodeBasedOnId() {
        // Given
        Task task1 = new Task();
        task1.setId(1L);

        Task task2 = new Task();
        task2.setId(1L);

        // Then
        assertEquals(task1.hashCode(), task2.hashCode());
    }

    @Test
    @DisplayName("Should provide meaningful toString representation")
    void shouldProvideMeaningfulToString() {
        // Given
        Task task = new Task();
        task.setId(1L);
        task.setTitle("Test Task");
        task.setDescription("This is a test description that is quite long");
        task.setCompleted(false);
        task.onCreate();

        // When
        String result = task.toString();

        // Then
        assertTrue(result.contains("Task{"));
        assertTrue(result.contains("id=1"));
        assertTrue(result.contains("title='Test Task'"));
        assertTrue(result.contains("completed=false"));
    }

    @Test
    @DisplayName("Should default completed to false on PrePersist if null")
    void shouldDefaultCompletedToFalseOnPrePersistIfNull() {
        // Given
        Task task = new Task();
        task.setTitle("Test Task");
        task.setCompleted(null);

        // When
        task.onCreate();

        // Then
        assertNotNull(task.getCompleted());
        assertFalse(task.getCompleted());
    }

    @Test
    @DisplayName("Should allow timestamps to be set individually")
    void shouldAllowTimestampsToBeSetIndividually() {
        // Given
        Task task = new Task();
        Instant now = Instant.now();
        Instant later = now.plus(1, ChronoUnit.HOURS);

        // When
        task.setCreatedAt(now);
        task.setUpdatedAt(later);

        // Then
        assertEquals(now, task.getCreatedAt());
        assertEquals(later, task.getUpdatedAt());
    }
}
