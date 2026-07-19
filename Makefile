.PHONY: install dev build verify infra-up infra-down migrate seed zip

install:
	corepack enable
	pnpm install

dev:
	pnpm dev

build:
	pnpm build

verify:
	pnpm verify

infra-up:
	docker compose up -d

infra-down:
	docker compose down

migrate:
	pnpm db:migrate

seed:
	pnpm db:seed

zip:
	cd .. && zip -r moguls-os-v2.zip moguls-os-v2 -x '*/node_modules/*' '*/.next/*' '*/dist/*'
