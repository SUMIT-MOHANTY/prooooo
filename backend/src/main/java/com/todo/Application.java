package com.todo;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

/**
 * Main entry point for the Todo Application Spring Boot backend.
 * 
 * This application provides REST API endpoints for task management
 * with full CRUD operations, persistence via JPA/Hibernate, and
 * H2/PostgreSQL database support.
 * 
 * @author Todo App Team
 * @version 1.0.0
 */
@SpringBootApplication
public class Application {

    /**
     * Main method to bootstrap the Spring Boot application.
     * 
     * @param args Command line arguments
     */
    public static void main(String[] args) {
        SpringApplication.run(Application.class, args);
    }

}
