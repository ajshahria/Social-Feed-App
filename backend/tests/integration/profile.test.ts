import { describe, it, expect, beforeAll } from 'vitest';
import { api, auth, createPost, createUser, hasDb, resetDb } from '../helpers';

describe.skipIf(!hasDb)('GET /api/user/:id', () => {
  let owner: Awaited<ReturnType<typeof createUser>>;
  let visitor: Awaited<ReturnType<typeof createUser>>;

  beforeAll(async () => {
    await resetDb();
    owner = await createUser();
    visitor = await createUser();
    await createPost(owner.token, 'my public post');
    await createPost(owner.token, 'my private post', true);
  });

  it('returns the profile with no password and no email for other users', async () => {
    const res = await api().get(`/api/user/${owner.id}`).set(auth(visitor.token));
    expect(res.status).toBe(200);
    expect(res.body.data.user.id).toBe(owner.id);
    expect(res.body.data.user.password).toBeUndefined();
    expect(res.body.data.user.email).toBeUndefined();
  });

  it('hides private posts from other users', async () => {
    const res = await api().get(`/api/user/${owner.id}`).set(auth(visitor.token));
    const contents = res.body.data.posts.map((p: any) => p.content);
    expect(contents).toEqual(['my public post']);
  });

  it('shows private posts and email to the owner', async () => {
    const res = await api().get(`/api/user/${owner.id}`).set(auth(owner.token));
    expect(res.body.data.user.email).toBe(owner.email);
    expect(res.body.data.posts).toHaveLength(2);
  });

  it('returns 404 for an unknown user', async () => {
    const res = await api().get('/api/user/00000000-0000-0000-0000-000000000000').set(auth(visitor.token));
    expect(res.status).toBe(404);
  });
});
