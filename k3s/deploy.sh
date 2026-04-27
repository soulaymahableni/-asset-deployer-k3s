#!/bin/bash
# ============================================================
# deploy.sh
# Déploie l'application sur K3s via kubectl + kustomize
# ============================================================
set -e

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
ENV="${1:-dev}"

if [[ "$ENV" != "dev" && "$ENV" != "prod" ]]; then
  echo "Usage: $0 [dev|prod]"
  exit 1
fi

echo "🚀 Déploiement sur K3s (environnement: $ENV)..."

kubectl apply -k "$SCRIPT_DIR/overlays/$ENV"

echo ""
echo "⏳ Attente que les pods soient prêts..."
kubectl rollout status deployment/database  -n taskmgr --timeout=120s
kubectl rollout status deployment/backend   -n taskmgr --timeout=120s
kubectl rollout status deployment/frontend  -n taskmgr --timeout=120s

echo ""
echo "✅ Déploiement terminé !"
echo ""
echo "📊 État des ressources :"
kubectl get all -n taskmgr
echo ""
echo "🌐 Ingress :"
kubectl get ingress -n taskmgr
