package com.todo.app.repository;

import com.todo.app.domain.Task;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

/**
 * Spring Data JPA repository for Task entities.
 * <p>
 * This repository provides persistence operations for the Task domain entity,
 * including standard CRUD operations through JpaRepository and custom query
 * methods for task filtering and search.
 * </p>
 *
 * @author Todo App Team
 * @version 1.0.0
 */
@Repository
public interface TaskRepository extends JpaRepository<Task, Long> {

    /**
     * Find all tasks by their completion status.
     *
     * @param completed true to find completed tasks, false to find pending tasks
     * @return a list of tasks matching the completion status
     */
    List<Task> findByCompleted(Boolean completed);

    /**
     * Find tasks by title containing the given search string (case-insensitive).
     *
     * @param title the search string to look for in task titles
     * @return a list of tasks whose titles contain the search string
     */
    List<Task> findByTitleContainingIgnoreCase(String title);

}
