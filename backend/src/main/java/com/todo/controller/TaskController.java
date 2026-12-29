package com.todo.controller;

import com.todo.dto.TaskRequestDTO;
import com.todo.dto.TaskResponseDTO;
import com.todo.service.TaskService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ProblemDetail;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

/**
 * REST API Controller for Task management.
 * <p>
 * Provides full CRUD operations for tasks with proper HTTP status codes,
 * request/response validation, and OpenAPI documentation.
 * </p>
 *
 * @author Todo App Team
 * @version 1.0.0
 */
@RestController
@RequestMapping("/api/tasks")
@Tag(name = "Tasks", description = "Task management API endpoints")
public class TaskController {

    private final TaskService taskService;

    /**
     * Constructs a new TaskController with the given task service.
     *
     * @param taskService the task service for business operations
     */
    @Autowired
    public TaskController(TaskService taskService) {
        this.taskService = taskService;
    }

    /**
     * Creates a new task.
     *
     * @param requestDTO the task creation request
     * @return the created task with 201 Created status
     */
    @PostMapping
    @Operation(summary = "Create a new task", description = "Creates a new task with the provided title and description")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "201", description = "Task created successfully",
                    content = @Content(schema = @Schema(implementation = TaskResponseDTO.class))),
            @ApiResponse(responseCode = "400", description = "Invalid request data",
                    content = @Content(schema = @Schema(implementation = ProblemDetail.class)))
    })
    public ResponseEntity<TaskResponseDTO> createTask(
            @Valid @RequestBody TaskRequestDTO requestDTO) {
        TaskResponseDTO createdTask = taskService.createTask(requestDTO);
        return ResponseEntity.status(HttpStatus.CREATED).body(createdTask);
    }

    /**
     * Retrieves all tasks with optional filtering.
     *
     * @param completed optional filter for completion status
     * @param search    optional search term for title
     * @return list of tasks matching the criteria
     */
    @GetMapping
    @Operation(summary = "Get all tasks", description = "Retrieves all tasks with optional filtering by completion status or title search")
    @ApiResponse(responseCode = "200", description = "Tasks retrieved successfully",
            content = @Content(schema = @Schema(implementation = TaskResponseDTO.class)))
    public ResponseEntity<List<TaskResponseDTO>> getAllTasks(
            @Parameter(description = "Filter by completion status (true/false)")
            @RequestParam(required = false) Boolean completed,
            @Parameter(description = "Search term for task title")
            @RequestParam(required = false) String search) {
        List<TaskResponseDTO> tasks;

        if (search != null && !search.isBlank()) {
            tasks = taskService.searchTasksByTitle(search);
        } else if (completed != null) {
            tasks = taskService.getTasksByCompletionStatus(completed);
        } else {
            tasks = taskService.getAllTasks();
        }

        return ResponseEntity.ok(tasks);
    }

    /**
     * Retrieves a specific task by its ID.
     *
     * @param id the task ID
     * @return the task if found, or 404 if not found
     */
    @GetMapping("/{id}")
    @Operation(summary = "Get task by ID", description = "Retrieves a specific task by its unique identifier")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Task found",
                    content = @Content(schema = @Schema(implementation = TaskResponseDTO.class))),
            @ApiResponse(responseCode = "404", description = "Task not found",
                    content = @Content(schema = @Schema(implementation = ProblemDetail.class)))
    })
    public ResponseEntity<TaskResponseDTO> getTaskById(
            @Parameter(description = "Task ID", required = true)
            @PathVariable Long id) {
        TaskResponseDTO task = taskService.getTaskById(id);
        return ResponseEntity.ok(task);
    }

    /**
     * Updates an existing task.
     *
     * @param id         the task ID
     * @param requestDTO the update request
     * @return the updated task
     */
    @PutMapping("/{id}")
    @Operation(summary = "Update task", description = "Updates an existing task with the provided data")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Task updated successfully",
                    content = @Content(schema = @Schema(implementation = TaskResponseDTO.class))),
            @ApiResponse(responseCode = "400", description = "Invalid request data",
                    content = @Content(schema = @Schema(implementation = ProblemDetail.class))),
            @ApiResponse(responseCode = "404", description = "Task not found",
                    content = @Content(schema = @Schema(implementation = ProblemDetail.class)))
    })
    public ResponseEntity<TaskResponseDTO> updateTask(
            @Parameter(description = "Task ID", required = true)
            @PathVariable Long id,
            @Valid @RequestBody TaskRequestDTO requestDTO) {
        TaskResponseDTO updatedTask = taskService.updateTask(id, requestDTO);
        return ResponseEntity.ok(updatedTask);
    }

    /**
     * Deletes a task.
     *
     * @param id the task ID
     * @return 204 No Content on success
     */
    @DeleteMapping("/{id}")
    @Operation(summary = "Delete task", description = "Deletes a task permanently")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "204", description = "Task deleted successfully"),
            @ApiResponse(responseCode = "404", description = "Task not found",
                    content = @Content(schema = @Schema(implementation = ProblemDetail.class)))
    })
    public ResponseEntity<Void> deleteTask(
            @Parameter(description = "Task ID", required = true)
            @PathVariable Long id) {
        taskService.deleteTask(id);
        return ResponseEntity.noContent().build();
    }

    /**
     * Toggles the completion status of a task.
     *
     * @param id the task ID
     * @return the updated task
     */
    @PatchMapping("/{id}/complete")
    @Operation(summary = "Toggle task completion", description = "Toggles the completion status of a task")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Task completion status toggled",
                    content = @Content(schema = @Schema(implementation = TaskResponseDTO.class))),
            @ApiResponse(responseCode = "404", description = "Task not found",
                    content = @Content(schema = @Schema(implementation = ProblemDetail.class)))
    })
    public ResponseEntity<TaskResponseDTO> toggleTaskCompletion(
            @Parameter(description = "Task ID", required = true)
            @PathVariable Long id) {
        TaskResponseDTO toggledTask = taskService.toggleTaskCompletion(id);
        return ResponseEntity.ok(toggledTask);
    }
}
