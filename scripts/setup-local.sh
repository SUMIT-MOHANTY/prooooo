#!/bin/bash

# =============================================================================
# Todo Application - Local Development Setup Script
# =============================================================================
# 
# Description: One-command setup script for new developers
# Usage: ./scripts/setup-local.sh [OPTIONS]
# 
# Options:
#   -h, --help          Show help message
#   -v, --verbose       Enable verbose output
#   --skip-build        Skip Docker image build
#   --skip-tests        Skip running tests after setup
#   --clean             Clean up existing containers and volumes first
#
# =============================================================================

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Script configuration
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(dirname "$SCRIPT_DIR")"
VERBOSE=false
SKIP_BUILD=false
SKIP_TESTS=false
CLEAN=false

# =============================================================================
# Utility Functions
# =============================================================================

log_info() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

log_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

log_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

log_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

log_verbose() {
    if [ "$VERBOSE" = true ]; then
        echo -e "${BLUE}[VERBOSE]${NC} $1"
    fi
}

print_banner() {
    echo ""
    echo "╔════════════════════════════════════════════════════════════════╗"
    echo "║                                                                ║"
    echo "║           📝 Todo Application - Local Setup                    ║"
    echo "║                                                                ║"
    echo "╚════════════════════════════════════════════════════════════════╝"
    echo ""
}

print_help() {
    cat << EOF
Usage: $(basename "$0") [OPTIONS]

Setup script for Todo Application local development environment.

Options:
  -h, --help          Show this help message and exit
  -v, --verbose       Enable verbose output for debugging
  --skip-build        Skip Docker image build (use existing images)
  --skip-tests        Skip running tests after setup
  --clean             Remove existing containers and volumes before setup

Examples:
  $(basename "$0")                    # Standard setup
  $(basename "$0") --clean            # Clean setup (removes existing data)
  $(basename "$0") --skip-tests       # Quick setup without tests
  $(basename "$0") -v                 # Verbose output

EOF
}

# =============================================================================
# Validation Functions
# =============================================================================

check_prerequisites() {
    log_info "Checking prerequisites..."
    
    local missing_tools=()
    
    # Check Docker
    if ! command -v docker &> /dev/null; then
        missing_tools+=("Docker")
    else
        local docker_version
        docker_version=$(docker --version | awk '{print $3}' | sed 's/,//')
        log_verbose "Docker version: $docker_version"
    fi
    
    # Check Docker Compose
    if ! command -v docker-compose &> /dev/null && ! docker compose version &> /dev/null; then
        missing_tools+=("Docker Compose")
    else
        if docker compose version &> /dev/null; then
            local compose_version
            compose_version=$(docker compose version --short)
            log_verbose "Docker Compose (plugin) version: $compose_version"
        else
            local compose_version
            compose_version=$(docker-compose --version | awk '{print $3}' | sed 's/,//')
            log_verbose "Docker Compose (standalone) version: $compose_version"
        fi
    fi
    
    # Check Git
    if ! command -v git &> /dev/null; then
        log_warning "Git not found. Skipping repository checks."
    else
        log_verbose "Git version: $(git --version | awk '{print $3}')"
    fi
    
    if [ ${#missing_tools[@]} -ne 0 ]; then
        log_error "Missing required tools: ${missing_tools[*]}"
        log_error "Please install the missing tools and try again."
        log_error "Installation guide: https://docs.docker.com/get-docker/"
        exit 1
    fi
    
    # Check if Docker daemon is running
    if ! docker info &> /dev/null; then
        log_error "Docker daemon is not running. Please start Docker and try again."
        exit 1
    fi
    
    log_success "All prerequisites satisfied"
}

# =============================================================================
# Setup Functions
# =============================================================================

cleanup_existing() {
    if [ "$CLEAN" = false ]; then
        return 0
    fi
    
    log_info "Cleaning up existing containers and volumes..."
    
    cd "$PROJECT_ROOT"
    
    # Stop and remove containers
    if docker-compose ps -q 2>/dev/null | grep -q . || docker compose ps -q 2>/dev/null | grep -q .; then
        log_verbose "Stopping existing containers..."
        docker-compose down -v --remove-orphans 2>/dev/null || docker compose down -v --remove-orphans 2>/dev/null || true
    fi
    
    # Remove specific volumes
    log_verbose "Removing associated volumes..."
    docker volume rm todo-app_postgres_data todo-app_maven_cache todo-app_node_modules 2>/dev/null || true
    
    log_success "Cleanup completed"
}

create_environment_file() {
    log_info "Setting up environment configuration..."
    
    cd "$PROJECT_ROOT"
    
    if [ -f ".env" ]; then
        log_warning ".env file already exists. Skipping creation."
        log_info "If you want to regenerate it, delete the current .env file and run again."
        return 0
    fi
    
    if [ ! -f ".env.example" ]; then
        log_error ".env.example file not found. Cannot create .env file."
        exit 1
    fi
    
    # Copy example file
    cp .env.example .env
    
    # Generate a random password for PostgreSQL
    local random_password
    random_password=$(openssl rand -base64 32 | tr -dc 'a-zA-Z0-9' | head -c 24)
    sed -i.bak "s/your_secure_password_here/${random_password}/g" .env && rm -f .env.bak
    
    log_success "Environment file created with secure random password"
    log_info "You can customize settings in the .env file"
}

build_images() {
    if [ "$SKIP_BUILD" = true ]; then
        log_info "Skipping image build (--skip-build specified)"
        return 0
    fi
    
    log_info "Building Docker images..."
    
    cd "$PROJECT_ROOT"
    
    # Build with no cache if clean mode
    if [ "$CLEAN" = true ]; then
        log_verbose "Building with --no-cache..."
        docker-compose build --no-cache || docker compose build --no-cache
    else
        docker-compose build || docker compose build
    fi
    
    log_success "Docker images built successfully"
}

start_services() {
    log_info "Starting services..."
    
    cd "$PROJECT_ROOT"
    
    # Start services in detached mode
    docker-compose up -d || docker compose up -d
    
    log_success "Services started"
}

wait_for_healthy() {
    log_info "Waiting for services to be healthy..."
    
    local attempts=0
    local max_attempts=30
    local sleep_interval=5
    
    while [ $attempts -lt $max_attempts ]; do
        local healthy=true
        
        # Check database
        if ! docker-compose ps db 2>/dev/null | grep -q "healthy" && \
           ! docker compose ps db 2>/dev/null | grep -q "healthy"; then
            if [ $attempts -eq 0 ]; then
                log_verbose "Waiting for database to be ready..."
            fi
            healthy=false
        fi
        
        # Check backend
        if ! docker-compose ps app 2>/dev/null | grep -q "healthy" && \
           ! docker compose ps app 2>/dev/null | grep -q "healthy"; then
            if [ $attempts -eq 0 ]; then
                log_verbose "Waiting for backend to be ready..."
            fi
            healthy=false
        fi
        
        # Check nginx
        if ! docker-compose ps nginx 2>/dev/null | grep -q "healthy" && \
           ! docker compose ps nginx 2>/dev/null | grep -q "healthy"; then
            if [ $attempts -eq 0 ]; then
                log_verbose "Waiting for nginx to be ready..."
            fi
            healthy=false
        fi
        
        if [ "$healthy" = true ]; then
            log_success "All services are healthy"
            return 0
        fi
        
        attempts=$((attempts + 1))
        log_verbose "Attempt $attempts/$max_attempts - waiting ${sleep_interval}s..."
        sleep $sleep_interval
    done
    
    log_error "Services failed to become healthy within $((max_attempts * sleep_interval)) seconds"
    log_info "Service status:"
    docker-compose ps || docker compose ps
    log_info "Recent logs:"
    docker-compose logs --tail=50 || docker compose logs --tail=50
    exit 1
}

run_tests() {
    if [ "$SKIP_TESTS" = true ]; then
        log_info "Skipping tests (--skip-tests specified)"
        return 0
    fi
    
    log_info "Running smoke tests..."
    
    local frontend_url="http://localhost"
    local backend_health_url="http://localhost/api/actuator/health"
    
    # Test frontend
    log_verbose "Testing frontend at $frontend_url..."
    if curl -sf "$frontend_url" > /dev/null 2>&1; then
        log_success "Frontend is accessible"
    else
        log_error "Frontend is not responding at $frontend_url"
        return 1
    fi
    
    # Test backend health
    log_verbose "Testing backend health at $backend_health_url..."
    local health_response
    health_response=$(curl -sf "$backend_health_url" 2>/dev/null || echo "")
    
    if [ -n "$health_response" ]; then
        if echo "$health_response" | grep -q "UP"; then
            log_success "Backend health check passed"
            log_verbose "Response: $health_response"
        else
            log_warning "Backend health check returned unexpected status"
            log_verbose "Response: $health_response"
        fi
    else
        log_error "Backend health endpoint not responding"
        return 1
    fi
    
    # Test API
    log_verbose "Testing API endpoints..."
    local tasks_response
    tasks_response=$(curl -sf "http://localhost/api/tasks" 2>/dev/null || echo "")
    
    if [ -n "$tasks_response" ]; then
        log_success "API endpoints are responding"
    else
        log_error "API endpoints not responding"
        return 1
    fi
    
    log_success "All smoke tests passed"
}

print_next_steps() {
    echo ""
    echo "╔════════════════════════════════════════════════════════════════╗"
    echo "║                   🎉 Setup Complete! 🎉                        ║"
    echo "╚════════════════════════════════════════════════════════════════╝"
    echo ""
    echo "Your Todo Application is now running!"
    echo ""
    echo "📱 Access the application:"
    echo "   Frontend:     http://localhost"
    echo "   Backend API:  http://localhost/api"
    echo "   Health Check: http://localhost/api/actuator/health"
    echo ""
    echo "🛠️  Useful commands:"
    echo "   View logs:        docker-compose logs -f"
    echo "   Stop services:    docker-compose stop"
    echo "   Start services:   docker-compose start"
    echo "   Remove services:  docker-compose down -v"
    echo ""
    echo "📁 Project structure:"
    echo "   Frontend: ./frontend/"
    echo "   Backend:  ./backend/"
    echo "   Docs:     ./docs/"
    echo ""
    echo "📚 Documentation:"
    echo "   README:           ./README.md"
    echo "   Architecture:     ./docs/ARCHITECTURE.md"
    echo ""
    echo "Happy coding! 🚀"
    echo ""
}

# =============================================================================
# Main Execution
# =============================================================================

main() {
    # Parse arguments
    while [[ $# -gt 0 ]]; do
        case $1 in
            -h|--help)
                print_help
                exit 0
                ;;
            -v|--verbose)
                VERBOSE=true
                shift
                ;;
            --skip-build)
                SKIP_BUILD=true
                shift
                ;;
            --skip-tests)
                SKIP_TESTS=true
                shift
                ;;
            --clean)
                CLEAN=true
                shift
                ;;
            *)
                log_error "Unknown option: $1"
                print_help
                exit 1
                ;;
        esac
    done
    
    print_banner
    
    # Run setup steps
    check_prerequisites
    cleanup_existing
    create_environment_file
    build_images
    start_services
    wait_for_healthy
    run_tests
    
    print_next_steps
    
    exit 0
}

# Run main function
main "$@"
