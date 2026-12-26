import { describe, it, expect, vi } from 'vitest';
import type { Request, Response } from 'express';
import { ownerOrRoles } from '../../src/middleware/authorize';
import { restrictTo } from '../../src/middleware/auth.middleware';

const mockRes = () => {
  const res = {} as Response & { statusCode?: number; body?: any };
  res.status = vi.fn((code: number) => { res.statusCode = code; return res; }) as any;
  res.json = vi.fn((body: any) => { res.body = body; return res; }) as any;
  return res;
};

const reqAs = (user: { id: string; role: string }) => ({ user, params: {}, body: {} }) as unknown as Request;

describe('ownerOrRoles', () => {
  it('lets the owner through', async () => {
    const next = vi.fn();
    const res = mockRes();
    await ownerOrRoles(async () => 'u1')(reqAs({ id: 'u1', role: 'USER' }), res, next);
    expect(next).toHaveBeenCalledOnce();
  });

  it('blocks a non-owner without an allowed role (403)', async () => {
    const next = vi.fn();
    const res = mockRes();
    await ownerOrRoles(async () => 'owner', 'MODERATOR')(reqAs({ id: 'u2', role: 'USER' }), res, next);
    expect(next).not.toHaveBeenCalled();
    expect(res.statusCode).toBe(403);
  });

  it('lets a moderator through when MODERATOR is allowed', async () => {
    const next = vi.fn();
    await ownerOrRoles(async () => 'owner', 'MODERATOR', 'ADMIN')(reqAs({ id: 'mod', role: 'MODERATOR' }), mockRes(), next);
    expect(next).toHaveBeenCalledOnce();
  });

  it('does not let a moderator edit (no roles allowed)', async () => {
    const next = vi.fn();
    const res = mockRes();
    await ownerOrRoles(async () => 'owner')(reqAs({ id: 'mod', role: 'MODERATOR' }), res, next);
    expect(res.statusCode).toBe(403);
  });

  it('returns 404 when the resource does not exist', async () => {
    const next = vi.fn();
    const res = mockRes();
    await ownerOrRoles(async () => null)(reqAs({ id: 'u1', role: 'ADMIN' }), res, next);
    expect(res.statusCode).toBe(404);
    expect(next).not.toHaveBeenCalled();
  });

  it('passes loader errors to next()', async () => {
    const next = vi.fn();
    const err = new Error('db down');
    await ownerOrRoles(async () => { throw err; })(reqAs({ id: 'u1', role: 'USER' }), mockRes(), next);
    expect(next).toHaveBeenCalledWith(err);
  });
});

describe('restrictTo', () => {
  it('allows listed roles', () => {
    const next = vi.fn();
    restrictTo('ADMIN')(reqAs({ id: 'a', role: 'ADMIN' }), mockRes(), next);
    expect(next).toHaveBeenCalledOnce();
  });

  it('rejects other roles with 403', () => {
    const next = vi.fn();
    const res = mockRes();
    restrictTo('ADMIN')(reqAs({ id: 'm', role: 'MODERATOR' }), res, next);
    expect(res.statusCode).toBe(403);
    expect(next).not.toHaveBeenCalled();
  });
});
