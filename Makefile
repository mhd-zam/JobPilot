# Production: Run in background
prod:
	docker compose up -d --build

# Development: Run in foreground with logs
dev:
	docker compose -f docker-compose.dev.yml up --build

# Stop all containers
down:
	docker compose down

# View logs
logs:
	docker compose logs -f

# Clean up prune
clean:
	docker system prune -f
