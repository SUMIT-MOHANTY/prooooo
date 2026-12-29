package com.todo.service;

import com.todo.app.domain.Task;
import com.todo.app.repository.TaskRepository;
import com.todo.dto.TaskRequestDTO;
import com.todo.dto.TaskResponseDTO;
import com.todo.exception.TaskNotFoundException;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;
import java.util.stream.Collectors;

/**
 * Service layer for task management business logic.
 * <p>
 * This service provides CRUD operations for tasks, including validation rules,
 * transaction boundaries, and data transformation between DTOs and domain entities.
 * </p>
 *
 * @author Todo App Team
 * @version 1.0.0
 */
@Service
@Transactional(readOnly = true)
public class TaskService {

    private final TaskRepository taskRepository;

    /**
     * Constructs a new TaskService with the given repository.
     *
     * @param taskRepository the task repository
     */
    @Autowired
    public TaskService(TaskRepository taskRepository) {
        this.taskRepository = taskRepository;
    }

    /**
     * Creates a new task from the provided request DTO.
     * <p>
     * The task is validated before saving, and timestamps are automatically
     * set by the entity lifecycle callbacks.
     * </p>
     *
     * @param requestDTO the task creation request containing title and description
     * @return the created task as a response DTO
     */
    @Transactional
    public TaskResponseDTO createTask(TaskRequestDTO requestDTO) {
        Task task = new Task();
        task.setTitle(requestDTO.getTitle());
        task.setDescription(requestDTO.getDescription());
        task.setCompleted(false);

        Task savedTask = taskRepository.save(task);
        return mapToResponseDTO(savedTask);
    }

    /**
     * Retrieves all tasks from the database.
     *
     * @return a list of all tasks as response DTOs
     */
    public List<TaskResponseDTO> getAllTasks() {
        return taskRepository.findAll().stream()
                .map(this::mapToResponseDTO)
                .collect(Collectors.toList());
    }

    /**
     * Finds tasks by their completion status.
     *
     * @param completed true for completed tasks, false for pending tasks
     * @return a list of matching tasks as response DTOs
     */
    public List<TaskResponseDTO> getTasksByCompletionStatus(boolean completed) {
        return taskRepository.findByCompleted(completed).stream()
                .map(this::mapToResponseDTO)
                .collect(Collectors.toList());
    }

    /**
     * Retrieves a single task by its ID.
     *
     * @param id the task ID
     * @return the task as a response DTO
     * @throws TaskNotFoundException if the task is not found
     */
    public TaskResponseDTO getTaskById(Long id) {
        Task task = taskRepository.findById(id)
                .orElseThrow(() -> new TaskNotFoundException(id));
        return mapToResponseDTO(task);
    }

    /**
     * Updates an existing task with new values from the request DTO.
     *
     * @param id the ID of the task to update
     * @param requestDTO the update request containing new title and description
     * @return the updated task as a response DTO
     * @throws TaskNotFoundException if the task is not found
     */
    @Transactional
    public TaskResponseDTO updateTask(Long id, TaskRequestDTO requestDTO) {
        Task task = taskRepository.findById(id)
                .orElseThrow(() -> new TaskNotFoundException(id));

        // Update task fields
        task.setTitle(requestDTO.getTitle());
        task.setDescription(requestDTO.getDescription());
        // Note: we don't change the completed status here - use toggleTaskCompletion for that

        // The @PreUpdate hook handles updating the updatedAt timestamp
        Task updatedTask = taskRepository.save(task);
        return mapToResponseDTO(updatedTask);
    }

    /**
     * Deletes a task by its ID.
     *
     * @param id the ID of the task to delete
     * @throws TaskNotFoundException if the task is not found
     */
    @Transactional
    public void deleteTask(Long id) {
        if (!taskRepository.existsById(id)) {
            throw new TaskNotFoundException(id);
        }
        taskRepository.deleteById(id);
    }

    /**
     * Toggles the completion status of a task.
     * <p>
     * If the task is currently completed, it will be marked as incomplete.
     * If the task is currently incomplete, it will be marked as complete.
     * </p>
     *
     * @param id the ID of the task to toggle
     * @return the updated task as a response DTO
     * @throws TaskNotFoundException if the task is not found
     */
    @Transactional
    public TaskResponseDTO toggleTaskCompletion(Long id) {
        Task task = taskRepository.findById(id)
                .orElseThrow(() -> new TaskNotFoundException(id));

        // Toggle the completion status
        task.setCompleted(!task.getCompleted());

        // The @PreUpdate hook handles updating the updatedAt timestamp
        Task updatedTask = taskRepository.save(task);
        return mapToResponseDTO(updatedTask);
    }

    /**
     * Searches for tasks by title (case-insensitive partial match).
     *
     * @param searchTerm the search term to look for in task titles
     * @return a list of matching tasks as response DTOs
     */
    public List<TaskResponseDTO> searchTasksByTitle(String searchTerm) {
        return taskRepository.findByTitleContainingIgnoreCase(searchTerm).stream()
                .map(this::mapToResponseDTO)
                .collect(Collectors.toList());
    }

    /**
     * Maps a Task entity to a TaskResponseDTO.
     *
     * @param task the task entity
     * @return the task response DTO
     */
    private TaskResponseDTO mapToResponseDTO(Task task) {
        return TaskResponseDTO.builder()
                .id(task.getId())
                .title(task.getTitle())
                .description(task.getDescription())
                .completed(task.getCompleted())
                .createdAt(task.getCreatedAt())
                .updatedAt(task.getUpdatedAt())
                .build();
    }
}
