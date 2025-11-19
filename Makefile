.PHONY: up down build logs test db-reset clean help

# Default target
help:
	@echo "Task Management Tool - Available Commands:"
	@echo "  make up        - Start all services"
	@echo "  make down      - Stop all services"
	@echo "  make build     - Build Docker images"
	@echo "  make logs      - View logs from all services"
	@echo "  make test      - Run backend tests"
	@echo "  make db-reset  - Reset database (WARNING: destroys all data)"
	@echo "  make clean     - Clean up containers, images, and volumes"

# Start all services
up:
	docker-compose up -d
	@echo "Services started. Backend: http://localhost:8080, Database: localhost:5432"

# Stop all services
down:
	docker-compose down

# Build Docker images
build:
	docker-compose build

# View logs
logs:
	docker-compose logs -f

# Run backend tests
test:
	cd backend && ./mvnw test

# Reset database (WARNING: destroys all data)
db-reset:
	@echo "WARNING: This will destroy all data in the database!"
	@read -p "Are you sure? (yes/no): " confirm && [ "$$confirm" = "yes" ]
	docker-compose down -v
	docker-compose up -d db
	@echo "Database reset complete. Run 'make up' to start all services."

# Clean up containers, images, and volumes
clean:
	docker-compose down -v --rmi all
	@echo "Cleanup complete."
