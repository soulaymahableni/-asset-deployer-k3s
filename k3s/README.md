# Déploiement K3s — Application Multi-Tiers

Ce dossier contient les manifestes Kubernetes pour déployer l'application **TaskManager** sur un cluster **K3s**.

## Architecture K3s

```
Internet
    │
    ▼
[Traefik Ingress]  ← contrôleur intégré dans K3s
    │         │
    ▼         ▼
[frontend]  [/api → backend]
               │
               ▼
           [database]  ← accessible uniquement via ClusterIP (isolé)
               │
               ▼
         [PersistentVolume]  ← local-path (StorageClass K3s)
```

## Structure des fichiers

```
k3s/
├── base/
│   ├── namespace.yaml         # Namespace "taskmgr"
│   ├── secret.yaml            # Credentials PostgreSQL
│   ├── postgres-configmap.yaml # Script SQL d'initialisation
│   ├── postgres-pvc.yaml      # Volume persistant (1Gi)
│   ├── database.yaml          # Deployment + Service PostgreSQL
│   ├── backend.yaml           # Deployment + Service Node.js
│   ├── frontend.yaml          # Deployment + Service Nginx/React
│   ├── ingress.yaml           # Ingress Traefik
│   └── kustomization.yaml
├── overlays/
│   ├── dev/                   # 1 réplique par service
│   └── prod/                  # 2 répliques frontend + backend
├── build-and-load.sh          # Build Docker + import dans K3s
└── deploy.sh                  # Déploiement via kustomize
```

## Prérequis

- K3s installé (`curl -sfL https://get.k3s.io | sh -`)
- `kubectl` configuré (`export KUBECONFIG=/etc/rancher/k3s/k3s.yaml`)
- `docker` disponible pour builder les images

## Installation étape par étape

### 1. Installer K3s

```bash
curl -sfL https://get.k3s.io | sh -
# Vérifier
sudo k3s kubectl get nodes
```

### 2. Configurer kubectl

```bash
mkdir -p ~/.kube
sudo cp /etc/rancher/k3s/k3s.yaml ~/.kube/config
sudo chown $USER ~/.kube/config
export KUBECONFIG=~/.kube/config
```

### 3. Modifier les secrets (important !)

Éditer `k3s/base/secret.yaml` avec vos propres valeurs avant de déployer :

```yaml
stringData:
  DB_PASSWORD: votre_mot_de_passe_securise
  DATABASE_URL: postgres://postgres:votre_mot_de_passe_securise@database-svc:5432/taskmgr
```

### 4. Builder et charger les images

```bash
cd k3s/
chmod +x build-and-load.sh
./build-and-load.sh
```

> K3s utilise **containerd** (pas Docker) → les images Docker doivent être importées avec `k3s ctr images import`.

### 5. Déployer

```bash
chmod +x deploy.sh

# Environnement dev (1 réplique)
./deploy.sh dev

# Ou environnement prod (2 répliques)
./deploy.sh prod
```

### 6. Accéder à l'application

Ajouter l'entrée dans `/etc/hosts` :

```
<IP_DU_NOEUD_K3S>  taskmgr.local
```

Puis ouvrir : `http://taskmgr.local`

Ou accéder directement via NodePort en modifiant `frontend-svc` :

```bash
kubectl patch svc frontend-svc -n taskmgr \
  -p '{"spec": {"type": "NodePort", "ports": [{"port": 80, "nodePort": 30080}]}}'
# Accessible sur http://<IP_NOEUD>:30080
```

## Commandes utiles

```bash
# État général
kubectl get all -n taskmgr

# Logs
kubectl logs -n taskmgr deployment/backend
kubectl logs -n taskmgr deployment/database

# Vérifier la persistance des données
kubectl get pvc -n taskmgr
kubectl get pv

# Supprimer le déploiement (conserve le PVC)
kubectl delete -k k3s/overlays/dev

# Supprimer tout y compris les données
kubectl delete namespace taskmgr
```

## Équivalences Docker Compose → K3s

| Docker Compose           | K3s / Kubernetes              |
|--------------------------|-------------------------------|
| `services:`              | `Deployment` + `Service`      |
| `volumes:`               | `PersistentVolumeClaim`       |
| `networks: backend-net`  | `ClusterIP` (isolation native)|
| `depends_on:`            | `initContainer` wait-for-db   |
| `healthcheck:`           | `readinessProbe` / `livenessProbe` |
| `deploy.resources.limits`| `resources.limits`            |
| `ports: "8080:80"`       | `Ingress` Traefik             |
| `restart: unless-stopped`| Politique de redémarrage K8s  |
