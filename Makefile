-include .env
export

.PHONY: dev-up dev-restart dev-migrate dev-logs build push pull up migrate restart down psql recalc-sizes bkp bkp-check lint test

# Desenvolvimento
dev-up:
	docker container stop storage-api storage-front || true
	([ -d api/node_modules ] || npm ci --prefix api) && ([ -d front/node_modules ] || npm ci --prefix front)
	docker compose up storage-api-dev storage-front-dev -d --wait
dev-migrate:
	docker exec storage-api-dev npx prisma format
	docker exec -it storage-api-dev npx prisma migrate dev
	docker exec storage-api-dev npx prisma generate
dev-restart:
	docker container restart storage-api-dev storage-front-dev
dev-logs:
	docker compose logs -f storage-api-dev storage-front-dev

# Produção
build:
	docker build --no-cache -t guismith/storage-api:latest api
	docker build --no-cache -t guismith/storage-front:latest front
push:
	docker push guismith/storage-api:latest
	docker push guismith/storage-front:latest
pull:
	docker compose pull storage-api storage-front
up: pull
	docker container stop storage-api-dev storage-front-dev || true
	docker compose up storage-api storage-front -d --wait
migrate:
	docker exec storage-api npx prisma migrate deploy
restart:
	docker container restart storage-api storage-front

# Derrubar containers
down:
	docker compose down

# Banco e backup
psql:
	docker exec -it storage-db psql -U $$POSTGRES_USER -d $$POSTGRES_DB
# Refaz os totais de tamanho se algo mexer no banco por fora da API
recalc-sizes:
	(echo "LOCK TABLE projects, folders, files IN EXCLUSIVE MODE;"; cat api/prisma/recalculate-sizes.sql) | \
		docker exec -i storage-db psql -v ON_ERROR_STOP=1 --single-transaction -U $$POSTGRES_USER -d $$POSTGRES_DB
bkp:
	bash scripts/backup.sh "$(BKP_DIR)"
bkp-check:
	bash scripts/restore-check.sh "$(BKP_DIR)"

# Qualidade
lint:
	npm run lint --prefix api && npm run lint --prefix front
test:
	npm test --prefix api && npm test --prefix front
