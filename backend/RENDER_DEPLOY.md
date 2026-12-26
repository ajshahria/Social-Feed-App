# Deploying to Render

[`render.yaml`](../render.yaml) in the repository root creates both services:

| Service | Type | Folder |
|---|---|---|
| `social-feed-backend` | Node web service (free plan) | `backend` |
| `social-feed-frontend` | Static site | `frontend` |

## Before you start

- **PostgreSQL database**: any host that allows the `pg_trgm` extension (Neon and Render Postgres do). On Neon, use the direct connection string (no `-pooler` in the host), because migrations run at startup.
- **Cloudinary account**: cloud name, API key and API secret.

Never write real values in this repository. Enter them only in the Render dashboard.

## Steps

1. Push `render.yaml` to GitHub.
2. In the [Render dashboard](https://dashboard.render.com), choose **New > Blueprint** and connect the repository.
3. Fill in `DATABASE_URL`, `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY` and `CLOUDINARY_API_SECRET`. `JWT_SECRET` is generated for you.
4. Apply the Blueprint and wait for both services to go live.
5. Open the frontend's address and register an account.

Migrations run each time the backend starts.

## Troubleshooting

- **The site loads but requests fail**: check that `VITE_API_URL` on `social-feed-frontend` is the backend's `https://` address, with no slash at the end. After changing it, redeploy the frontend, because the value is fixed at build time.
- **The first request is slow**: free web services sleep when idle and can take about a minute to wake.
- **The backend exits at startup**: check `DATABASE_URL` and the migration output in the logs.

## Optional: allow only your frontend

Set `CORS_ORIGIN` in `render.yaml` to the frontend's address, with no slash at the end.
