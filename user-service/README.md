# CampusBook — User Service

Spring Boot 4.2.0, Java 21, Maven, PostgreSQL. Port **8081**, base URL `http://localhost:8081/api`.

Inscription, connexion, profils (Étudiant, Professeur, Administrateur) et émission du token utilisé par le frontend et par le Reservation Service.

## Endpoints

Base : `http://localhost:8081/api`

| Méthode | Route | Accès | Rôle |
|---|---|---|---|
| POST | `/auth/register` | public | Créer un compte |
| POST | `/auth/login` | public | Se connecter, renvoie `{ token, user }` |
| GET | `/users/me` | token | Utilisateur connecté (utilisé par le frontend et le Reservation Service) |
| GET | `/users/{id}` | token | Un utilisateur |
| GET | `/users` | ADMIN | Tous les utilisateurs |
| PATCH | `/users/{id}/role` | ADMIN | Changer le rôle : `{ "role": "Professeur" }` |
| DELETE | `/users/{id}` | ADMIN | Supprimer un compte |
| GET | `/health` | public | `{ "status": "UP" }`, ou 503 `DOWN` si la base est injoignable |

### Inscription — ce que le frontend envoie

```json
{ "firstName": "Amine", "lastName": "Kabbaj", "email": "amine.kabbaj@edu.uiz.ac.ma", "password": "Secret123!", "role": "Étudiant" }
```

`role` : `"Étudiant"` ou `"Professeur"` (les codes `STUDENT` / `PROFESSOR` sont aussi acceptés). `"Administrateur"` est refusé.
Réponse `201` : l'objet utilisateur.

### Connexion

```json
{ "email": "amine.kabbaj@edu.uiz.ac.ma", "password": "Secret123!" }
```

Réponse `200` (le frontend la stocke comme session) :

```json
{
  "token": "eyJhbGciOiJIUzI1NiJ9...",
  "tokenType": "Bearer",
  "expiresIn": 3600,
  "user": {
    "id": "3f2b8c1e-5d1a-4c7e-9a52-1b0f6d2e8a11",
    "firstName": "Amine",
    "lastName": "Kabbaj",
    "email": "amine.kabbaj@edu.uiz.ac.ma",
    "role": "Étudiant",
    "createdAt": "2026-12-12T10:15:30Z"
  }
}
```

Requêtes protégées : header `Authorization: Bearer <token>`. Le token est un JWT signé (HS256) valable 1 heure ; pour les autres services il est opaque : ils appellent `GET /users/me` pour savoir qui est connecté (c'est ce que fait déjà le Reservation Service).

### Erreurs

Toutes les erreurs ont un champ `message` (affiché par le frontend, comme pour le Reservation Service) et un `code` stable :

```json
{ "status": 409, "code": "EMAIL_ALREADY_USED", "message": "Un compte existe déjà pour amine.kabbaj@edu.uiz.ac.ma." }
```

| Statut | `code` |
|---|---|
| 400 | `VALIDATION_FAILED` (+ `fieldErrors` champ → message), `MALFORMED_REQUEST`, `ROLE_NOT_ALLOWED`, `CANNOT_MODIFY_SELF`, `INVALID_PARAMETER` |
| 401 | `INVALID_CREDENTIALS` (login), `UNAUTHORIZED` (token absent ou expiré) |
| 403 | `FORBIDDEN` (rôle insuffisant) |
| 404 | `USER_NOT_FOUND` |
| 409 | `EMAIL_ALREADY_USED` |

## Prérequis

- JDK 21
- Docker Desktop, ou rien du tout pour le profil `local` (base H2 en mémoire)

Commandes pour **Windows CMD**, depuis le dossier `user-service`.

## Tester

```bat
mvnw.cmd clean verify
```

Les tests utilisent H2 en mémoire : ni PostgreSQL ni Docker nécessaires.

## Lancer sans Docker (profil local)

```bat
mvnw.cmd spring-boot:run "-Dspring-boot.run.profiles=local"
```

Base H2 en mémoire (vidée à l'arrêt). Compte admin créé automatiquement : `admin@uiz.ac.ma` / `Admin12345`. **Développement uniquement.**

## Lancer avec Docker

```bat
copy .env.example .env
```

Modifier `DB_PASSWORD`, `JWT_SECRET` et `ADMIN_PASSWORD` dans `.env`, puis :

```bat
docker compose up --build
```

Le service écoute sur `127.0.0.1:8081`. Le Reservation Service (lancé avec son propre docker-compose) le joint via `http://host.docker.internal:8081/api`.

## Variables

| Variable | Défaut |
|---|---|
| `DB_URL` | `jdbc:postgresql://localhost:5432/user_db` |
| `DB_USERNAME` | `user_service` |
| `DB_PASSWORD` | aucun, obligatoire |
| `JWT_SECRET` | aucun, obligatoire (≥ 32 caractères) |
| `JWT_EXPIRATION` | `1h` |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` | vide (pas de compte admin) |
| `CORS_ALLOWED_ORIGINS` | `http://localhost:5173,http://localhost:4173` |

## Structure

```
src/main/java/com/campusbook/user/
├── HealthController.java   GET /api/health
├── user/                   entité User, Role, repository, service, controllers, dto/
├── security/               JWT (émission + vérification), BCrypt, CORS, règles d'accès
└── error/                  format d'erreur commun (message + code)
```
