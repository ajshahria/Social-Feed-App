import { describe, it, expect, beforeAll } from 'vitest';
import { api, auth, createUser, hasDb, resetDb } from '../helpers';

// No file or publicId is ever sent, so these never reach Cloudinary
describe.skipIf(!hasDb)('/api/upload', () => {
  let token: string;

  beforeAll(async () => {
    await resetDb();
    token = (await createUser()).token;
  });

  it('rejects uploads without a login', async () => {
    const res = await api().post('/api/upload/upload');
    expect(res.status).toBe(401);
  });

  it('lets a logged-in user through to the upload', async () => {
    const res = await api().post('/api/upload/upload').set(auth(token));
    expect(res.status).toBe(400);
    expect(res.body.message).toBe('No file uploaded');
  });

  it('has no delete endpoint, even for logged-in users', async () => {
    expect((await api().delete('/api/upload/delete')).status).toBe(404);
    expect((await api().delete('/api/upload/delete').set(auth(token))).status).toBe(404);
  });
});
