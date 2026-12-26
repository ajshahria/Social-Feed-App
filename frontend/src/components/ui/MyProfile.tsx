import { useParams } from 'react-router-dom';
import { Calendar, MessageCircle, ThumbsUp, Lock, Shield } from 'lucide-react';
import { useGetUserProfileQuery } from '../../store/api/userApi';

const avatarFor = (seed: string) => `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(seed)}`;

const timeAgo = (date: string) => {
  const seconds = Math.floor((Date.now() - new Date(date).getTime()) / 1000);
  if (seconds < 60) return 'just now';
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
  return `${Math.floor(seconds / 86400)}d ago`;
};

export default function MyProfile() {
  const { id = '' } = useParams<{ id: string }>();
  // Refetch on every visit: posts, edits and deletes elsewhere don't update this cache
  const { data, isLoading, isError } = useGetUserProfileQuery(id, { skip: !id, refetchOnMountOrArgChange: true });

  if (isLoading) {
    return <div className="pt-28 text-center text-gray-600">Loading profile…</div>;
  }
  if (isError || !data) {
    return <div className="pt-28 text-center text-gray-600">Profile not found.</div>;
  }

  const { user, posts } = data;
  const fullName = `${user.firstName} ${user.lastName}`;
  const avatar = user.profileImage || avatarFor(user.id);
  const photos = posts.flatMap((p) => p.media).slice(0, 9);

  return (
    <div className="bg-gray-100 pb-8 pt-20">
      <div className="max-w-6xl mx-auto">
        {/* Cover Photo */}
        {user.coverImage ? (
          <img src={user.coverImage} alt="Cover" className="h-64 w-full object-cover rounded-b-lg" />
        ) : (
          <div className="bg-gradient-to-r from-blue-400 via-purple-500 to-pink-500 h-64 rounded-b-lg" />
        )}

        <div className="px-4">
          {/* Profile Info Section */}
          <div className="bg-white rounded-b-lg shadow-sm pb-4">
            <div className="flex flex-col md:flex-row items-center md:items-end gap-4 -mt-20 px-4">
              <img
                src={avatar}
                alt={fullName}
                className="w-40 h-40 rounded-full border-4 border-white shadow-lg bg-white object-cover"
              />
              <div className="text-center md:text-left mb-4">
                <h1 className="text-3xl font-bold text-gray-900" data-testid="profile-name">{fullName}</h1>
                {user.bio && <p className="text-gray-600">{user.bio}</p>}
                <p className="text-gray-500 text-sm mt-1">{user._count.posts} posts</p>
              </div>
            </div>
          </div>

          {/* Main Content */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mt-4">
            <div className="space-y-4">
              {/* Intro Card */}
              <div className="bg-white rounded-lg shadow-sm p-4">
                <h2 className="text-xl font-bold mb-4">Intro</h2>
                <div className="space-y-3">
                  <div className="flex items-center gap-3 text-gray-700">
                    <Calendar className="w-5 h-5 text-gray-500" />
                    <span>
                      Joined {new Date(user.createdAt).toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}
                    </span>
                  </div>
                  {user.role !== 'USER' && (
                    <div className="flex items-center gap-3 text-gray-700">
                      <Shield className="w-5 h-5 text-gray-500" />
                      <span className="capitalize">{user.role.toLowerCase()}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Photos Card */}
              <div className="bg-white rounded-lg shadow-sm p-4">
                <h2 className="text-xl font-bold mb-4">Photos</h2>
                {photos.length === 0 ? (
                  <p className="text-gray-500 text-sm">No photos yet.</p>
                ) : (
                  <div className="grid grid-cols-3 gap-2">
                    {photos.map((m) => (
                      <div key={m.id} className="aspect-square bg-gray-200 rounded-lg overflow-hidden">
                        <img src={m.url} alt="" className="w-full h-full object-cover" />
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Posts */}
            <div className="lg:col-span-2 space-y-4">
              <div className="bg-white rounded-lg shadow-sm p-4">
                <h2 className="text-xl font-bold">Posts</h2>
              </div>

              {posts.length === 0 && (
                <div className="bg-white rounded-lg shadow-sm p-4 text-gray-500">No posts yet.</div>
              )}

              {posts.map((post) => (
                <div key={post.id} className="bg-white rounded-lg shadow-sm" data-testid="profile-post">
                  <div className="p-4 flex items-center gap-3">
                    <img src={avatar} alt={fullName} className="w-10 h-10 rounded-full object-cover" />
                    <div>
                      <h3 className="font-semibold text-gray-900">{fullName}</h3>
                      <p className="text-xs text-gray-500 flex items-center gap-1">
                        {timeAgo(post.createdAt)} · {post.isPrivate ? <><Lock className="w-3 h-3" /> Private</> : 'Public'}
                      </p>
                    </div>
                  </div>

                  {post.content && (
                    <div className="px-4 pb-3">
                      <p className="text-gray-900">{post.content}</p>
                    </div>
                  )}

                  {post.media[0] && (
                    <img src={post.media[0].url} alt="Post content" className="w-full max-h-96 object-cover" />
                  )}

                  <div className="px-4 py-3 flex items-center gap-6 text-sm text-gray-600 border-t">
                    <span className="flex items-center gap-1"><ThumbsUp className="w-4 h-4" /> {post.likesCount}</span>
                    <span className="flex items-center gap-1"><MessageCircle className="w-4 h-4" /> {post.commentsCount}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
