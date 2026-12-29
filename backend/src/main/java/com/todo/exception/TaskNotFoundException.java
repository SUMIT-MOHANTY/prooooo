package com.todo.exception;

/**
 * Custom exception thrown when a task is not found in the system.
 * <p>
 * This exception is used to signal 404 Not Found HTTP responses
 * when a requested task cannot be located by its ID.
 * </p>
 *
 * @author Todo App Team
 * @version 1.0.0
 */
public class TaskNotFoundException extends RuntimeException {

    private final Long taskId;

    /**
     * Constructs a new TaskNotFoundException with the specified task ID.
     *
     * @param taskId the ID of the task that was not found
     */
    public TaskNotFoundException(Long taskId) {
        super("Task not found with id: " + taskId);
        this.taskId = taskId;
    }

    /**
     * Gets the ID of the task that was not found.
     *
     * @return the task ID
     */
    public Long getTaskId() {
        return taskId;
    }
}
