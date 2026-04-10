.PHONY: dev down build-sandbox rebuild logs shell-api shell-db clean

# Start the full stack (hot-reload enabled)
dev:
	docker compose up

# Build sandbox image + start the full stack (first time or after requirements.txt changes)
build:
	docker build -t pybox-sandbox:latest ./backend/app/sandbox/
	docker compose up --build

# Rebuild only the sandbox image (after changes to sandbox/Dockerfile)
build-sandbox:
	docker build -t pybox-sandbox:latest ./backend/app/sandbox/

# Stop all services
down:
	docker compose down

# Stop and remove volumes (wipes postgres data)
clean:
	docker compose down -v

# Tail logs for all services
logs:
	docker compose logs -f

# Tail logs for a specific service: make logs-api / make logs-db / make logs-redis
logs-api:
	docker compose logs -f api

logs-db:
	docker compose logs -f db

logs-redis:
	docker compose logs -f redis

# Open a shell inside the running API container
shell-api:
	docker compose exec api bash

# Open a psql shell inside the running DB container
shell-db:
	docker compose exec db psql -U pybox -d pybox
