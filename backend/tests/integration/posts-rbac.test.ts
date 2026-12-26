import { describe, it, expect, beforeAll } from 'vitest';
import { api, auth, createPost, createUser, hasDb, resetDb } from '../helpers';

describe.skipIf(!hasDb)('post CRUD + role-based access', () => {
  let author: Awaited<ReturnType<typeof createUser>>;
  let stranger: Awaited<ReturnType<typeof createUser>>;
  let moderator: Awaited<ReturnType<typeof createUser>>;
  let admin: Awaited<ReturnType<typeof createUser>>;

  beforeAll(async () => {
    await resetDb();
    author = await createUser();
    stranger = await createUser();
    moderator = await createUser('MODERATOR');
    admin = await createUser('ADMIN');
  });

  it('creates a text post', async () => {
    const post = await createPost(author.token, 'hello world');
    expect(post.content).toBe('hello world');
  });

  it('author can edit their post', async () => {
    const post = await createPost(author.token, 'before');
    const res = await api().put(`/api/posts/${post.id}`).set(auth(author.token)).field('content', 'after');
    expect(res.status).toBe(200);
    expect(res.body.post.content).toBe('after');
  });

  it('another user cannot edit or delete it (403)', async () => {
    const post = await createPost(author.token, 'protected');
    const edit = await api().put(`/api/posts/${post.id}`).set(auth(stranger.token)).field('content', 'hacked');
    const del = await api().delete(`/api/posts/${post.id}`).set(auth(stranger.token));
    expect(edit.status).toBe(403);
    expect(del.status).toBe(403);
  });

  it('a moderator cannot edit someone else\'s post', async () => {
    const post = await createPost(author.token, 'not yours');
    const res = await api().put(`/api/posts/${post.id}`).set(auth(moderator.token)).field('content', 'changed');
    expect(res.status).toBe(403);
  });

  it('a moderator can remove someone else\'s post', async () => {
    const post = await createPost(author.token, 'breaks the rules');
    const res = await api().delete(`/api/posts/${post.id}`).set(auth(moderator.token));
    expect(res.status).toBe(200);
    const after = await api().get(`/api/posts/${post.id}`).set(auth(author.token));
    expect(after.status).toBe(404);
  });

  it('author can delete their own post', async () => {
    const post = await createPost(author.token, 'bye');
    const res = await api().delete(`/api/posts/${post.id}`).set(auth(author.token));
    expect(res.status).toBe(200);
  });

  it('returns 404 when deleting a post that does not exist', async () => {
    const res = await api().delete('/api/posts/00000000-0000-0000-0000-000000000000').set(auth(admin.token));
    expect(res.status).toBe(404);
  });

  it('moderation review lists are for moderators/admins only', async () => {
    const asUser = await api().get('/api/admin/moderation/posts').set(auth(stranger.token));
    const asMod = await api().get('/api/admin/moderation/posts').set(auth(moderator.token));
    expect(asUser.status).toBe(403);
    expect(asMod.status).toBe(200);
    expect(Array.isArray(asMod.body.data)).toBe(true);
  });

  it('only admins can change roles', async () => {
    const byMod = await api().patch(`/api/admin/users/${stranger.id}/role`).set(auth(moderator.token)).send({ role: 'ADMIN' });
    expect(byMod.status).toBe(403);

    const byAdmin = await api().patch(`/api/admin/users/${stranger.id}/role`).set(auth(admin.token)).send({ role: 'MODERATOR' });
    expect(byAdmin.status).toBe(200);
    expect(byAdmin.body.data.role).toBe('MODERATOR');

    const bad = await api().patch(`/api/admin/users/${stranger.id}/role`).set(auth(admin.token)).send({ role: 'KING' });
    expect(bad.status).toBe(400);
  });
});
