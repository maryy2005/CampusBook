# CampusBook — Frontend

React + Vite frontend of the University Resources Booking Platform (UI in French, as in the prototype).
It runs without a backend, on mock data.

## Run

Requires Node.js 20.19+ or 22.12+.

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # production build in dist/
npm run preview    # serve the build
```

## Screens

| Route | Screen |
|---|---|
| `/connexion`, `/inscription` | Login, registration (registration is not in the prototype) |
| `/ressources` | Catalogue |
| `/ressources/:id?date=YYYY-MM-DD` | Resource details and booking |
| `/reservations` | My reservations |

## What is simulated

- **No real authentication.** Any `@…uiz.ac.ma` address with a non-empty password gets in. Passwords are never stored.
- **No database.** Reservations, session and demo profiles live in `localStorage`.
- **No notification is sent.** A new booking shows "en file d'attente", then "envoyée" a few seconds later.
- **The date is frozen** at 1 December 2026, 08:00, to match the prototype (`VITE_DEMO_NOW`).
- The route guard is cosmetic: the backend must enforce access.

## Demo scenario

1. Log in with `amine.k@edu.uiz.ac.ma` and any password.
2. Open **Salle B12** and confirm the suggested 10:00 slot. "Mes réservations" now matches the prototype.
3. Click the **"4/4 services en ligne"** pill to simulate a Resource service outage
   (or open `/reservations?panne=ressources`). **Réessayer** or a second click restores it.

Reset the demo: run `localStorage.clear()` in the browser console, then reload.

## Structure

```
src/
├── components/{common,layout,ui}   reusable components
├── pages/{Login,Resources,Booking,Reservations}
├── layouts/  routes/  context/  hooks/  utils/  styles/
├── config/api.js                   service URLs and mock switch
├── services/                       one module per microservice + apiClient.js
│   └── mock/                       simulated latency and outages
└── data/                           mock data
```

## Connecting Spring Boot

1. Copy `.env.example` to `.env`, set `VITE_USE_MOCKS=false` and the four URLs, then restart.
2. Allow the frontend origin (`http://localhost:5173`) with CORS in each service, or use an API gateway.

The calls are already written in `src/services` (see the `REST:` comments). They are a **proposed
contract** that has never run against a server, so agree on it as a team.

| Service | Method and path | Body / response |
|---|---|---|
| User | `POST /auth/login` | `{email,password}` → `{token,user:{firstName,lastName,email,role}}` |
| User | `POST /auth/register` | `{firstName,lastName,role,email,password}` |
| User | `GET /users/me` | user (no screen yet) |
| Resource | `GET /resources?date=` | list of resources |
| Resource | `GET /resources/{id}?date=` | one resource |
| Reservation | `GET /reservations/me` | list of reservations |
| Reservation | `POST /reservations` | `{resourceId,resourceName,location,date,start,end}` |
| Reservation | `PATCH /reservations/{id}/cancel` | |
| Notification | `GET /notifications?reservationIds=a,b` | `{"a":"SENT","b":"QUEUED"}` |
| All four | `GET /health` | any 2xx means up |

Resource: `{id, category: "ROOM"|"EQUIPMENT"|"LAB_KIT", name, location, summary, specs: [[label, value]],
opening, closing, maxHours, access, booked: [{start, end, untilTomorrow?}], masculine?}`

Reservation: `{id, resourceId, resourceName, location, date: "YYYY-MM-DD", start, end, quantity,
status: "CONFIRMED"|"CANCELLED"}`

All times are **minutes since midnight** (600 = 10:00).

Notes for the backend:

- Availability must include other users' reservations, so the Resource and Reservation services
  need to share that information. The server must also reject overlapping bookings (HTTP 409).
- A booking page needs both services; the reservation list needs only the Reservation service, so
  copy `resourceName` and `location` into each reservation.
