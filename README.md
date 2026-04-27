# Application Multi-Tiers avec Docker Compose

Ce projet est une application de gestion de tâches avec une architecture trois-tiers (Frontend, Backend, Base de données) orchestrée avec Docker Compose.

## Architecture
- **Frontend** : React (Vite) servi par Nginx
- **Backend** : Node.js (Express + Drizzle ORM)
- **Base de données** : PostgreSQL 15

## Prérequis
- Docker
- Docker Compose

## Installation et Lancement
1. Créer le fichier `.env` basé sur `.env.example` si besoin (les variables par défaut fonctionneront).
2. Lancer les conteneurs :
   ```bash
   docker-compose up -d --build
   ```
3. L'application est disponible sur : `http://localhost:8080`

## Tests et Validation (Partie 6.2)

### Test 1 : Connectivité Base de Données
Le backend se connecte avec succès. Preuve dans les logs du backend.
Commande : `docker logs backend`

### Test 2 : API Backend
Endpoint Health check fonctionne :
Commande : `curl http://localhost:8080/health` (Le proxy Nginx route vers le backend)

### Test 3 : Frontend
L'interface est accessible sur `http://localhost:8080` et permet d'ajouter, modifier et supprimer des tâches (CRUD complet).

### Test 4 : Isolation Réseau
Le frontend ne peut pas contacter directement la base de données.
Commande : `docker exec -it frontend ping database`
Résultat : `ping: bad address 'database'`

### Test 5 : Persistance des Données
Les données ajoutées restent après `docker-compose down` et `docker-compose up -d` grâce au volume Docker `postgres-data`.

### Test 6 : Limites de Ressources
Limites CPU et mémoire appliquées (visibles avec `docker stats`).
Commande : `docker stats`

### Test 7 : Health Checks
Tous les conteneurs passent à l'état "healthy".
Commande : `docker-compose ps`

## Captures d'Écran
(À ajouter selon les instructions du Lab : `docker-compose ps`, `docker network ls`, `docker volume ls`, interface, etc.)
