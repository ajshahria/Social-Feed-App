import { describe, it, expect, beforeAll } from 'vitest';
import { api, hasDb, resetDb } from '../helpers';

describe.skipIf(!hasDb)('auth endpoints', () => {
  const email = 'alice@test.local';
  const password = 'password123';

  beforeAll(resetDb);

  it('sign-up returns a JWT and the user without the password (task 1 bug)', async () => {
    const res = await api()
      .post('/api/auth/sign-up')
      .send({ firstName: 'Alice', lastName: 'Smith', email, password });

    expect(res.status).toBe(201);
    expect(typeof res.body.data.token).toBe('string');
    expect(res.body.data.user).toMatchObject({ email, firstName: 'Alice', role: 'USER' });
    expect(res.body.data.user.password).toBeUndefined();
  });

  it('the sign-up token works on a protected route', async () => {
    const signUp = await api()
      .post('/api/auth/sign-up')
      .send({ firstName: 'Bob', lastName: 'Jones', email: 'bob@test.local', password });
    const res = await api().get('/api/posts').set('Authorization', `Bearer ${signUp.body.data.token}`);
    expect(res.status).toBe(200);
  });

  it('rejects a duplicate email', async () => {
    const res = await api()
      .post('/api/auth/sign-up')
      .send({ firstName: 'Alice', lastName: 'Again', email, password });
    expect(res.status).toBe(400);
  });

  it('signs in with the right password', async () => {
    const res = await api().post('/api/auth/sign-in').send({ email, password });
    expect(res.status).toBe(200);
    expect(typeof res.body.data.token).toBe('string');
  });

  it('rejects a wrong password with 401', async () => {
    const res = await api().post('/api/auth/sign-in').send({ email, password: 'wrong-password' });
    expect(res.status).toBe(401);
  });
});
