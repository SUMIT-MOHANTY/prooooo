package com.todo.app.repository;

import com.todo.app.domain.Task;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;
import org.springframework.test.context.ActiveProfiles;

import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;

/**
 * Integration tests for TaskRepository.
 * <p>
 * Validates repository CRUD operations and custom query methods
 * using an in-memory database.
 * </p>
 *
 * @author Todo App Team
 * @version 1.0.0
 */
@DataJpaTest
@ActiveProfiles("test")
@DisplayName("Task Repository Tests")
class TaskRepositoryTest {

    @Autowired
    private TaskRepository taskRepository;

    @BeforeEach
    void setUp() {
        taskRepository.deleteAll();
    }

    @Test
    @DisplayName("Should save and retrieve a task")
    void shouldSaveAndRetrieveTask() {
        // Given
        Task task = new Task("Test Task", "Test Description");

        // When
        Task savedTask = taskRepository.save(task);
        Optional<Task> foundTask = taskRepository.findById(savedTask.getId());

        // Then
        assertTrue(foundTask.isPresent());
        assertEquals("Test Task", foundTask.get().getTitle());
        assertEquals("Test Description", foundTask.get().getDescription());
        assertFalse(foundTask.get().getCompleted());
    }

    @Test
    @DisplayName("Should find all tasks")
    void shouldFindAllTasks() {
        // Given
        Task task1 = new Task("Task 1", "Description 1");
        Task task2 = new Task("Task 2", "Description 2");
        taskRepository.save(task1);
        taskRepository.save(task2);

        // When
        List<Task> tasks = taskRepository.findAll();

        // Then
        assertEquals(2, tasks.size());
    }

    @Test
    @DisplayName("Should delete a task")
    void shouldDeleteTask() {
        // Given
        Task task = new Task("Task to Delete", "Description");
        Task savedTask = taskRepository.save(task);
        Long taskId = savedTask.getId();

        // When
        taskRepository.deleteById(taskId);
        Optional<Task> foundTask = taskRepository.findById(taskId);

        // Then
        assertFalse(foundTask.isPresent());
    }

    @Test
    @DisplayName("Should update an existing task")
    void shouldUpdateExistingTask() {
        // Given
        Task task = new Task("Original Title", "Original Description");
        Task savedTask = taskRepository.save(task);

        // When
        savedTask.setTitle("Updated Title");
        savedTask.setDescription("Updated Description");
        savedTask.setCompleted(true);
        Task updatedTask = taskRepository.save(savedTask);

        // Then
        assertEquals("Updated Title", updatedTask.getTitle());
        assertEquals("Updated Description", updatedTask.getDescription());
        assertTrue(updatedTask.getCompleted());
    }

    @Test
    @DisplayName("Should find tasks by completion status - completed")
    void shouldFindTasksByCompletedStatus() {
        // Given
        Task completedTask = new Task("Completed Task", "Description");
        completedTask.setCompleted(true);
        Task pendingTask = new Task("Pending Task", "Description");
        pendingTask.setCompleted(false);
        taskRepository.save(completedTask);
        taskRepository.save(pendingTask);

        // When
        List<Task> completedTasks = taskRepository.findByCompleted(true);
        List<Task> pendingTasks = taskRepository.findByCompleted(false);

        // Then
        assertEquals(1, completedTasks.size());
        assertEquals("Completed Task", completedTasks.get(0).getTitle());
        assertEquals(1, pendingTasks.size());
        assertEquals("Pending Task", pendingTasks.get(0).getTitle());
    }

    @Test
    @DisplayName("Should find tasks by title containing - case insensitive")
    void shouldFindTasksByTitleContainingIgnoreCase() {
        // Given
        Task task1 = new Task("Buy Milk", "Go to store");
        Task task2 = new Task("buy groceries", "Shopping list");
        Task task3 = new Task("Walk dog", "Morning routine");
        taskRepository.save(task1);
        taskRepository.save(task2);
        taskRepository.save(task3);

        // When - search for "buy"
        List<Task> foundTasks = taskRepository.findByTitleContainingIgnoreCase("buy");

        // Then
        assertEquals(2, foundTasks.size());
        assertTrue(foundTasks.stream().anyMatch(t -> t.getTitle().equals("Buy Milk")));
        assertTrue(foundTasks.stream().anyMatch(t -> t.getTitle().equals("buy groceries")));
    }

    @Test
    @DisplayName("Should return empty list when no tasks match completion status")
    void shouldReturnEmptyListWhenNoTasksMatchCompletionStatus() {
        // Given - no tasks in database

        // When
        List<Task> completedTasks = taskRepository.findByCompleted(true);

        // Then
        assertTrue(completedTasks.isEmpty());
    }

    @Test
    @DisplayName("Should return empty list when no tasks match title search")
    void shouldReturnEmptyListWhenNoTasksMatchTitleSearch() {
        // Given
        Task task = new Task("Test Task", "Description");
        taskRepository.save(task);

        // When
        List<Task> foundTasks = taskRepository.findByTitleContainingIgnoreCase("nonexistent");

        // Then
        assertTrue(foundTasks.isEmpty());
    }

    @Test
    @DisplayName("Should handle partial title matching")
    void shouldHandlePartialTitleMatching() {
        // Given
        Task task1 = new Task("Complete Java Project", "Work task");
        Task task2 = new Task("JavaScript Tutorial", "Learning");
        Task task3 = new Task("Buy Java Coffee", "Errand");
        taskRepository.save(task1);
        taskRepository.save(task2);
        taskRepository.save(task3);

        // When - search for "Java"
        List<Task> foundTasks = taskRepository.findByTitleContainingIgnoreCase("Java");

        // Then - all three should be found
        assertEquals(3, foundTasks.size());
    }

    @Test
    @DisplayName("Should set timestamps on save")
    void shouldSetTimestampsOnSave() {
        // Given
        Task task = new Task("Test Task", "Description");

        // When
        Task savedTask = taskRepository.save(task);

        // Then
        assertNotNull(savedTask.getCreatedAt());
        assertNotNull(savedTask.getUpdatedAt());
    }

}
