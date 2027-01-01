# NoIDK API

Endpoint inventory generated from the route registrations in the Go backend
(`meta/scripts/gen_api_md.py`). Request/response schemas are documented per endpoint as they are reviewed;
see the handler named in each row for the authoritative contract.

## Authentication
Authenticated endpoints require `Authorization: Bearer <token>`.

A token lasts 7 days. Without a valid one these endpoints answer `401` with code `UNAUTHORIZED`; sign in again.
Visits, posts, likes and the location are always stored for the user in the token.
`GET /api/users/:id` is public and does not contain the email. An id that is not a UUID gives `400`.

## Endpoints

| Method | Path | Auth | Rate limit | Handler |
|---|---|---|---|---|
| POST | `/api/auth/login` | no | 5/min | `authHandler.Login` |
| POST | `/api/auth/logout` | no | 100/min anon, 1000/min authed | `authHandler.Logout` |
| POST | `/api/auth/register` | no | 5/min | `authHandler.Register` |
| GET | `/api/health` | no | 100/min anon, 1000/min authed | `func` |
| GET | `/api/posts` | no | 100/min anon, 1000/min authed | `postHandler.List` |
| POST | `/api/posts` | yes | 100/min anon, 1000/min authed | `postHandler.Create` |
| POST | `/api/posts/:id/comment` | yes | 100/min anon, 1000/min authed | `postHandler.Comment` (501, not built yet) |
| POST | `/api/posts/:id/like` | yes | 100/min anon, 1000/min authed | `postHandler.Like` |
| GET | `/api/restaurants` | no | 100/min anon, 1000/min authed | `restaurantHandler.List` |
| POST | `/api/restaurants` | yes | 100/min anon, 1000/min authed | `restaurantHandler.Create` |
| GET | `/api/restaurants/:id` | no | 100/min anon, 1000/min authed | `restaurantHandler.Get` |
| POST | `/api/restaurants/:id/visit` | yes | 100/min anon, 1000/min authed | `restaurantHandler.MarkVisited` |
| GET | `/api/restaurants/search` | no | 100/min anon, 1000/min authed | `restaurantHandler.Search` |
| POST | `/api/roulette/dont-make-me-choose` | no | 100/min anon, 1000/min authed | `rouletteHandler.DontMakeMeChoose` |
| POST | `/api/roulette/spin` | no | 100/min anon, 1000/min authed | `rouletteHandler.Spin` |
| GET | `/api/search` | no | 100/min anon, 1000/min authed | `restaurantHandler.FullSearch` |
| GET | `/api/users/:id` | no | 100/min anon, 1000/min authed | `userHandler.GetProfile` |
| GET | `/api/users/:id/journey` | no | 100/min anon, 1000/min authed | `userHandler.GetFoodJourney` |
| GET | `/api/users/:id/visits` | no | 100/min anon, 1000/min authed | `userHandler.GetVisits` |
| POST | `/api/users/location` | yes | 100/min anon, 1000/min authed | `userHandler.UpdateLocation` |

## Errors
Errors are JSON. The target shape (constitution 2.2) is:
```json
{ "error": { "code": "VALIDATION_ERROR", "message": "...", "details": [{ "field": "email", "reason": "..." }] } }
```
