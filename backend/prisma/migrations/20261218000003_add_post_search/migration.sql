-- Trigram search over post content (used by GET /api/posts/search)
CREATE EXTENSION IF NOT EXISTS pg_trgm;

CREATE INDEX IF NOT EXISTS "Post_content_trgm_idx" ON "Post" USING gin ("content" gin_trgm_ops);
