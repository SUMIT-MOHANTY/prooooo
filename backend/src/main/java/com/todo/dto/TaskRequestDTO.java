package com.todo.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.util.Objects;

/**
 * Data Transfer Object for task creation and update requests.
 * <p>
 * Validates that the title is not blank and has a maximum length of 200 characters.
 * The description field is optional.
 * </p>
 *
 * @author Todo App Team
 * @version 1.0.0
 */
public class TaskRequestDTO {

    /**
     * The title of the task. Required, not blank, max 200 characters.
     */
    @NotBlank(message = "Title is required and cannot be blank")
    @Size(max = 200, message = "Title must not exceed 200 characters")
    private String title;

    /**
     * The detailed description of the task. Optional field.
     */
    private String description;

    /**
     * The completion status of the task. Optional field.
     */
    private Boolean completed;

    /**
     * Default constructor.
     */
    public TaskRequestDTO() {
    }

    /**
     * Constructor with title and description.
     *
     * @param title       the title of the task
     * @param description the description of the task
     */
    public TaskRequestDTO(String title, String description) {
        this.title = title;
        this.description = description;
        this.completed = false;
    }

    /**
     * Full constructor with all fields.
     *
     * @param title       the title of the task
     * @param description the description of the task
     * @param completed   the completion status
     */
    public TaskRequestDTO(String title, String description, Boolean completed) {
        this.title = title;
        this.description = description;
        this.completed = completed;
    }

    // Getters and Setters

    /**
     * Gets the title.
     *
     * @return the title
     */
    public String getTitle() {
        return title;
    }

    /**
     * Sets the title.
     *
     * @param title the title to set
     */
    public void setTitle(String title) {
        this.title = title;
    }

    /**
     * Gets the description.
     *
     * @return the description
     */
    public String getDescription() {
        return description;
    }

    /**
     * Sets the description.
     *
     * @param description the description to set
     */
    public void setDescription(String description) {
        this.description = description;
    }

    /**
     * Gets the completion status.
     *
     * @return the completion status
     */
    public Boolean getCompleted() {
        return completed;
    }

    /**
     * Sets the completion status.
     *
     * @param completed the completion status to set
     */
    public void setCompleted(Boolean completed) {
        this.completed = completed;
    }

    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (o == null || getClass() != o.getClass()) return false;
        TaskRequestDTO that = (TaskRequestDTO) o;
        return Objects.equals(title, that.title) &&
               Objects.equals(description, that.description) &&
               Objects.equals(completed, that.completed);
    }

    @Override
    public int hashCode() {
        return Objects.hash(title, description, completed);
    }

    @Override
    public String toString() {
        return "TaskRequestDTO{" +
                "title='" + title + '\'' +
                ", description='" + (description != null ? description.substring(0, Math.min(description.length(), 50)) + "..." : null) + '\'' +
                ", completed=" + completed +
                '}';
    }
}
