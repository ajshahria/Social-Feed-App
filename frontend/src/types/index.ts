export * from './user.types';

export interface PostMedia {
  id: string;
  postId: string;
  url: string;
  type: string;
}

export interface Like {
  id: string;
  userId: string;
  user?: any;
  createdAt: string;
}

export interface Reply {
  id: string;
  authorId: string;
  author: any;
  content: string;
  likes: Like[];
  likesCount: number;
  createdAt: string;
}

export interface Comment {
  id: string;
  authorId: string;
  author: any;
  content: string;
  likes: Like[];
  likesCount: number;
  replies: Reply[];
  repliesCount: number;
  createdAt: string;
}

export interface Post {
  id: string;
  authorId: string;
  author: any;
  content: string | null;
  media: PostMedia[];
  likes: Like[];
  likesCount: number;
  comments: Comment[];
  commentsCount: number;
  isPrivate: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface GetPostsResponse {
  message: string;
  posts: Post[];
}

export interface ProfileUser {
  id: string;
  firstName: string;
  lastName: string;
  username: string | null;
  email?: string;
  profileImage: string | null;
  coverImage: string | null;
  bio: string | null;
  role: 'USER' | 'MODERATOR' | 'ADMIN';
  createdAt: string;
  _count: { posts: number };
}

export interface ProfilePost {
  id: string;
  content: string | null;
  isPrivate: boolean;
  media: PostMedia[];
  author: { id: string; firstName: string; lastName: string; profileImage: string | null };
  likesCount: number;
  commentsCount: number;
  createdAt: string;
}

export interface UserProfileResponse {
  statusCode: number;
  message: string;
  success: boolean;
  data: { user: ProfileUser; posts: ProfilePost[] };
}

export interface SearchPost {
  id: string;
  content: string | null;
  media: PostMedia[];
  author: { id: string; firstName: string; lastName: string; profileImage: string | null };
  createdAt: string;
}

export interface SearchPostsResponse {
  message: string;
  posts: SearchPost[];
}

export interface AppNotification {
  id: string;
  type: 'LIKE' | 'COMMENT' | 'REPLY';
  postId: string | null;
  commentId: string | null;
  read: boolean;
  createdAt: string;
  actor: { id: string; firstName: string; lastName: string; profileImage: string | null };
}

export interface NotificationsResponse {
  statusCode: number;
  message: string;
  success: boolean;
  data: { notifications: AppNotification[]; unreadCount: number };
}
