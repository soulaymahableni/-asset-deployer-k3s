#!/bin/bash
# ============================================================
# build-and-load.sh
# Construit les images Docker et les charge dans K3s
# ============================================================
set -e

PROJECT_ROOT="$(cd "$(dirname "$0")/.." && pwd)"

echo "📦 Construction de l'image backend..."
docker build \
  -f "$PROJECT_ROOT/Dockerfile.backend" \
  -t taskmgr-backend:latest \
  "$PROJECT_ROOT"

echo "📦 Construction de l'image frontend..."
docker build \
  -f "$PROJECT_ROOT/Dockerfile.frontend" \
  --build-arg VITE_API_URL=/api \
  -t taskmgr-frontend:latest \
  "$PROJECT_ROOT"

echo "🔄 Chargement des images dans K3s..."
# K3s utilise containerd — il faut importer les images via ctr
docker save taskmgr-backend:latest | sudo k3s ctr images import -
docker save taskmgr-frontend:latest | sudo k3s ctr images import -

echo "✅ Images chargées avec succès !"
echo ""
echo "Vérifier avec : sudo k3s ctr images ls | grep taskmgr"
