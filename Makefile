# Makefile for NexSolve AI

.PHONY: help install dev build start clean test lint format db-setup db-migrate db-studio docker-build docker-up docker-down

# Default target
help:
	@echo "NexSolve AI - Available Commands"
	@echo ""
	@echo "Development:"
	@echo "  make install       - Install dependencies"
	@echo "  make dev           - Start development server"
	@echo "  make build         - Build for production"
	@echo "  make start         - Start production server"
	@echo "  make clean         - Clean build artifacts"
	@echo ""
	@echo "Database:"
	@echo "  make db-setup      - Setup database (generate + push)"
	@echo "  make db-migrate    - Run migrations"
	@echo "  make db-studio     - Open Prisma Studio"
	@echo "  make db-seed       - Seed database"
	@echo "  make db-reset      - Reset database"
	@echo ""
	@echo "Testing:"
	@echo "  make test          - Run all tests"
	@echo "  make test-unit     - Run unit tests"
	@echo "  make test-e2e      - Run E2E tests"
	@echo "  make test-coverage - Run tests with coverage"
	@echo ""
	@echo "Code Quality:"
	@echo "  make lint          - Run ESLint"
	@echo "  make lint-fix      - Fix ESLint issues"
	@echo "  make format        - Format code with Prettier"
	@echo "  make type-check    - Run TypeScript type checking"
	@echo "  make validate      - Run all checks (type-check, lint, format, test)"
	@echo ""
	@echo "Docker:"
	@echo "  make docker-build  - Build Docker image"
	@echo "  make docker-up     - Start Docker containers"
	@echo "  make docker-down   - Stop Docker containers"

# Development
install:
	npm install

dev:
	npm run dev

build:
	npm run build

start:
	npm start

clean:
	rm -rf .next node_modules dist coverage

# Database
db-setup:
	npm run db:generate
	npm run db:push

db-migrate:
	npm run db:migrate

db-studio:
	npm run db:studio

db-seed:
	npm run db:seed

db-reset:
	npm run db:reset

# Testing
test:
	npm run test

test-unit:
	npm run test:unit

test-e2e:
	npm run test:e2e

test-coverage:
	npm run test:coverage

# Code Quality
lint:
	npm run lint

lint-fix:
	npm run lint:fix

format:
	npm run format

type-check:
	npm run type-check

validate:
	npm run validate

# Docker
docker-build:
	docker build -t nexsolve-ai .

docker-up:
	docker-compose up -d

docker-down:
	docker-compose down

docker-logs:
	docker-compose logs -f
