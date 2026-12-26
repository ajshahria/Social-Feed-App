# Social Feed App: Backend

REST API for a social feed: sign-up/login, posts with images, comments, replies, likes, user profiles,
moderator/admin roles, post search and in-app notifications.

**Stack:** Node.js · Express · TypeScript · Prisma · PostgreSQL · JWT (jsonwebtoken + bcryptjs) · Cloudinary
**Frontend:** React + Vite + Redux Toolkit Query, in [`../frontend`](../frontend)
**Tests:** Vitest · Supertest · Testing Library · Playwright

---

## Features

| Feature | What it does |
|---|---|
| Authentication | `sign-up` and `sign-in` both return a JWT plus the user (without the password). The frontend logs you in straight after registering. |
| Profiles | `GET /api/user/:id` returns a user's public profile and posts. Private posts and the email are only shown to the owner. The frontend page is `/profile/:id`. |
| Posts, comments, replies, likes | Text and up to 4 images per post (images go to Cloudinary). Posts can be public or private. |
| Roles (RBAC) | `USER`, `MODERATOR`, `ADMIN`. Only authors edit their content; authors, moderators and admins can delete it. See [Roles](#roles). |
| Search | `GET /api/posts/search?q=` uses PostgreSQL trigram matching (`pg_trgm`), so partial and slightly misspelled words match. It respects private posts. The search box is in the navbar. |
| Notifications | A notification is created when someone likes or comments on your post, or replies to your comment. You aren't notified about your own actions. The navbar bell shows the unread count, refreshes every 30 s, and lets you mark notifications read. |

---

## Getting started (local)

Requirements: **Node.js 20+**. You don't need to install PostgreSQL: a local copy runs from npm.

### 1. Install

```powershell
cd backend;  npm install
cd ../frontend;  npm install
```

### 2. Environment files

Create `backend/.env` from [`.env.example`](.env.example):

| Variable | Required | Notes |
|---|---|---|
| `DATABASE_URL` | yes | PostgreSQL connection string. For the local database: `postgresql://postgres:<password>@localhost:6543/social_dev` |
| `JWT_SECRET` | yes | Any long random string |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | for images | Text posts work without them |
| `PORT` | no | Default `9000` |
| `CORS_ORIGIN` | no | Comma-separated allowed origins, default `*` |
| `NODE_ENV` | no | `development` / `production` |

For tests, also create `backend/.env.test` with **its own** `DATABASE_URL` (e.g. `.../social_test`) and `JWT_SECRET`.
The test suite **empties this database every run**, so never point it at production.

Frontend: create `frontend/.env` with `VITE_API_URL=http://localhost:9000`.

`.env`, `.env.test` and the local database folder `.local-db/` are git-ignored.

### 3. Start the local database

```powershell
cd backend; npm run db:local
```

This starts PostgreSQL 17 (from the `embedded-postgres` npm package) on the port in your `DATABASE_URL`,
with its data in `backend/.local-db/`. It creates the databases named in `.env` and `.env.test`.
Keep this terminal open. Use port **6543**: on this Windows machine ports 5412–5511 (including the usual 5432) are reserved.

A hosted database (e.g. a free [Neon](https://neon.tech) project) works too: put its URL in `DATABASE_URL` and skip this step.

### 4. Create the tables

```powershell
cd backend; npx prisma migrate deploy
```

### 5. Run the app

```powershell
cd backend; npm run dev
```
```powershell
cd frontend; npm run dev
```

The API runs at http://localhost:9000 and the app at http://localhost:5173.

---

## Roles

Every user has a `role`: `USER` (default), `MODERATOR` or `ADMIN`. Permissions are checked by the
`ownerOrRoles` and `restrictTo` middleware in [`src/middleware/authorize.ts`](src/middleware/authorize.ts)
and [`src/middleware/auth.middleware.ts`](src/middleware/auth.middleware.ts).

| Action | Author | Moderator | Admin |
|---|:---:|:---:|:---:|
| Edit a post / comment / reply | own only | own only | own only |
| Delete any post / comment / reply | own only | ✅ | ✅ |
| Review latest content (`/api/admin/moderation/*`) | ❌ | ✅ | ✅ |
| Change a user's role | ❌ | ❌ | ✅ |

Make the first admin from the command line, then log in again so the app picks up the role:

```powershell
cd backend; npm run set-role -- you@example.com ADMIN
```

In the app, moderators and admins see **Delete Post** in the ⋯ menu of other people's posts.

---

## API

All routes except sign-up/sign-in need `Authorization: Bearer <token>`.
The older endpoints are described in [`API_DOCUMENTATION.md`](API_DOCUMENTATION.md).

### Auth
| Method | Route | Notes |
|---|---|---|
| POST | `/api/auth/sign-up` | `{ firstName, lastName, email, password }` → `{ data: { user, token } }` |
| POST | `/api/auth/sign-in` | `{ email, password }` → `{ data: { user, token } }` |

### Users
| Method | Route | Notes |
|---|---|---|
| GET | `/api/user/get-profile` | The logged-in user |
| GET | `/api/user/:id` | Public profile + posts (private posts/email only for the owner) |

### Posts, comments, replies
| Method | Route | Who |
|---|---|---|
| GET | `/api/posts` | Feed (public posts + your own private ones) |
| GET | `/api/posts/search?q=` | Search post text (min 2 characters, up to 20 results) |
| POST | `/api/posts` | Create (multipart: `content`, `isPrivate`, up to 4 `files`) |
| GET | `/api/posts/:postId` | One post |
| PUT | `/api/posts/:postId` | Author |
| DELETE | `/api/posts/:postId` | Author, moderator, admin |
| POST | `/api/posts/:postId/like` | Toggle like |
| POST | `/api/posts/:postId/comments` · GET same | Add / list comments |
| PUT | `/api/posts/comments/:commentId` | Comment author |
| DELETE | `/api/posts/comments/:commentId` | Comment author, moderator, admin |
| POST | `/api/posts/comments/:commentId/replies` | Reply to a comment |
| PUT | `/api/posts/replies/:replyId` | Reply author |
| DELETE | `/api/posts/replies/:replyId` | Reply author, moderator, admin |

### Notifications
| Method | Route | Notes |
|---|---|---|
| GET | `/api/notifications` | Latest 30 + `unreadCount` |
| PATCH | `/api/notifications/:id/read` | Mark one as read (your own only) |
| PATCH | `/api/notifications/read-all` | Mark all as read |

### Admin / moderation
| Method | Route | Who |
|---|---|---|
| GET | `/api/admin/moderation/posts?limit=` | Moderator, admin (includes private posts) |
| GET | `/api/admin/moderation/comments?limit=` | Moderator, admin |
| PATCH | `/api/admin/users/:id/role` | Admin, body `{ "role": "USER" \| "MODERATOR" \| "ADMIN" }` |

---

## Database

The schema is in [`prisma/schema.prisma`](prisma/schema.prisma): `User` (with `role`), `Post`, `PostMedia`, `Comment`,
`Reply`, `Like`, `Notification`. Migrations are in `prisma/migrations/`. The latest three add:

- `add_roles`: the `Role` enum and `User.role` (default `USER`)
- `add_notifications`: the `Notification` table
- `add_post_search`: the `pg_trgm` extension and a GIN trigram index on `Post.content`

Useful commands: `npx prisma migrate deploy` (apply migrations), `npm run prisma:studio` (browse data).

---

## Testing

| Suite | Tool | Where | Command |
|---|---|---|---|
| Backend unit (role middleware, sign-up validation) | Vitest | `backend/tests/unit` | `cd backend; npm run test:unit` |
| Backend unit + integration (auth, profile, posts + roles, comments/replies, search, notifications) | Vitest + Supertest | `backend/tests` | `cd backend; npm test` |
| Frontend unit (auth slice, post menu permissions) | Vitest + Testing Library | `frontend/tests/unit` | `cd frontend; npm test` |
| End-to-end (register → feed → post → profile → search) | Playwright | `frontend/e2e/user-flow.spec.ts` | `cd frontend; npm run test:e2e` |
| Live deployment smoke test (read-only) | Playwright | `frontend/e2e/live-smoke.spec.ts` | `cd frontend; npm run test:live` |

Latest local run: **44 backend tests, 6 frontend unit tests and the end-to-end test all pass**; the live smoke test passes its 3 API checks.

- **Integration tests** use `backend/.env.test`. They run `prisma migrate deploy` on that database and empty every table before each test file. Without `.env.test` they are skipped and only unit tests run. Start the local database (`npm run db:local`) first.
- **End-to-end:** run `npx playwright install chromium` once. The test starts the backend (with `backend/.env`) and the Vite dev server itself, so the local database must be running.
- **Live smoke test** sends read-only requests only (no sign-ups, no posts). It targets `LIVE_API_URL` (default `https://appifylabdemo.onrender.com`). Set `LIVE_WEB_URL` to the deployed frontend to also check its login page; otherwise that check is skipped.

---

## Deployment

### Render
[`render.yaml`](../render.yaml) deploys the backend and the frontend. Steps: [RENDER_DEPLOY.md](RENDER_DEPLOY.md).
`deploy` runs `prisma migrate deploy` before starting, so the new migrations are applied on the next deploy.
Set `DATABASE_URL` and the Cloudinary variables in the Render dashboard (`JWT_SECRET` is generated).
The database must allow the `pg_trgm` extension (Neon and most hosted PostgreSQL do).

### Vercel
[`vercel.json`](vercel.json) builds `backend/src/index.ts`. Vercel does **not** run migrations: run
`npx prisma migrate deploy` against the production database yourself before deploying.

### Manual
```powershell
npm install; npm run build; npx prisma migrate deploy; npm start
```

---

## Known issues

- Deleting a post or comment that has likes can fail, because likes are not deleted along with it.
- `GET /api/user/get-profile` returns the password hash. The new `/api/user/:id` does not.
- The app has no button for deleting comments, so moderators can only remove comments through the API.
