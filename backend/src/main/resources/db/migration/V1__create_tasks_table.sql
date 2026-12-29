-- Migration: Create tasks table
-- Description: Initial schema for task management domain
-- Author: Todo App Team
-- Version: 1.0.0

CREATE TABLE IF NOT EXISTS tasks (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    completed BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP NOT NULL,
    updated_at TIMESTAMP NOT NULL
);

-- Create indexes for common query patterns
CREATE INDEX IF NOT EXISTS idx_tasks_completed ON tasks(completed);
CREATE INDEX IF NOT EXISTS idx_tasks_created_at ON tasks(created_at);

-- Add table comment for documentation
COMMENT ON TABLE tasks IS 'Stores todo task entities with lifecycle timestamps';
