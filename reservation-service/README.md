# CampusBook — Reservation Service

Spring Boot 4.2.0, Java 21, Maven, PostgreSQL. Port **8083**, base URL `http://localhost:8083/api`.

## Project structure

```
src/main/java/com/campusbook/reservation/
├── controller/   REST endpoints (reservations, health)
├── service/      business rules, booking lock
├── repository/   Spring Data JPA, overlap query
├── entity/       Reservation, ReservationStatus
├── dto/          request, response and error bodies
├── exception/    exceptions and global handler
├── auth/         replaceable current-user component
└── config/       CORS, argument resolver
```

## Requirements

- JDK 21 (`java -version`, and `JAVA_HOME` pointing to it)
- PostgreSQL 14 or later, or Docker Desktop
- Internet access on the first build (Maven downloads dependencies)

All commands below are for **Windows CMD**, from the project folder.

## Configure PostgreSQL

```bat
psql -U postgres -c "CREATE USER reservation_user WITH PASSWORD 'change-me';"
psql -U postgres -c "CREATE DATABASE reservation_db OWNER reservation_user;"
```

If `psql` is not found, use its full path, e.g. `"C:\Program Files\PostgreSQL\16\bin\psql.exe"`.

| Variable | Default |
|---|---|
| `DB_URL` | `jdbc:postgresql://localhost:5432/reservation_db` |
| `DB_USERNAME` | `reservation_user` |
| `DB_PASSWORD` | none, required |
| `DB_DDL_AUTO` | `update` |
| `USER_SERVICE_URL` | `http://localhost:8081/api` |
| `CORS_ALLOWED_ORIGINS` | `http://localhost:5173,http://localhost:4173` |
| `APP_AUTH_MODE` | `user-service` |

The configuration itself is in `src/main/resources/application.properties`.

## Build, test, run

```bat
mvnw.cmd clean verify
```

Tests use an in-memory H2 database, so PostgreSQL is not needed for them.

Run with development authentication (while User Service does not exist):

```bat
set "DB_PASSWORD=change-me"
mvnw.cmd spring-boot:run "-Dspring-boot.run.profiles=dev"
```

Run the packaged JAR in normal mode (needs User Service on 8081):

```bat
set "DB_PASSWORD=change-me"
java -jar target\reservation-service-0.0.1-SNAPSHOT.jar
```

Optional concurrency test against a **disposable** PostgreSQL database (its table is dropped):

```bat
psql -U postgres -c "CREATE DATABASE reservation_test OWNER reservation_user;"
set "TEST_DB_URL=jdbc:postgresql://localhost:5432/reservation_test"
set "TEST_DB_USERNAME=reservation_user"
set "TEST_DB_PASSWORD=change-me"
mvnw.cmd test "-Dtest=PostgresConcurrencyTest"
```

## Run with Docker

```bat
copy .env.example .env
notepad .env
docker compose up --build -d
docker compose logs -f reservation-service
docker compose down
```

Set a real `DB_PASSWORD` in `.env`. Set `APP_AUTH_MODE=dev` only for local testing.
`docker compose down -v` also deletes the data.

## Authentication

**Normal mode.** For each request with `Authorization: Bearer <token>`, the service calls
`GET {USER_SERVICE_URL}/users/me` with the same header and uses the returned `email`.
The token is never decoded here.

**Development mode** (`dev` profile). **Not secure:** the token `dev:<email>` is believed as is.
It listens on 127.0.0.1 only and refuses to start with the `prod` profile.

To change the protocol, write another `CurrentUserProvider`.

## API

| Method | Path | Success | Auth |
|---|---|---|---|
| GET | `/api/reservations/me` | 200, array | yes |
| POST | `/api/reservations` | 201, reservation | yes |
| PATCH | `/api/reservations/{id}/cancel` | 200, reservation | yes |
| GET | `/api/health` | 200 `{"status":"UP"}`, 503 if the database is down | no |

Request:

```json
{"resourceId":"1","resourceName":"Salle A","location":"Bloc A","date":"2026-12-10","start":600,"end":660}
```

Response:

```json
{"id":"3f0c8a52-6d1e-4b8a-9a57-0c2f6f1d9e11","resourceId":"1","resourceName":"Salle A",
 "location":"Bloc A","date":"2026-12-10","start":600,"end":660,"quantity":1,"status":"CONFIRMED"}
```

Try it (dev mode):

```bat
curl -i http://localhost:8083/api/health
curl -i -X POST http://localhost:8083/api/reservations -H "Authorization: Bearer dev:amine.k@edu.uiz.ac.ma" -H "Content-Type: application/json" -d "{\"resourceId\":\"1\",\"resourceName\":\"Salle A\",\"location\":\"Bloc A\",\"date\":\"2026-12-10\",\"start\":600,\"end\":660}"
curl -i http://localhost:8083/api/reservations/me -H "Authorization: Bearer dev:amine.k@edu.uiz.ac.ma"
curl -i -X PATCH http://localhost:8083/api/reservations/PASTE-ID-HERE/cancel -H "Authorization: Bearer dev:amine.k@edu.uiz.ac.ma"
```

### Business rules

- `start >= 0`, `end <= 1440`, `start < end` (minutes since midnight).
- Two reservations overlap if `existing.start < new.end AND existing.end > new.start`.
- Only `CONFIRMED` reservations block, whoever owns them. Touching slots are allowed.
- A PostgreSQL advisory lock per resource and day prevents simultaneous double booking.
- `quantity` is always 1. Cancelling twice succeeds.

## Error responses

```json
{"timestamp":"2026-12-09T10:00:00Z","status":409,"error":"Conflict",
 "message":"Ce créneau est déjà réservé pour cette ressource.","path":"/api/reservations","fieldErrors":{}}
```

| Status | When |
|---|---|
| 400 | invalid field, date, JSON or id (`fieldErrors` lists invalid fields) |
| 401 | missing, invalid or expired token |
| 403 | cancelling another user's reservation |
| 404 | unknown reservation or path |
| 405 / 415 | wrong method / content type |
| 409 | overlap with a confirmed reservation |
| 500 | unexpected error (details only in the logs) |
| 503 | User Service unavailable |

## Integration requirements

### User Service (8081)

1. `POST /api/auth/login` returns `{"token":"…","user":{"firstName","lastName","email","role"}}`
   (what the frontend already stores and sends).
2. `GET /api/users/me` with `Authorization: Bearer <token>` returns **200** and JSON containing a
   non-empty, unique, stable `email`.
3. It returns **401** (or 403) for a missing, invalid or expired token.
4. It answers within 3 seconds.

Reservations are linked to the email: if a user's email changes, they must be migrated.

### Resource Service (8082)

- This service trusts `resourceId`, `resourceName` and `location` from the client. It does not check
  that the resource exists, nor opening hours, maximum duration or past dates.
- The frontend gets other users' bookings only from the resource's `booked` array. No endpoint here
  provides them yet; the team must agree on one. Until then a taken slot may look free and the
  booking is refused with 409.

### Notification Service (8084)

This service does not notify it: no contract exists yet. The frontend's own comment expects the
backend to trigger notifications, so the team must define that call.

## Testing from the React frontend

`VITE_USE_MOCKS=false` switches all four services at once, so login and booking screens need the
other services. "Mes réservations" can be tested alone, without changing any source file:

1. Create reservations with the curl commands above.
2. In the frontend folder, create `.env` containing `VITE_USE_MOCKS=false`, then `npm run dev`.
3. In the browser console on `http://localhost:5173`:
   ```js
   localStorage.setItem('campusbook:session', JSON.stringify({token:'dev:amine.k@edu.uiz.ac.ma',
     user:{firstName:'Amine',lastName:'K',email:'amine.k@edu.uiz.ac.ma',role:'Étudiant'}}))
   ```
4. Open `http://localhost:5173/reservations`. The outage banner is expected (no Resource Service).
5. Afterwards, delete `.env` and run `localStorage.clear()`.
