# Dar Tabkha — V2

Frontend de commande multi-restaurants pour les microservices « Dar Tabkha ». Une seule adresse pour découvrir des maisons marocaines, composer un panier, payer en simulation et suivre sa livraison en direct.

Projet React 18 + Vite, sans bibliothèque UI lourde (`react-router-dom` uniquement). L'interface est bilingue français / arabe (RTL), responsive et pensée mobile d'abord.

---

## Démarrage rapide

```bash
cd resto-maroc
npm install
npm run dev
```

Ouvrir **http://localhost:3000**.

Par défaut, le frontend utilise l'API Gateway sur `http://localhost:8088`. Le backend doit donc être démarré. Pour utiliser les données simulées sans backend, activez explicitement le mode démo avec `VITE_USE_MOCK=true`.

### Démarrer le frontend et le backend avec Docker Compose

Depuis la racine du projet :

```bash
docker compose up --build
```

Ouvrir **http://localhost:3000**. Compose construit le frontend avec `VITE_USE_MOCK=false` et `VITE_API_URL=http://localhost:8088` par défaut ; le navigateur contacte donc l'API Gateway publiée sur le port 8088.

Le restaurant-service crée son schéma puis rejoue `restaurant/src/main/resources/data.sql` à chaque démarrage. Le jeu de données (5 maisons, 30 plats) est ainsi disponible même sur un volume PostgreSQL neuf, sans écraser les lignes existantes.

Pour utiliser le frontend en mode démo dans Docker, lancer :

```bash
VITE_USE_MOCK=true docker compose up --build
```

Sous PowerShell, utiliser `$env:VITE_USE_MOCK="true"; docker compose up --build`.

### Compte de démonstration

| Champ | Valeur |
| --- | --- |
| Email | `client@dartabkha.ma` |
| Mot de passe | `saveurs123` |

Ce compte est préchargé dans le stockage local du mode démo. En mode connecté, il n'existe pas automatiquement : créez-le via « S'inscrire » (les mêmes identifiants fonctionnent) ou utilisez un compte personnel. Le bouton « Remplir les accès démo » de la page de connexion renseigne les champs automatiquement.

### Scripts

| Commande | Rôle |
| --- | --- |
| `npm run dev` | Serveur Vite sur le port 3000 |
| `npm run build` | Build de production dans `dist/` |
| `npm run preview` | Prévisualisation du build (port 3000) |

---

## Brancher la gateway

Pour utiliser le backend en local avec Vite, copier `.env.example` vers `.env` :

```dotenv
VITE_API_URL=http://localhost:8088
VITE_USE_MOCK=false
```

Redémarrer Vite après toute modification du `.env`. Sans fichier `.env`, le frontend utilise également le backend par défaut.

- Le frontend cible directement la gateway (`http://localhost:8088`) : aucune réécriture d'URL n'est faite par Vite.
- Le port 3000 correspond à l'origine CORS autorisée par la configuration Spring Cloud Gateway du projet.
- Le mode démo s’active uniquement avec `VITE_USE_MOCK=true`.

### Endpoints consommés

| Méthode | Endpoint gateway | Service |
| --- | --- | --- |
| `POST` | `/api/auth/login` | user-service |
| `POST` | `/api/auth/register` | user-service |
| `GET` | `/api/restaurants` | restaurant-service |
| `GET` | `/api/restaurants/{id}` | restaurant-service |
| `GET` | `/api/restaurants/{id}/meals` | restaurant-service |
| `DELETE` | `/api/v1/carts/current/items` | product-catalog-service |
| `POST` | `/api/v1/carts/current` | product-catalog-service |
| `POST` | `/api/v1/carts/current/items` | product-catalog-service |
| `POST` | `/api/v1/orders/checkout` | product-catalog-service |
| `GET` | `/api/v1/orders` | product-catalog-service |
| `GET` | `/api/v1/orders/{orderId}` | product-catalog-service |
| `PATCH` | `/api/v1/orders/{orderId}/status` | product-catalog-service |
| `GET` | `/api/deliveries` | delivery-service |
| `GET` | `/api/drivers/{driverId}` | delivery-service |

Le JWT est envoyé dans `Authorization: Bearer <token>`. Les appels panier/commande ajoutent aussi `X-Customer-Id: <userId>`, attendu par le service historique.

---

## Parcours fonctionnel

1. **Accueil** — hero éditorial, présentation du projet, recherche par nom et filtre par ville, cartes restaurants avec statut ouvert/fermé.
2. **Carte du restaurant** — deux vues :
   - **Sélecteur** : un plat à la fois, molette / flèches / balayage, changement de thème progressif selon le plat, vignettes de navigation.
   - **Grille** : toute la carte en un regard, ajout direct.
3. **Panier** — un seul restaurant par panier. En cas de changement de maison, une boîte de dialogue propose de vider le panier. Animation « vol vers le panier » (désactivée si `prefers-reduced-motion`).
4. **Connexion / inscription** — validation des champs, redirection après connexion, gestion de l'expiration JWT.
5. **Commande** — adresse et téléphone, paiement explicitement simulé, création via le catalogue puis passage au statut `PAID`.
6. **Suivi** — rafraîchissement automatique toutes les 10 secondes, frise d'avancement, livreur simulé en démo, adresse et récapitulatif.
7. **Historique** — commandes de l'utilisateur, statut, total, accès au suivi.

### Statuts de commande

Le contrat cible manipule cinq étapes :

```text
CREATED → PAID → PREPARING → OUT_FOR_DELIVERY → DELIVERED
```

Les statuts historiques du backend sont normalisés à l'affichage :

| Backend | Interface |
| --- | --- |
| `PENDING` | `CREATED` |
| `CONFIRMED` | `PAID` |
| `PREPARING` | `PREPARING` |
| `READY_FOR_PICKUP` | `OUT_FOR_DELIVERY` |
| `COMPLETED` | `DELIVERED` |
| `CANCELLED` | `CANCELLED` |

Lors de la simulation de paiement, le frontend envoie `PAID`. Si le backend actuel refuse ce statut (`400/409/422`), il retente avec `CONFIRMED`, son équivalent historique.

### Panier et catalogue

Le product-catalog-service historique attend des UUID déterministes dérivés des identifiants SQL du restaurant-service :

```text
id SQL 1 → 00000000-0000-0000-0000-000000000001
```

La conversion est centralisée dans `src/utils/catalogUuid.js` (`toCatalogUuid` / `fromCatalogUuid`) et réutilisée pour les restaurants comme pour les plats.

Séquence d'achat réelle :

1. `DELETE /api/v1/carts/current/items` pour repartir d'un panier propre.
2. `POST /api/v1/carts/current` avec `{ restaurantId: <uuid> }`.
3. `POST /api/v1/carts/current/items` avec `{ variantId: <uuid>, quantity }` pour chaque plat.
4. `POST /api/v1/orders/checkout` avec `{ deliveryAddress, customerPhone }`.
5. `PATCH /api/v1/orders/{id}/status` avec `{ status: "PAID" }`.

Les réponses de commande exposent `restaurantId` et `restaurantName`, ce qui permet à l'historique et au suivi d'afficher la maison sans appel supplémentaire.

---

## Mode démonstration

- Données statiques dans `src/data/demo.js` : 4 maisons, 14 plats, photos locales dans `public/images/` (Unsplash).
- Photos servies en local pour fonctionner hors ligne ; dimensions fixes, `loading="lazy"`, `object-fit: cover`, repli visuel si l'image est absente ou cassée.
- Comptes et commandes stockés dans `localStorage` (`dartabkha.*`).
- Les nouvelles commandes progressent selon le temps écoulé après le paiement simulé : préparation après ~20 s, livraison après ~55 s, livrée après ~95 s.
- Deux commandes d'exemple sont créées au premier lancement (une livrée, une en préparation).
- Livreur simulé : Yassine El Amrani, affiché à partir du statut « en livraison ».
- Aucun paiement réel, aucune donnée bancaire demandée.

### Réinitialiser la démo

Dans la console du navigateur :

```js
localStorage.clear()
location.reload()
```

---

## Accessibilité et direction artistique

- Palette terre cuite, bleu majorelle, menthe, safran et crème chaude.
- Motifs zellige et arabesques en SVG décoratifs, cadres en arc outrepassé.
- Typographies : **Schibsted Grotesk** (interface), **Fraunces** (titres), **IBM Plex Sans Arabic** (arabe).
- Focus clavier visible, cibles tactiles ≥ 40 px, contrastes AA, libellés ARIA, alternatives textuelles aux images.
- `prefers-reduced-motion` désactive les animations non essentielles.
- Bascule FR / العربية dans le pied de page ; `dir="rtl"` et police arabe appliqués automatiquement.
- Copies chaleureuses en français ; « Bssaha » utilisé avec discrétion.

---

## Structure

```text
resto-maroc/
├─ public/images/           Photos de démonstration locales
├─ src/
│  ├─ api/                  Client fetch + modules auth, restaurants, catalogue, livraison
│  ├─ components/           Cartes, frise, protection de route, UI, layout
│  ├─ context/              Auth, panier, langue, notifications
│  ├─ data/                 Données de démo et dictionnaire FR/AR
│  ├─ pages/                Accueil, restaurant, panier, commandes, suivi, auth, légales, 404
│  ├─ styles/               CSS par domaine (tokens, layout, pages…)
│  ├─ utils/                UUID catalogue, statuts, formats, stockage, présentation
│  ├─ App.jsx
│  └─ main.jsx
├─ .env.example
├─ Dockerfile
├─ nginx.conf
├─ index.html
└─ vite.config.js
```

---

## Contrat backend : champs et correctifs attendus

Le frontend V2 est prêt pour le contrat cible, mais le backend actuel doit être complété sur les points suivants.

### 1. Champs média et ville

Ajouter au moins :

```java
// Meal
private String imageUrl;     // URL absolue ou chemin servi par le restaurant-service
private String category;     // facultatif, améliore la carte
```

```java
// Restaurant
private String imageUrl;
private String city;
private String cuisine;      // facultatif
private String tagline;      // facultatif
private String deliveryTime; // facultatif, ex. "35–45 min"
```

Sans `Meal.imageUrl`, l'interface utilise un repli visuel propre (emoji + motif), mais la démonstration réelle perd l'essentiel de son impact visuel.

### 2. Alignement des UUID du catalogue (corrigé)

`CatalogCompatibilityController` expose désormais les mêmes UUID déterministes que le frontend et le panier :

```java
// id SQL 1 → 00000000-0000-0000-0000-000000000001
UUID.fromString("00000000-0000-0000-0000-%012d".formatted(id))
```

Les vues `/api/v1/restaurants/{id}` et `/api/v1/variants/{id}` renvoient donc des identifiants compatibles avec `POST /api/v1/carts/current` et `POST /api/v1/carts/current/items`.

Le champ `variantName` de la vue variante est renseigné avec `"Standard"` : il est obligatoire dans `order_items` et son absence faisait échouer le checkout en `500`.

### 3. Livraison par UUID de commande

Le delivery-service historique utilise un `Long orderId`. Le frontend manipule l'UUID de commande renvoyé par le catalogue.

**Correctif attendu** :

- `GET /api/deliveries/order/{orderUuid}` (ou un filtre `?orderUuid=...`) ;
- exposer `driverId`, `driverName`, `driverPhone` ou un objet `driver` dans la réponse ;
- accepter l'UUID de commande dans les créations de livraison.

En attendant, le frontend appelle `GET /api/deliveries` et tente une correspondance souple ; si l'information manque, il n'invente aucun livreur.

### 4. Paiement simulé

Le backend n'a pas d'endpoint de paiement. Le frontend utilise `PATCH /api/v1/orders/{id}/status` avec `PAID`, puis `CONFIRMED` en repli. Pour un contrat propre, prévoir un statut `PAID` officiel ou un endpoint dédié :

```http
POST /api/v1/orders/{id}/pay
```

### 5. Authentification

La réponse actuelle `{ token, userId, role }` fonctionne, mais l'email et le nom affichés sont déduits du JWT ou de la requête. Ajouter `email` et éventuellement `name` à la réponse de login simplifierait l'en-tête de compte.

---

## Limites connues

- Paiement volontairement simulé : aucune intégration bancaire.
- Les commandes de démonstration sont locales au navigateur.
- Le suivi automatique est actif tant que l'onglet est visible ; il s'arrête pour les commandes livrées ou annulées.
- Les documents de confiance (HACCP, ONSSA, registre de commerce) sont des emplacements explicitement identifiés à remplacer ; aucun label réel n'est affiché.
- Les photographies proviennent d'Unsplash et servent uniquement à la démonstration.

---

## Licence et crédits

Projet de démonstration pédagogique. Photographies : [Unsplash](https://unsplash.com). Polices : Google Fonts (Schibsted Grotesk, Fraunces, IBM Plex Sans Arabic).
