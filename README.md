# FundRaise – Crowdfunding Platform

Creators launch campaigns, an admin approves them, and supporters pledge through a mock payment flow.
The progress bar updates live through Socket.IO. No real money is involved.

## Stack
- Backend: Express, Mongoose, dotenv, bcrypt, jsonwebtoken, Socket.IO
- Frontend: React, React Router, Fetch API, Context API, socket.io-client (built with Vite)

## Roles
| Role | Can do |
|---|---|
| Creator | Create, edit (until approved) and delete (no pledges) own campaigns |
| Supporter | Browse approved campaigns and pledge |
| Admin | Approve or reject campaigns |

## Collections
`User`, `Campaign`, `Pledge`

## Run locally
1. Copy `server/.env.example` to `server/.env` and fill in the values.
2. `npm run build`
3. `npm start`, then open http://localhost:5000

For development, run `npm start` in the root and `npm run dev` inside `client/`.

## API
| Method | Path | Access |
|---|---|---|
| POST | /api/auth/register, /api/auth/login | Public |
| GET | /api/campaigns, /api/campaigns/:id, /api/campaigns/:id/pledges | Public |
| GET | /api/campaigns/mine | Creator |
| POST, PUT | /api/campaigns, /api/campaigns/:id | Creator |
| DELETE | /api/campaigns/:id | Creator, Admin |
| POST | /api/campaigns/:id/pledges | Supporter |
| GET, PATCH | /api/admin/campaigns, /api/admin/campaigns/:id | Admin |
| GET | /api/stats | Public (aggregation: total, supporters, category-wise) |

## Deploy (Render + MongoDB Atlas)
1. Create a free MongoDB Atlas cluster and database user; allow network access from `0.0.0.0/0`.
2. On Render choose New > Blueprint and select this repository.
3. Enter `MONGO_URI`, `ADMIN_EMAIL` and `ADMIN_PASSWORD`.
