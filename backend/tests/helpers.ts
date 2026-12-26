import request from 'supertest';
import jwt from 'jsonwebtoken';
import app from '../src/index';
import getPrisma from '../src/config/prisma';

export const api = () => request(app);
export const prisma = getPrisma();
export const hasDb = process.env.TEST_DB_CONFIGURED === 'true';

/** Empties every table so each test file starts from a clean database. */
export const resetDb = async () => {
  await prisma.$executeRawUnsafe(
    'TRUNCATE TABLE "Notification", "Like", "Reply", "Comment", "PostMedia", "Post", "User" CASCADE'
  );
};

let counter = 0;

/** Signs up a fresh user through the real endpoint and returns its token + id. */
export const createUser = async (role?: 'USER' | 'MODERATOR' | 'ADMIN') => {
  counter += 1;
  const email = `user${Date.now()}_${counter}@test.local`;
  const res = await api()
    .post('/api/auth/sign-up')
    .send({ firstName: 'Test', lastName: `User${counter}`, email, password: 'password123' });
  const { user, token } = res.body.data;
  if (role && role !== 'USER') {
    await prisma.user.update({ where: { id: user.id }, data: { role } });
  }
  return { id: user.id as string, email, token: token as string };
};

export const auth = (token: string) => ({ Authorization: `Bearer ${token}` });

/** Creates a text-only post (no Cloudinary upload needed). */
export const createPost = async (token: string, content: string, isPrivate = false) => {
  const res = await api()
    .post('/api/posts')
    .set(auth(token))
    .field('content', content)
    .field('isPrivate', String(isPrivate));
  return res.body.post as { id: string; content: string };
};

export const signToken = (id: string, email: string) =>
  jwt.sign({ id, email }, process.env.JWT_SECRET as string, { expiresIn: '1h' });
