# KanbanFlow — Mini Tableau Kanban Full Stack

## 1. Présentation du projet

**KanbanFlow** est une application web Full Stack de gestion de tâches de type Kanban, réalisée dans le cadre d'un test technique. Elle permet à une équipe d'organiser, prioriser, assigner et suivre ses tâches à travers trois colonnes (**À faire**, **En cours**, **Terminé**) avec persistance réelle en base de données, mises à jour optimistes et gestion d'erreurs complète.

---

## 2. Fonctionnalités

- **Tableau Kanban à 3 colonnes** : *À faire* (`TODO`), *En cours* (`IN_PROGRESS`), *Terminé* (`DONE`) avec compteurs dynamiques.
- **CRUD complet sur les tâches** : création, consultation, modification, suppression avec modale de confirmation dédiée (sans `window.alert`/`confirm`).
- **Changement de statut optimiste** : mise à jour instantanée de l'interface suivie de la synchronisation API, avec **rollback automatique** et notification d'erreur en cas d'échec réseau ou serveur.
- **Assignation d'équipe** : attribution ou retrait d'un membre directement depuis la carte ou depuis la modale d'édition.
- **Filtres & recherche en temps réel** : recherche par titre/description, filtre par utilisateur assigné (ou tâches non assignées), et vue *Mes tâches* calculés via des sélecteurs Zustand sans duplication de liste.
- **Navigation complète** : *Tableau de bord*, *Mes tâches*, *Membres de l'équipe* (avec répartition de charge et lien direct vers le tableau filtré) et *Infos de l'application* (état live `GET /health`).
- **États d'interface complets** : squelettes de chargement, bannière d'erreur avec bouton *Réessayer*, empty states par colonne, validation de formulaire côté client, notifications toast succès/erreur et responsive Desktop / Tablette / Mobile.

---

## 3. Technologies utilisées

### Frontend (`apps/frontend`)
- **Next.js 15** (App Router) & **React 19**
- **TypeScript**
- **Zustand 5** (gestion d'état globale, sélecteurs purs et optimistic updates)
- **Tailwind CSS 4**
- **Lucide React** (icônes)
- **Jest** & **React Testing Library**

### Backend (`apps/backend`)
- **NestJS 11** & **TypeScript**
- **Prisma ORM 6** & **SQLite**
- **class-validator** & **class-transformer** (validation stricte des DTOs)
- **@nestjs/config** (gestion des variables d'environnement)
- **Jest** & **Supertest** (tests unitaires et E2E)

---

## 4. Architecture du projet

L'application suit une architecture monorepo claire séparant nettement les responsabilités :

- **Frontend (`http://localhost:3000`)** : gère le rendu UI, la validation côté client, l'état centralisé dans Zustand et la communication HTTP typée via `src/services/api.ts`.
- **Backend (`http://localhost:3001`)** : expose une API REST modulaire (`HealthModule`, `UsersModule`, `TasksModule`, `PrismaModule`), protège les entrées via un `ValidationPipe` global (`whitelist`, `forbidNonWhitelisted`, `transform`) et normalise les erreurs HTTP/Prisma via `AllExceptionsFilter`.
- **Base de données (SQLite + Prisma)** : stocke les entités `User` et `Task` liées par une relation `1-N` optionnelle (`onDelete: SetNull`) avec index sur `status` et `assigneeId`.

### Endpoints REST exposés

| Méthode | Route | Description | Codes HTTP |
| :--- | :--- | :--- | :--- |
| `GET` | `/health` | Vérification de santé (`{"status":"ok","ref":"mangue-42"}`) | `200` |
| `GET` | `/users` | Liste des membres disponibles | `200` |
| `GET` | `/tasks` | Liste des tâches (filtres `?status=`, `?assigneeId=`, `?search=`) | `200`, `400` |
| `GET` | `/tasks/:id` | Détail d'une tâche | `200`, `404` |
| `POST` | `/tasks` | Création d'une tâche | `201`, `400`, `404` |
| `PATCH` | `/tasks/:id` | Modification d'une tâche | `200`, `400`, `404` |
| `PATCH` | `/tasks/:id/status` | Changement de statut | `200`, `400`, `404` |
| `PATCH` | `/tasks/:id/assign` | Attribution ou retrait d'un utilisateur (`assigneeId: string \| null`) | `200`, `400`, `404` |
| `DELETE` | `/tasks/:id` | Suppression d'une tâche | `204`, `404` |

---

## 5. Structure des dossiers

```text
.
├── apps/
│   ├── backend/
│   │   ├── prisma/
│   │   │   ├── migrations/
│   │   │   ├── schema.prisma
│   │   │   └── seed.ts
│   │   ├── src/
│   │   │   ├── common/filters/http-exception.filter.ts
│   │   │   ├── health/
│   │   │   ├── prisma/
│   │   │   ├── tasks/
│   │   │   │   └── dto/
│   │   │   ├── users/
│   │   │   ├── app.module.ts
│   │   │   └── main.ts
│   │   ├── test/tasks.e2e-spec.ts
│   │   └── .env.example
│   └── frontend/
│       ├── src/
│       │   ├── app/
│       │   ├── components/
│       │   │   ├── kanban/
│       │   │   ├── layout/
│       │   │   ├── tasks/
│       │   │   └── ui/
│       │   ├── hooks/
│       │   ├── lib/
│       │   ├── services/
│       │   ├── store/
│       │   └── types/
│       ├── jest.config.mjs
│       └── .env.example
├── .gitignore
└── README.md
```

---

## 6. Installation complète

### Prérequis
- **Node.js** `>= 20` (développé et testé sur Node `v22.23.1`)
- **npm** `>= 10`

### Installation des dépendances

```bash
# 1. Installer le backend
cd apps/backend
npm install

# 2. Installer le frontend
cd ../frontend
npm install
```

---

## 7. Configuration des variables d'environnement

Copier les fichiers `.env.example` dans chaque application (les fichiers `.env` et `.env.local` réels ne sont jamais versionnés) :

### Backend (`apps/backend/.env`)
```env
PORT=3001
DATABASE_URL="file:./dev.db"
CORS_ORIGIN="http://localhost:3000"
```

### Frontend (`apps/frontend/.env.local`)
```env
NEXT_PUBLIC_API_URL=http://localhost:3001
```

---

## 8. Commandes de lancement frontend et backend

Ouvrir deux terminaux distincts :

### Terminal 1 — Backend NestJS (port `3001`)
```bash
cd apps/backend
npm run start:dev
```

### Terminal 2 — Frontend Next.js (port `3000`)
```bash
cd apps/frontend
npm run dev
```

L'application est ensuite accessible sur `http://localhost:3000` et l'API sur `http://localhost:3001` (health check : `http://localhost:3001/health`).

---

## 9. Configuration et migration Prisma

Depuis `apps/backend` :

```bash
# Générer le client Prisma
npm run prisma:generate

# Appliquer les migrations et créer la base SQLite locale
npx prisma migrate dev --name init
```

---

## 10. Initialisation des données (Seed)

Le script `apps/backend/prisma/seed.ts` est **idempotent** (`upsert` sur les utilisateurs et insertion des tâches de démonstration uniquement si la table est vide). Il crée **4 membres d'équipe** et **6 tâches initiales** réparties sur les 3 colonnes.

```bash
cd apps/backend
npm run prisma:seed
```

---

## 11. Commandes de tests

### Backend (Jest + Supertest)
```bash
cd apps/backend
npm test           # Tests unitaires (3 suites, 9 tests)
npm run test:e2e   # Tests end-to-end Supertest (2 suites, 6 tests)
npm run lint       # Vérification ESLint
```

### Frontend (Jest + React Testing Library)
```bash
cd apps/frontend
npm test           # Tests store Zustand + composants RTL (4 suites, 7 tests)
npm run lint       # Vérification ESLint
```

---

## 12. Justification des choix techniques

- **Prisma 6 + SQLite** : démarrage immédiat en local sans dépendance Docker/PostgreSQL tout en conservant un schéma strictement typé, des migrations versionnées et une migration triviale vers PostgreSQL (changement du `provider` et de `DATABASE_URL`).
- **Zustand avec sélecteurs purs** : évite les re-rendus globaux de React Context API, garde une source de vérité unique (`tasks`) sans stocker une copie dupliquée des tâches filtrées, et rend les actions asynchrones (dont le rollback optimiste) directement testables unitairement.
- **DTOs + `ValidationPipe` global + `AllExceptionsFilter`** : valide et nettoie toutes les requêtes entrantes avant la couche métier, protège contre les champs non autorisés (`forbidNonWhitelisted`) et garantit des réponses d'erreur JSON homogènes.
- **Next.js App Router + Tailwind CSS** : architecture moderne orientée composants, séparation propre entre layout serveur et interactivité client, et design SaaS cohérent fidèle à la palette imposée.

---

## 13. Utilisation de l'IA

Une assistance par IA (Antigravity / Gemini) a été utilisée pour accélérer l'échafaudage du monorepo, la rédaction structurée des modules NestJS, des composants React/Tailwind, des tests et de la documentation. Chaque phase a été validée étape par étape avec contrôle humain, exécution réelle des builds, linters, tests unitaires, tests E2E et vérifications fonctionnelles sur les serveurs locaux.

---

## 14. Ce qui aurait été amélioré avec plus de temps

- **Drag & Drop accessible** (ex. `@dnd-kit/core`) en complément du sélecteur de statut sur chaque carte.
- **Pagination et tri avancé** côté API (`priority`, `createdAt`) pour des tableaux contenant plusieurs centaines de tâches.
- **Authentification JWT** réelle pour sécuriser l'API et relier automatiquement la vue *Mes tâches* à l'utilisateur connecté.
- **Tests E2E navigateur (Playwright)** couvrant les scénarios utilisateurs complets en plus de Supertest et React Testing Library.
- **Base PostgreSQL + Docker Compose** pour un déploiement proche de la production.

---

## 15. Temps réellement consacré au développement

Environ **35 minutes** de développement continu, vérifications et corrections comprises (de l'analyse initiale et l'installation du monorepo jusqu'aux tests, correction du sélecteur Zustand SSR/React 19, vérifications live et finalisation du README).
