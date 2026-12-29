package com.todo.controller;

import com.todo.dto.TaskRequestDTO;
import com.todo.dto.TaskResponseDTO;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.client.TestRestTemplate;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.http.ProblemDetail;
import org.springframework.http.ResponseEntity;
import org.springframework.test.annotation.DirtiesContext;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;

/**
 * Integration tests for TaskController REST endpoints.
 * <p>
 * This test suite validates the API contract for all task management operations
 * using TestRestTemplate for HTTP communication and H2 in-memory database.
 * </p>
 *
 * @author Todo App Team
 * @version 1.0.0
 */
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
@ActiveProfiles("test")
@Transactional
@DisplayName("Task Controller Integration Tests")
@SuppressWarnings("null")
class TaskControllerIntegrationTest {

    @Autowired
    private TestRestTemplate restTemplate;

    private static final String BASE_URL = "/api/tasks";

    @BeforeEach
    void setUp() {
        // Database is cleaned automatically by @Transactional
    }

    // ============================================================================
    // POST /api/tasks - Create Task Tests
    // ============================================================================

    @Test
    @DisplayName("POST /api/tasks - Should create task with valid data and return 201")
    void shouldCreateTask_WithValidData_Returns201() {
        // Given
        TaskRequestDTO request = new TaskRequestDTO("New Task Title", "Task description", false);

        // When
        ResponseEntity<TaskResponseDTO> response = restTemplate.postForEntity(
                BASE_URL, request, TaskResponseDTO.class);

        // Then
        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.CREATED);
        assertThat(response.getBody()).isNotNull();
        assertThat(response.getBody().getId()).isNotNull();
        assertThat(response.getBody().getTitle()).isEqualTo("New Task Title");
        assertThat(response.getBody().getDescription()).isEqualTo("Task description");
        assertThat(response.getBody().getCompleted()).isFalse();
        assertThat(response.getBody().getCreatedAt()).isNotNull();
        assertThat(response.getBody().getUpdatedAt()).isNotNull();
    }

    @Test
    @DisplayName("POST /api/tasks - Should return 400 when title is blank")
    void shouldReturn400_WhenTitleIsBlank() {
        // Given
        TaskRequestDTO request = new TaskRequestDTO("", "Description", false);

        // When
        ResponseEntity<ProblemDetail> response = restTemplate.postForEntity(
                BASE_URL, request, ProblemDetail.class);

        // Then
        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.BAD_REQUEST);
        assertThat(response.getBody()).isNotNull();
        assertThat(response.getBody().getTitle()).isEqualTo("Invalid Request");
    }

    @Test
    @DisplayName("POST /api/tasks - Should return 400 when title exceeds 200 characters")
    void shouldReturn400_WhenTitleExceedsMaxLength() {
        // Given
        String longTitle = "A".repeat(201);
        TaskRequestDTO request = new TaskRequestDTO(longTitle, "Description", false);

        // When
        ResponseEntity<ProblemDetail> response = restTemplate.postForEntity(
                BASE_URL, request, ProblemDetail.class);

        // Then
        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.BAD_REQUEST);
        assertThat(response.getBody()).isNotNull();
    }

    @Test
    @DisplayName("POST /api/tasks - Should return 400 when title is null")
    void shouldReturn400_WhenTitleIsNull() {
        // Given
        TaskRequestDTO request = new TaskRequestDTO(null, "Description", false);

        // When
        ResponseEntity<ProblemDetail> response = restTemplate.postForEntity(
                BASE_URL, request, ProblemDetail.class);

        // Then
        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.BAD_REQUEST);
        assertThat(response.getBody()).isNotNull();
    }

    // ============================================================================
    // GET /api/tasks - List All Tasks Tests
    // ============================================================================

    @Test
    @DisplayName("GET /api/tasks - Should return empty list when no tasks exist")
    void shouldReturnEmptyList_WhenNoTasksExist() {
        // When
        ResponseEntity<List<TaskResponseDTO>> response = restTemplate.exchange(
                BASE_URL,
                HttpMethod.GET,
                null,
                new ParameterizedTypeReference<>() {});

        // Then
        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.OK);
        assertThat(response.getBody()).isNotNull();
        assertThat(response.getBody()).isEmpty();
    }

    @Test
    @DisplayName("GET /api/tasks - Should return all tasks with complete data")
    void shouldReturnAllTasks_WithCompleteData() {
        // Given - Create some tasks
        createTask("Task 1", "Desc 1", false);
        createTask("Task 2", "Desc 2", true);
        createTask("Task 3", "Desc 3", false);

        // When
        ResponseEntity<List<TaskResponseDTO>> response = restTemplate.exchange(
                BASE_URL,
                HttpMethod.GET,
                null,
                new ParameterizedTypeReference<>() {});

        // Then
        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.OK);
        assertThat(response.getBody()).hasSize(3);
        assertThat(response.getBody())
                .extracting(TaskResponseDTO::getTitle)
                .containsExactlyInAnyOrder("Task 1", "Task 2", "Task 3");
    }

    // ============================================================================
    // GET /api/tasks?completed={boolean} - Filter by Completion Tests
    // ============================================================================

    @Test
    @DisplayName("GET /api/tasks?completed=true - Should return only completed tasks")
    void shouldReturnOnlyCompletedTasks_WhenFilterIsTrue() {
        // Given
        createTask("Pending Task", "Desc", false);
        createTask("Completed Task 1", "Desc", true);
        createTask("Completed Task 2", "Desc", true);

        // When
        ResponseEntity<List<TaskResponseDTO>> response = restTemplate.exchange(
                BASE_URL + "?completed=true",
                HttpMethod.GET,
                null,
                new ParameterizedTypeReference<>() {});

        // Then
        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.OK);
        assertThat(response.getBody()).hasSize(2);
        assertThat(response.getBody())
                .allMatch(TaskResponseDTO::getCompleted);
    }

    @Test
    @DisplayName("GET /api/tasks?completed=false - Should return only pending tasks")
    void shouldReturnOnlyPendingTasks_WhenFilterIsFalse() {
        // Given
        createTask("Pending Task 1", "Desc", false);
        createTask("Pending Task 2", "Desc", false);
        createTask("Completed Task", "Desc", true);

        // When
        ResponseEntity<List<TaskResponseDTO>> response = restTemplate.exchange(
                BASE_URL + "?completed=false",
                HttpMethod.GET,
                null,
                new ParameterizedTypeReference<>() {});

        // Then
        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.OK);
        assertThat(response.getBody()).hasSize(2);
        assertThat(response.getBody())
                .allMatch(task -> !task.getCompleted());
    }

    // ============================================================================
    // GET /api/tasks?search={term} - Search by Title Tests
    // ============================================================================

    @Test
    @DisplayName("GET /api/tasks?search={term} - Should return tasks matching search term")
    void shouldReturnTasksMatchingSearchTerm() {
        // Given
        createTask("Buy groceries", "Desc", false);
        createTask("Learn Java", "Desc", false);
        createTask("Clean house", "Desc", false);

        // When
        ResponseEntity<List<TaskResponseDTO>> response = restTemplate.exchange(
                BASE_URL + "?search=java",
                HttpMethod.GET,
                null,
                new ParameterizedTypeReference<>() {});

        // Then
        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.OK);
        assertThat(response.getBody()).hasSize(1);
        assertThat(response.getBody().get(0).getTitle()).isEqualTo("Learn Java");
    }

    @Test
    @DisplayName("GET /api/tasks?search={term} - Should be case insensitive")
    void shouldBeCaseInsensitive_WhenSearching() {
        // Given
        createTask("Java Programming", "Desc", false);

        // When
        ResponseEntity<List<TaskResponseDTO>> response = restTemplate.exchange(
                BASE_URL + "?search=JAVA",
                HttpMethod.GET,
                null,
                new ParameterizedTypeReference<>() {});

        // Then
        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.OK);
        assertThat(response.getBody()).hasSize(1);
        assertThat(response.getBody().get(0).getTitle()).isEqualTo("Java Programming");
    }

    @Test
    @DisplayName("GET /api/tasks?search={term} - Should return empty list when no matches")
    void shouldReturnEmptyList_WhenNoSearchMatches() {
        // Given
        createTask("Task A", "Desc", false);

        // When
        ResponseEntity<List<TaskResponseDTO>> response = restTemplate.exchange(
                BASE_URL + "?search=xyznotfound",
                HttpMethod.GET,
                null,
                new ParameterizedTypeReference<>() {});

        // Then
        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.OK);
        assertThat(response.getBody()).isEmpty();
    }

    // ============================================================================
    // GET /api/tasks/{id} - Get Single Task Tests
    // ============================================================================

    @Test
    @DisplayName("GET /api/tasks/{id} - Should return task when found")
    void shouldReturnTask_WhenFound() {
        // Given
        TaskResponseDTO createdTask = createTask("Test Task", "Description", false);
        Long taskId = createdTask.getId();

        // When
        ResponseEntity<TaskResponseDTO> response = restTemplate.getForEntity(
                BASE_URL + "/" + taskId, TaskResponseDTO.class);

        // Then
        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.OK);
        assertThat(response.getBody()).isNotNull();
        assertThat(response.getBody().getId()).isEqualTo(taskId);
        assertThat(response.getBody().getTitle()).isEqualTo("Test Task");
        assertThat(response.getBody().getDescription()).isEqualTo("Description");
    }

    @Test
    @DisplayName("GET /api/tasks/{id} - Should return 404 when task not found")
    void shouldReturn404_WhenTaskNotFound() {
        // Given
        Long nonExistentId = 99999L;

        // When
        ResponseEntity<ProblemDetail> response = restTemplate.getForEntity(
                BASE_URL + "/" + nonExistentId, ProblemDetail.class);

        // Then
        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.NOT_FOUND);
        assertThat(response.getBody()).isNotNull();
        assertThat(response.getBody().getTitle()).isEqualTo("Task Not Found");
    }

    // ============================================================================
    // PUT /api/tasks/{id} - Update Task Tests
    // ============================================================================

    @Test
    @DisplayName("PUT /api/tasks/{id} - Should update task fully and return 200")
    void shouldUpdateTaskFully() {
        // Given
        TaskResponseDTO createdTask = createTask("Old Title", "Old Description", false);
        Long taskId = createdTask.getId();

        TaskRequestDTO updateRequest = new TaskRequestDTO("New Title", "New Description", true);

        // When
        HttpEntity<TaskRequestDTO> requestEntity = new HttpEntity<>(updateRequest);
        ResponseEntity<TaskResponseDTO> response = restTemplate.exchange(
                BASE_URL + "/" + taskId,
                HttpMethod.PUT,
                requestEntity,
                TaskResponseDTO.class);

        // Then
        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.OK);
        assertThat(response.getBody()).isNotNull();
        assertThat(response.getBody().getId()).isEqualTo(taskId);
        assertThat(response.getBody().getTitle()).isEqualTo("New Title");
        assertThat(response.getBody().getDescription()).isEqualTo("New Description");
        assertThat(response.getBody().getCompleted()).isTrue();
        assertThat(response.getBody().getUpdatedAt()).isAfter(createdTask.getUpdatedAt());
    }

    @Test
    @DisplayName("PUT /api/tasks/{id} - Should return 404 when updating non-existent task")
    void shouldReturn404_WhenUpdatingNonExistentTask() {
        // Given
        Long nonExistentId = 99999L;
        TaskRequestDTO updateRequest = new TaskRequestDTO("New Title", "Description", false);

        // When
        HttpEntity<TaskRequestDTO> requestEntity = new HttpEntity<>(updateRequest);
        ResponseEntity<ProblemDetail> response = restTemplate.exchange(
                BASE_URL + "/" + nonExistentId,
                HttpMethod.PUT,
                requestEntity,
                ProblemDetail.class);

        // Then
        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.NOT_FOUND);
        assertThat(response.getBody()).isNotNull();
    }

    @Test
    @DisplayName("PUT /api/tasks/{id} - Should return 400 when update data is invalid")
    void shouldReturn400_WhenUpdateDataInvalid() {
        // Given
        TaskResponseDTO createdTask = createTask("Title", "Description", false);
        Long taskId = createdTask.getId();

        TaskRequestDTO invalidRequest = new TaskRequestDTO("", "Description", false);

        // When
        HttpEntity<TaskRequestDTO> requestEntity = new HttpEntity<>(invalidRequest);
        ResponseEntity<ProblemDetail> response = restTemplate.exchange(
                BASE_URL + "/" + taskId,
                HttpMethod.PUT,
                requestEntity,
                ProblemDetail.class);

        // Then
        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.BAD_REQUEST);
        assertThat(response.getBody()).isNotNull();
    }

    // ============================================================================
    // PATCH /api/tasks/{id}/complete - Toggle Completion Tests
    // ============================================================================

    @Test
    @DisplayName("PATCH /api/tasks/{id}/complete - Should toggle false to true")
    void shouldToggleFalseToTrue() {
        // Given
        TaskResponseDTO createdTask = createTask("Task", "Desc", false);
        Long taskId = createdTask.getId();
        assertThat(createdTask.getCompleted()).isFalse();

        // When
        ResponseEntity<TaskResponseDTO> response = restTemplate.exchange(
                BASE_URL + "/" + taskId + "/complete",
                HttpMethod.PATCH,
                null,
                TaskResponseDTO.class);

        // Then
        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.OK);
        assertThat(response.getBody()).isNotNull();
        assertThat(response.getBody().getCompleted()).isTrue();
    }

    @Test
    @DisplayName("PATCH /api/tasks/{id}/complete - Should toggle true to false")
    void shouldToggleTrueToFalse() {
        // Given
        TaskResponseDTO createdTask = createTask("Task", "Desc", true);
        Long taskId = createdTask.getId();
        assertThat(createdTask.getCompleted()).isTrue();

        // When
        ResponseEntity<TaskResponseDTO> response = restTemplate.exchange(
                BASE_URL + "/" + taskId + "/complete",
                HttpMethod.PATCH,
                null,
                TaskResponseDTO.class);

        // Then
        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.OK);
        assertThat(response.getBody()).isNotNull();
        assertThat(response.getBody().getCompleted()).isFalse();
    }

    @Test
    @DisplayName("PATCH /api/tasks/{id}/complete - Should return 404 when task not found")
    void shouldReturn404_WhenTogglingNonExistentTask() {
        // Given
        Long nonExistentId = 99999L;

        // When
        ResponseEntity<ProblemDetail> response = restTemplate.exchange(
                BASE_URL + "/" + nonExistentId + "/complete",
                HttpMethod.PATCH,
                null,
                ProblemDetail.class);

        // Then
        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.NOT_FOUND);
        assertThat(response.getBody()).isNotNull();
    }

    // ============================================================================
    // DELETE /api/tasks/{id} - Delete Task Tests
    // ============================================================================

    @Test
    @DisplayName("DELETE /api/tasks/{id} - Should delete task and return 204")
    void shouldDeleteTask_Returns204() {
        // Given
        TaskResponseDTO createdTask = createTask("Task to Delete", "Desc", false);
        Long taskId = createdTask.getId();

        // When
        ResponseEntity<Void> response = restTemplate.exchange(
                BASE_URL + "/" + taskId,
                HttpMethod.DELETE,
                null,
                Void.class);

        // Then
        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.NO_CONTENT);

        // Verify task is actually deleted
        ResponseEntity<ProblemDetail> getResponse = restTemplate.getForEntity(
                BASE_URL + "/" + taskId, ProblemDetail.class);
        assertThat(getResponse.getStatusCode()).isEqualTo(HttpStatus.NOT_FOUND);
    }

    @Test
    @DisplayName("DELETE /api/tasks/{id} - Should return 404 when deleting non-existent task")
    void shouldReturn404_WhenDeletingNonExistentTask() {
        // Given
        Long nonExistentId = 99999L;

        // When
        ResponseEntity<ProblemDetail> response = restTemplate.exchange(
                BASE_URL + "/" + nonExistentId,
                HttpMethod.DELETE,
                null,
                ProblemDetail.class);

        // Then
        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.NOT_FOUND);
        assertThat(response.getBody()).isNotNull();
    }

    // ============================================================================
    // Combined Filter Tests
    // ============================================================================

    @Test
    @DisplayName("GET /api/tasks - Combined filters with search completion should work")
    void shouldSupportCombinedFilters() {
        // Given
        createTask("Java Task", "Learn Java", false);
        createTask("Java Complete", "Done", true);
        createTask("Python Task", "Learn Python", false);

        // When - Search for "java" and filter by completed=false
        ResponseEntity<List<TaskResponseDTO>> response = restTemplate.exchange(
                BASE_URL + "?search=java&completed=false",
                HttpMethod.GET,
                null,
                new ParameterizedTypeReference<>() {});

        // Then - Only "Java Task" matches
        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.OK);
        assertThat(response.getBody()).hasSize(1);
        assertThat(response.getBody().get(0).getTitle()).isEqualTo("Java Task");
    }

    // ============================================================================
    // Helper Methods
    // ============================================================================

    private TaskResponseDTO createTask(String title, String description, boolean completed) {
        TaskRequestDTO request = new TaskRequestDTO(title, description, completed);
        ResponseEntity<TaskResponseDTO> response = restTemplate.postForEntity(
                BASE_URL, request, TaskResponseDTO.class);
        return response.getBody();
    }
}
