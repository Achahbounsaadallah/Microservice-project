#!/bin/sh
set -eu

ROOT_DIR="$(CDPATH= cd -- "$(dirname -- "$0")/.." && pwd)"
cd "$ROOT_DIR"

echo "== Frontend: clean install and production build =="
npm --prefix resto-maroc ci
npm --prefix resto-maroc run build

echo "== Backend: Maven verify for every microservice =="
for service in api-gateway delivery-service discovery-server product-catalog-service restaurant user-service; do
  echo "-- $service"
  mvn --batch-mode --no-transfer-progress -f "$service/pom.xml" verify
done

echo "== Docker Compose configuration =="
docker compose config --quiet

echo "== Docker images =="
docker compose build

echo "All verification checks passed."
