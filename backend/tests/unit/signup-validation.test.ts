import { describe, it, expect } from 'vitest';
import { api } from '../helpers';

// These requests are rejected before the database is touched
describe('POST /api/auth/sign-up validation', () => {
  it('requires all fields', async () => {
    const res = await api().post('/api/auth/sign-up').send({ email: 'a@b.com' });
    expect(res.status).toBe(400);
  });

  it('rejects an invalid email', async () => {
    const res = await api()
      .post('/api/auth/sign-up')
      .send({ firstName: 'A', lastName: 'B', email: 'not-an-email', password: 'password123' });
    expect(res.status).toBe(400);
  });

  it('rejects a short password', async () => {
    const res = await api()
      .post('/api/auth/sign-up')
      .send({ firstName: 'A', lastName: 'B', email: 'a@b.com', password: 'short' });
    expect(res.status).toBe(400);
  });

  it('rejects protected routes without a token', async () => {
    const res = await api().get('/api/posts');
    expect(res.status).toBe(401);
  });
});
