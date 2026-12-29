# ============================================================================
# Backend Dockerfile - Multi-stage Build
# Spring Boot application with optimized layer caching
# ============================================================================

# ----------------------------------------------------------------------------
# Stage 1: Build stage
# ----------------------------------------------------------------------------
FROM eclipse-temurin:17-jdk-alpine AS builder

# Set working directory
WORKDIR /app

# Copy Maven wrapper and pom.xml for dependency resolution
COPY mvnw pom.xml ./
COPY .mvn .mvn/

# Download dependencies (cached layer)
RUN ./mvnw dependency:go-offline -B

# Copy source code
COPY src ./src/

# Build the application
RUN ./mvnw clean package -DskipTests -B

# ----------------------------------------------------------------------------
# Stage 2: Production stage
# ----------------------------------------------------------------------------
FROM eclipse-temurin:17-jre-alpine

# Metadata labels
LABEL maintainer="Todo App Team"
LABEL version="1.0.0"
LABEL description="Todo App Backend Service"

# Create non-root user for security
RUN addgroup -g 1000 -S appgroup && \
    adduser -u 1000 -S appuser -G appgroup

# Install curl for healthcheck
RUN apk add --no-cache curl=8.5.0-r0

# Set working directory
WORKDIR /app

# Copy JAR from builder stage
COPY --from=builder --chown=appuser:appgroup /app/target/*.jar app.jar

# Switch to non-root user
USER 1000:1000

# Expose port (documentation only)
EXPOSE 8080

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=60s --retries=3 \
    CMD curl -f http://localhost:8080/actuator/health || exit 1

# Run the application
ENTRYPOINT ["java", "-jar", "app.jar"]
