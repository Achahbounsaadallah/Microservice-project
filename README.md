# Food Delivery Platform

Plateforme de livraison en microservices Java 17 / Spring Boot 3.5 / PosStgreSQL.

## Architecture

- `discovery-server`: Eureka, port `8761`.
- `api-gateway`: point d'entrée public, routage et CORS, port `8088`.
- `user-service`: inscription/login et JWT, port interne `8083`.
- `restaurant`: renommé fonctionnellement `restaurant-service`, restaurants et repas, port interne `8081`.
- `product-catalog-service`: conserve son code existant et joue le rôle de service panier/commande; le catalogue source est `restaurant-service`.
- `delivery-service`: livreurs, assignation et suivi, port interne `8082`.

Le service paiement est volontairement simulé par le statut de commande: aucune transaction bancaire n'est effectuée. Les identifiants du catalogue historique sont des UUID déterministes (`00000000-0000-0000-0000-000000000001` pour l'ID SQL 1) via le contrat `/api/v1` de compatibilité.

## Prérequis et lancement

- Docker Desktop avec Compose v2.
- Java 17 et Maven Wrapper pour compiler hors Docker.

Depuis la racine:

```bash
docker compose up --build
```

Arrêt: `docker compose down`. Les bases sont conservées dans quatre volumes nommés. Seuls Gateway et Eureka sont publiés sur l'hôte; Swagger des services est accessible via les routes internes en développement, ou en ajoutant temporairement un port dans Compose.

URLs: Eureka `http://localhost:8761`, Gateway `http://localhost:8088`, Swagger restaurant `http://localhost:8088/swagger-ui/index.html` (route vers le service restaurant).

## Flux curl minimal

Créer un utilisateur et conserver `userId`:

```bash
curl -X POST http://localhost:8088/api/auth/register -H 'Content-Type: application/json' -d '{"email":"client@example.com","password":"password123","role":"CLIENT"}'
```

Créer un livreur de démonstration (l'API historique utilise le port interne; exécuter cette commande depuis un réseau Docker ou exposer temporairement le port):

```bash
curl -X POST http://localhost:8088/api/drivers -H 'Content-Type: application/json' -d '{"name":"Sam","available":true}'
```

Créer un restaurant puis un repas:

```bash
curl -X POST http://localhost:8088/api/restaurants -H 'Content-Type: application/json' -d '{"name":"Chez Java","address":"1 rue Spring","phone":"0102030405","open":true}'
curl -X POST http://localhost:8088/api/restaurants/1/meals -H 'Content-Type: application/json' -d '{"name":"Pizza JVM","description":"Tomate et fromage","price":12.50,"available":true,"restaurantId":1}'
```

Panier et commande (le client historique utilise `X-Customer-Id`):

```bash
curl -X POST http://localhost:8088/api/v1/carts/current -H 'X-Customer-Id: 00000000-0000-0000-0000-000000000010' -H 'Content-Type: application/json' -d '{"restaurantId":"00000000-0000-0000-0000-000000000001"}'
curl -X POST http://localhost:8088/api/v1/carts/current/items -H 'X-Customer-Id: 00000000-0000-0000-0000-000000000010' -H 'Content-Type: application/json' -d '{"variantId":"00000000-0000-0000-0000-000000000001","quantity":2}'
curl -X POST http://localhost:8088/api/v1/orders/checkout -H 'X-Customer-Id: 00000000-0000-0000-0000-000000000010' -H 'Content-Type: application/json' -d '{"deliveryAddress":"10 avenue Docker","customerPhone":"0600000000"}'
```

## Corrections et choix

- Spring Boot/Java alignés sur 3.5.6/17; propriétés sensibles externalisées.
- Contrat `/api/v1/restaurants` et `/api/v1/variants` ajouté pour rendre compatible le panier historique avec les IDs SQL du restaurant.
- Dockerfiles multi-stage, bases PostgreSQL isolées, healthchecks, réseau commun et volumes ajoutés.
- Exceptions de livraison et doublons de commande traités; contrainte unique ajoutée.
- Eureka, Gateway, CORS, JWT et rôle utilisateur ajoutés.
- Les anciennes fonctionnalités panier, commande, CRUD restaurants/repas et suivi livraison ont été conservées.

## Tests locaux

Vérification complète (frontend, tests/packaging des six services Java, configuration Compose et build des images Docker):

```bash
sh scripts/verify.sh
```

Sur Windows, lancer depuis Git Bash (fourni avec Git for Windows). Maven 3.9+, Node.js 20+ et Docker Compose v2 doivent être disponibles.

Pour bloquer automatiquement un push local si un contrôle échoue:

```bash
git config core.hooksPath .githooks
```

GitHub Actions exécute les mêmes contrôles sur chaque pull request et sur les branches `main`, `master` et `develop`. Pour imposer leur réussite avant fusion, activer dans GitHub les règles de protection de branche et rendre obligatoire le statut `CI / Frontend build`, les six contrôles `CI / Backend tests` ainsi que `CI / Docker Compose validation`. Le hook local reste contournable avec `git push --no-verify`; la protection GitHub est donc la règle d’autorité.

Le paiement reste une simulation (aucune transaction bancaire). Un vrai paiement nécessite de choisir un prestataire, d’implémenter sa confirmation côté serveur/webhook et de configurer ses secrets dans l’environnement de déploiement; ne jamais marquer une commande comme payée uniquement depuis le navigateur.
