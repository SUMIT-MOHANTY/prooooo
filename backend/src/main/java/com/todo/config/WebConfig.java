package com.todo.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

/**
 * Web configuration for the application.
 * <p>
 * Configures CORS (Cross-Origin Resource Sharing) to allow the frontend
 * application running on http://localhost:3000 to communicate with
     * the backend API.
     * </p>
     *
     * @author Todo App Team
     * @version 1.0.0
     */
    @Configuration
    public class WebConfig {

        /**
         * Configures CORS mappings for the application.
         *
         * @return WebMvcConfigurer with CORS settings
         */
        @Bean
        public WebMvcConfigurer corsConfigurer() {
            return new WebMvcConfigurer() {
                @Override
                public void addCorsMappings(CorsRegistry registry) {
                    registry.addMapping("/api/**")
                            .allowedOrigins("http://localhost:3000")
                            .allowedMethods("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS")
                            .allowedHeaders("*")
                            .allowCredentials(true)
                            .maxAge(3600);
                }
            };
        }
    }
