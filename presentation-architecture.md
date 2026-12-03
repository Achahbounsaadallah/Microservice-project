% Présentation du projet Food Delivery Platform
% Architecture microservices, fonctionnement et déploiement
% Décembre 2026

# 1. Objectif du projet

Food Delivery Platform est une plateforme de livraison de repas construite avec une architecture microservices.

Elle permet de :

- créer un compte client et s'authentifier ;
- gérer des restaurants et leurs repas ;
- créer un panier ;
- passer une commande ;
- affecter un livreur ;
- suivre l'avancement d'une livraison ;
- exécuter l'ensemble de la plateforme avec Docker Compose.

# 2. Vue globale de l'architecture

```text
                         Client Web / Postman
                                  |
                                  v
                       +----------------------+
                       |     API Gateway      |
                       |      port 8088       |
                       | routage + CORS + JWT |
                       +----------+-----------+
                                  |
          +-----------------------+------------------------+
          |                       |                        |
          v                       v                        v
   +-------------+       +------------------+       +---------------+
   | User Service|       | Restaurant       |       | Order / Cart  |
   | port 8083   |       | Service port8081 |       | port 8080     |
   | comptes JWT |       | restaurants     |       | paniers       |
   +------+------+       | repas/catalogue |       | commandes     |
          |              +--------+---------+       +-------+-------+
          v                       |                         |
   +-------------+                |                         v
   | User DB     |                |                  +--------------+
   | PostgreSQL  |                |                  | Delivery     |
   +-------------+                |                  | Service 8082 |
                                  |                  +------+-------+
                                  |                         |
                                  v                         v
                           Restaurant DB             Delivery DB
                           PostgreSQL                PostgreSQL

                       +----------------------+
                       | Discovery Server     |
                       | Eureka port 8761     |
                       +----------------------+
```

# 3. Pourquoi des microservices ?

Chaque domaine métier est isolé dans un service indépendant.

- Une panne de livraison ne doit pas détruire les données des restaurants.
- Chaque service possède sa propre base de données.
- Les services peuvent évoluer et être déployés séparément.
- Les responsabilités sont plus faciles à tester et à maintenir.
- Docker permet de reproduire le même environnement sur chaque machine.

# 4. Rôle des services

## Discovery Server

Technologie : Eureka Server.

Responsabilités :

- centraliser la découverte des services ;
- permettre aux services de se retrouver par leur nom ;
- fournir une interface de supervision Eureka.

URL : `http://localhost:8761`

## API Gateway

Port public : `8088`.

Responsabilités :

- être le point d'entrée unique des clients ;
- router les requêtes vers les bons microservices ;
- centraliser le CORS ;
- préparer la vérification des jetons JWT ;
- éviter d'exposer toutes les bases et tous les services directement.

Exemples de routage :

| URL publique | Service cible |
|---|---|
| `/api/auth/**` | User Service |
| `/api/restaurants/**` | Restaurant Service |
| `/api/meals/**` | Restaurant Service |
| `/api/v1/carts/**` | Order / Cart Service |
| `/api/v1/orders/**` | Order / Cart Service |
| `/api/deliveries/**` | Delivery Service |

URL : `http://localhost:8088`

## User Service

Responsabilités :

- inscription ;
- connexion ;
- hachage des mots de passe ;
- génération de JWT ;
- gestion des rôles.

Rôles disponibles : `CLIENT`, `RESTAURATEUR`, `LIVREUR`, `ADMIN`.

Endpoints principaux :

- `POST /api/auth/register`
- `POST /api/auth/login`

## Restaurant Service

Le dossier historique `restaurant` correspond fonctionnellement au `restaurant-service`.

Responsabilités :

- créer et modifier un restaurant ;
- gérer l'adresse, le téléphone et l'ouverture ;
- créer et gérer les repas ;
- modifier le prix et la disponibilité ;
- fournir les informations de catalogue au service de commande.

Endpoints principaux :

- `POST /api/restaurants`
- `GET /api/restaurants`
- `GET /api/restaurants/{id}`
- `POST /api/restaurants/{id}/meals`
- `GET /api/restaurants/{id}/meals`
- `PATCH /api/meals/{id}/availability`
- `PATCH /api/meals/{id}/price`

## Product Catalog Service / Order Service

Le module existant nommé `product-catalog-service` contient principalement la logique de panier et de commande. Il est conservé afin de ne pas supprimer les fonctionnalités existantes.

Responsabilités :

- créer ou récupérer le panier actif ;
- ajouter, modifier et retirer des repas ;
- vérifier le prix et la disponibilité ;
- calculer le sous-total et le total ;
- créer une commande ;
- gérer les statuts de commande.

Le service appelle le Restaurant Service pour vérifier le catalogue au moment de l'ajout et du checkout.

Endpoints principaux :

- `POST /api/v1/carts/current`
- `GET /api/v1/carts/current`
- `POST /api/v1/carts/current/items`
- `PATCH /api/v1/carts/current/items/{itemId}`
- `DELETE /api/v1/carts/current/items/{itemId}`
- `POST /api/v1/orders/checkout`
- `GET /api/v1/orders/{orderId}`

## Delivery Service

Responsabilités :

- enregistrer les livreurs ;
- rechercher un livreur disponible ;
- affecter une livraison ;
- faire évoluer le statut ;
- libérer le livreur une fois la livraison terminée ;
- empêcher la création de plusieurs livraisons pour la même commande.

Cycle de livraison :

```text
ASSIGNED -> PICKED_UP -> DELIVERED
```

# 5. Bases de données

Chaque microservice possède une base PostgreSQL séparée.

| Service | Base | Utilisateur |
|---|---|---|
| Restaurant Service | `restaurant_db` | `restaurant` |
| Order / Cart Service | `order_db` | `order` |
| Delivery Service | `delivery_db` | `delivery` |
| User Service | `user_db` | `user` |

Cette séparation respecte le principe « database per service » : un service ne lit pas directement les tables d'un autre service.

La persistance utilise Spring Data JPA et `ddl-auto=update` en environnement de démonstration.

# 6. Flux complet d'une commande

## Étape 1 : inscription

Le client envoie son email et son mot de passe au User Service. Le mot de passe est haché et un JWT est retourné.

## Étape 2 : consultation du catalogue

Le client demande les restaurants et les repas via l'API Gateway. La Gateway route les appels vers le Restaurant Service.

## Étape 3 : création du panier

Le client crée un panier associé à un restaurant. Le panier contient les repas et les quantités.

## Étape 4 : ajout d'un repas

Le service de commande appelle le Restaurant Service afin de vérifier :

- que le repas existe ;
- que le prix est valide ;
- que le repas est disponible ;
- que le restaurant est compatible avec le panier.

## Étape 5 : checkout

Le service recalcule tous les prix côté serveur. Il ne fait jamais confiance au total envoyé par le client.

La commande est créée avec un instantané du nom, du prix et de la quantité du repas.

## Étape 6 : livraison

Une livraison est associée à la commande et à un livreur disponible. Son statut peut ensuite évoluer jusqu'à `DELIVERED`.

# 7. Cycle de commande

```text
CREATED -> CONFIRMED -> PREPARING -> READY -> PICKED_UP -> DELIVERED
   |          |            |          |
   +----------+------------+----------+----> CANCELLED
```

Le statut est piloté par les services métier. Le client ne doit pas pouvoir modifier arbitrairement une commande appartenant à un autre utilisateur.

# 8. Docker Compose

La commande unique de démarrage est :

```bash
docker compose up --build
```

Le fichier compose démarre :

- 1 serveur Eureka ;
- 1 API Gateway ;
- 4 microservices ;
- 4 bases PostgreSQL ;
- 1 réseau Docker commun ;
- 4 volumes persistants.

Les bases possèdent des healthchecks PostgreSQL. Les services attendent que leur base soit saine avant de démarrer.

Les Dockerfiles utilisent deux étapes :

1. une image Maven pour compiler l'application ;
2. une image JRE Alpine légère pour exécuter le jar.

# 9. Configuration

Les paramètres sont fournis par variables d'environnement :

- `SERVER_PORT`
- `DB_URL`
- `DB_USERNAME`
- `DB_PASSWORD`
- `DDL_AUTO`
- `JWT_SECRET`
- `CATALOG_SERVICE_URL`
- `DELIVERY_SERVICE_URL`

Les identifiants présents dans Compose sont uniquement des valeurs de développement. En production, ils doivent être remplacés par des secrets Docker ou un gestionnaire de secrets.

# 10. URLs utiles

| Élément | URL |
|---|---|
| API Gateway | `http://localhost:8088` |
| Eureka | `http://localhost:8761` |
| Health Gateway | `http://localhost:8088/actuator/health` |
| Swagger Restaurant | `http://localhost:8088/swagger-ui/index.html` |
| Swagger direct Order | service interne `product-catalog-service:8080/swagger-ui/index.html` |

# 11. Exemple d'utilisation

```bash
curl -X POST http://localhost:8088/api/auth/register \
  -H 'Content-Type: application/json' \
  -d '{"email":"client@example.com","password":"password123","role":"CLIENT"}'

curl -X POST http://localhost:8088/api/restaurants \
  -H 'Content-Type: application/json' \
  -d '{"name":"Chez Java","address":"1 rue Spring","phone":"0102030405","open":true}'

curl -X POST http://localhost:8088/api/restaurants/1/meals \
  -H 'Content-Type: application/json' \
  -d '{"name":"Pizza JVM","description":"Tomate et fromage","price":12.50,"available":true,"restaurantId":1}'

curl -X POST http://localhost:8088/api/v1/carts/current \
  -H 'X-Customer-Id: 00000000-0000-0000-0000-000000000010' \
  -H 'Content-Type: application/json' \
  -d '{"restaurantId":"00000000-0000-0000-0000-000000000001"}'

curl -X POST http://localhost:8088/api/v1/carts/current/items \
  -H 'X-Customer-Id: 00000000-0000-0000-0000-000000000010' \
  -H 'Content-Type: application/json' \
  -d '{"variantId":"00000000-0000-0000-0000-000000000001","quantity":2}'

curl -X POST http://localhost:8088/api/v1/orders/checkout \
  -H 'X-Customer-Id: 00000000-0000-0000-0000-000000000010' \
  -H 'Content-Type: application/json' \
  -d '{"deliveryAddress":"10 avenue Docker","customerPhone":"0600000000"}'
```

# 12. Technologies utilisées

- Java 17
- Spring Boot 3.5
- Spring Web
- Spring Data JPA / Hibernate
- PostgreSQL
- Bean Validation
- Lombok
- Spring Cloud Gateway
- Eureka
- JWT
- OpenAPI / Swagger
- Maven
- Docker Compose
- JUnit 5 et Mockito

# 13. Résumé

Le client ne communique qu'avec l'API Gateway. La Gateway route les requêtes vers les services spécialisés. Chaque service possède ses propres données. Le panier et la commande vérifient le catalogue, puis le Delivery Service prend en charge l'affectation et le suivi du livreur. Docker Compose assemble toute l'architecture avec une seule commande.
