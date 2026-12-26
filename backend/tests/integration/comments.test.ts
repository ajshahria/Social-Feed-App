import { describe, it, expect, beforeAll } from 'vitest';
import { api, auth, createPost, createUser, hasDb, resetDb } from '../helpers';

describe.skipIf(!hasDb)('comments and replies', () => {
  let author: Awaited<ReturnType<typeof createUser>>;
  let commenter: Awaited<ReturnType<typeof createUser>>;
  let moderator: Awaited<ReturnType<typeof createUser>>;
  let postId: string;

  const comment = async (token: string, content: string) => {
    const res = await api().post(`/api/posts/${postId}/comments`).set(auth(token)).send({ content });
    return res;
  };

  beforeAll(async () => {
    await resetDb();
    author = await createUser();
    commenter = await createUser();
    moderator = await createUser('MODERATOR');
    postId = (await createPost(author.token, 'post for comments')).id;
  });

  it('creates a comment and lists it', async () => {
    const created = await comment(commenter.token, 'nice post');
    expect(created.status).toBe(201);
    const list = await api().get(`/api/posts/${postId}/comments`).set(auth(author.token));
    expect(list.body.comments.map((c: any) => c.content)).toContain('nice post');
  });

  it('rejects an empty comment', async () => {
    const res = await comment(commenter.token, '   ');
    expect(res.status).toBe(400);
  });

  it('only the comment author can edit it', async () => {
    const id = (await comment(commenter.token, 'typo')).body.comment.id;
    const byOther = await api().put(`/api/posts/comments/${id}`).set(auth(author.token)).send({ content: 'x' });
    const byOwner = await api().put(`/api/posts/comments/${id}`).set(auth(commenter.token)).send({ content: 'fixed' });
    expect(byOther.status).toBe(403);
    expect(byOwner.status).toBe(200);
  });

  it('owner and moderator can delete comments, others cannot', async () => {
    const a = (await comment(commenter.token, 'mine')).body.comment.id;
    const b = (await comment(commenter.token, 'spam')).body.comment.id;
    expect((await api().delete(`/api/posts/comments/${a}`).set(auth(author.token))).status).toBe(403);
    expect((await api().delete(`/api/posts/comments/${a}`).set(auth(commenter.token))).status).toBe(200);
    expect((await api().delete(`/api/posts/comments/${b}`).set(auth(moderator.token))).status).toBe(200);
  });

  it('replies: create, moderator delete', async () => {
    const commentId = (await comment(commenter.token, 'question?')).body.comment.id;
    const reply = await api()
      .post(`/api/posts/comments/${commentId}/replies`)
      .set(auth(author.token))
      .send({ content: 'answer' });
    expect(reply.status).toBe(201);

    const replyId = reply.body.reply.id;
    expect((await api().delete(`/api/posts/replies/${replyId}`).set(auth(commenter.token))).status).toBe(403);
    expect((await api().delete(`/api/posts/replies/${replyId}`).set(auth(moderator.token))).status).toBe(200);
  });
});
