# CampusBook – API Contract

## 1. Project Overview

CampusBook is a University Resources Booking Platform based on a microservices architecture.

The project contains four microservices:

- User Service
- Resource Service
- Reservation Service
- Notification Service

Frontend: React  
Backend: Spring Boot  
Database: PostgreSQL  
Communication: REST API

## 2. General Rules

All team members must follow these rules:

- Use REST APIs for communication.
- Exchange data using JSON.
- Use consistent endpoint names and HTTP methods.
- Do not modify another member's microservice without agreement.
- Do not commit passwords, tokens, or database credentials.
- Coordinate before changing shared files or API contracts.

## 3. User Service

| Method | Endpoint | Description |
|---|---|---|
| POST | /auth/register | Register a user |
| POST | /auth/login | Authenticate a user |
| GET | /users/me | Get current user |

Internal endpoint used by Reservation Service:

| Method | Endpoint | Description |
|---|---|---|
| GET | /api/users/me | Retrieve authenticated user information |

Expected response and authentication details must be confirmed by the User Service owner.

## 4. Resource Service

| Method | Endpoint | Description |
|---|---|---|
| GET | /resources?date= | Get available resources for a date |
| GET | /resources/{id}?date= | Get resource details for a date |

The Resource Service owner must confirm the exact request and response JSON structures.

## 5. Reservation Service

### Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | /reservations/me | Get current user's reservations |
| POST | /reservations | Create a reservation |
| PATCH | /reservations/{id}/cancel | Cancel a reservation |

### Create Reservation – Request Body

```json
{
  "resourceId": 1,
  "resourceName": "Study Room A",
  "location": "Building A",
  "date": "2026-12-10",
  "start": 540,
  "end": 660
}
```

**Important:**
- `start` and `end` represent minutes since midnight.
- Example: 540 = 09:00.
- `end` must be greater than `start`.
- Overlapping reservations must be rejected.

### Error Handling

If a reservation overlaps with an existing reservation, the service must return:

HTTP 409 – Conflict

The Reservation Service validates reservation conflicts and stores resource information.

## 6. Notification Service

| Method | Endpoint | Description |
|---|---|---|
| GET | /notifications?reservationIds=a,b | Get notifications for reservations |

The notification triggering mechanism and internal communication contract are **TODO – to be agreed upon by the team**.

## 7. Health Checks

Each microservice must expose a health endpoint.

Proposed endpoint:

```http
GET /health
```

The exact route prefix must be confirmed by each service owner. For example, Reservation Service currently exposes:

```http
GET /api/health
```

## 8. Authentication

Protected endpoints must use the agreed authentication mechanism.

Development authentication currently uses:

```http
Authorization: Bearer dev:email
```

This is for development/testing only and must not be used in production.

The final authentication format must be confirmed by the User Service owner and the team.

## 9. Integration Rules

- Each member works in their own microservice folder.
- Each service must have its own configuration and database settings.
- Service ports must not conflict.
- Before pushing code, run tests.
- Pull the latest changes before starting work.
- Do not use `git push --force`.
- Inform the team before changing an endpoint or JSON structure.

## 10. Items to Confirm

The team must agree on the following:

1. Final API prefixes (`/api` or no prefix).
2. Exact JSON response structures for User and Resource Services.
3. Authentication format and token validation.
4. Notification triggering and communication mechanism.
5. Final service ports and Docker Compose configuration.

**This document is the shared API reference for all CampusBook team members.**