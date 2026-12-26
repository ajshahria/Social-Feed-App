import { describe, it, expect, beforeAll } from 'vitest';
import { api, auth, createPost, createUser, hasDb, resetDb } from '../helpers';

describe.skipIf(!hasDb)('search and notifications', () => {
  let alice: Awaited<ReturnType<typeof createUser>>;
  let bob: Awaited<ReturnType<typeof createUser>>;
  let postId: string;

  beforeAll(async () => {
    await resetDb();
    alice = await createUser();
    bob = await createUser();
    postId = (await createPost(alice.token, 'Learning PostgreSQL trigram search today')).id;
    await createPost(alice.token, 'Something about cooking pasta');
    await createPost(alice.token, 'secret postgresql diary', true);
  });

  describe('GET /api/posts/search', () => {
    it('finds posts by a partial, case-insensitive word', async () => {
      const res = await api().get('/api/posts/search').query({ q: 'postgres' }).set(auth(bob.token));
      expect(res.status).toBe(200);
      expect(res.body.posts.map((p: any) => p.id)).toContain(postId);
    });

    it('does not show other users\' private posts', async () => {
      const res = await api().get('/api/posts/search').query({ q: 'diary' }).set(auth(bob.token));
      expect(res.body.posts).toHaveLength(0);
    });

    it('shows your own private posts', async () => {
      const res = await api().get('/api/posts/search').query({ q: 'diary' }).set(auth(alice.token));
      expect(res.body.posts).toHaveLength(1);
    });

    it('treats % and _ literally', async () => {
      const res = await api().get('/api/posts/search').query({ q: '%%' }).set(auth(bob.token));
      expect(res.status).toBe(200);
      expect(res.body.posts).toHaveLength(0);
    });

    it('rejects queries shorter than 2 characters', async () => {
      const res = await api().get('/api/posts/search').query({ q: 'a' }).set(auth(bob.token));
      expect(res.status).toBe(400);
    });
  });

  describe('notifications', () => {
    it('notifies the author when someone likes and comments', async () => {
      await api().post(`/api/posts/${postId}/like`).set(auth(bob.token));
      await api().post(`/api/posts/${postId}/comments`).set(auth(bob.token)).send({ content: 'great!' });

      const res = await api().get('/api/notifications').set(auth(alice.token));
      expect(res.status).toBe(200);
      expect(res.body.data.unreadCount).toBe(2);
      const types = res.body.data.notifications.map((n: any) => n.type).sort();
      expect(types).toEqual(['COMMENT', 'LIKE']);
      expect(res.body.data.notifications[0].actor.id).toBe(bob.id);
    });

    it('does not notify you about your own actions', async () => {
      await api().post(`/api/posts/${postId}/comments`).set(auth(alice.token)).send({ content: 'thanks' });
      const res = await api().get('/api/notifications').set(auth(alice.token));
      expect(res.body.data.unreadCount).toBe(2);
    });

    it('marks one notification as read, and not someone else\'s', async () => {
      const list = await api().get('/api/notifications').set(auth(alice.token));
      const id = list.body.data.notifications[0].id;

      const byBob = await api().patch(`/api/notifications/${id}/read`).set(auth(bob.token));
      expect(byBob.status).toBe(404);

      const byAlice = await api().patch(`/api/notifications/${id}/read`).set(auth(alice.token));
      expect(byAlice.status).toBe(200);
      const after = await api().get('/api/notifications').set(auth(alice.token));
      expect(after.body.data.unreadCount).toBe(1);
    });

    it('marks all as read', async () => {
      await api().patch('/api/notifications/read-all').set(auth(alice.token));
      const res = await api().get('/api/notifications').set(auth(alice.token));
      expect(res.body.data.unreadCount).toBe(0);
    });
  });
});
